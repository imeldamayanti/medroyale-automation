import { randomBytes } from 'node:crypto';
import { chmod, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Google login for the engine: the OAuth "Desktop app" flow, as the office account.
 * The refresh token lives in one private file under .data (git ignores it). Neither it nor the client secret is ever
 * logged or returned to the browser: status() says only whether, and as whom, the engine is connected.
 */
export const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/userinfo.email',
];

type Reply = { ok: boolean; status: number; json(): Promise<unknown>; headers?: { get(name: string): string | null } };
export type GoogleFetch = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<Reply>;

export type GoogleOptions = {
  clientId: string;
  clientSecret: string;
  /** Must be http://127.0.0.1:<engine port>/api/google/callback: a Desktop app client allows any loopback port. */
  redirectUri: string;
  tokenFile: string;
  fetchFn?: GoogleFetch;
  now?: () => number;
};

type Token = { refreshToken: string; accessToken: string; expiresAt: number; email?: string };

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const STATE_TTL_MS = 10 * 60_000;
/** Refresh a minute early so a token never expires mid-request. */
const SKEW_MS = 60_000;

export function createGoogle(o: GoogleOptions) {
  const doFetch: GoogleFetch = o.fetchFn ?? ((url, init) => fetch(url, init));
  const now = o.now ?? Date.now;
  const pending = new Map<string, number>();

  async function load(): Promise<Token | null> {
    try {
      return JSON.parse(await readFile(o.tokenFile, 'utf8')) as Token;
    } catch {
      return null;
    }
  }

  async function save(t: Token): Promise<void> {
    await mkdir(path.dirname(o.tokenFile), { recursive: true });
    await writeFile(o.tokenFile, JSON.stringify(t), { mode: 0o600 });
    await chmod(o.tokenFile, 0o600);
  }

  async function tokenRequest(params: Record<string, string>): Promise<{ access_token?: string; refresh_token?: string; expires_in?: number; error?: string; error_description?: string }> {
    const res = await doFetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: o.clientId, client_secret: o.clientSecret, ...params }).toString(),
    });
    const json = (await res.json().catch(() => ({}))) as { access_token?: string; refresh_token?: string; expires_in?: number; error?: string; error_description?: string };
    if (!res.ok) return { error: json.error ?? 'request_failed', error_description: json.error_description };
    return json;
  }

  return {
    /** The address to send the browser to, plus the state that the callback must bring back. */
    startLogin(): { url: string; state: string } {
      const state = randomBytes(16).toString('hex');
      pending.set(state, now() + STATE_TTL_MS);
      const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      u.search = new URLSearchParams({
        client_id: o.clientId,
        redirect_uri: o.redirectUri,
        response_type: 'code',
        scope: SCOPES.join(' '),
        access_type: 'offline',
        prompt: 'consent',
        state,
      }).toString();
      return { url: u.toString(), state };
    },

    async finishLogin(code: string, state: string): Promise<{ email: string | undefined }> {
      const expires = pending.get(state);
      pending.delete(state); // a state works once
      if (expires === undefined || expires < now()) throw new Error('This login was not started here, or it expired. Start it again.');
      const t = await tokenRequest({ code, grant_type: 'authorization_code', redirect_uri: o.redirectUri });
      if (t.error || !t.access_token) throw new Error(`Google refused the login: ${t.error_description ?? t.error ?? 'no access token'}`);
      if (!t.refresh_token) throw new Error('Google did not return a refresh token. Remove this app at myaccount.google.com/permissions and log in again.');
      let email: string | undefined;
      try {
        const info = await doFetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${t.access_token}` } });
        email = info.ok ? ((await info.json()) as { email?: string }).email : undefined;
      } catch {
        /* the email is only for display */
      }
      await save({ refreshToken: t.refresh_token, accessToken: t.access_token, expiresAt: now() + (t.expires_in ?? 3600) * 1000, email });
      return { email };
    },

    /** A valid access token for Google's APIs, refreshed when needed. */
    async accessToken(): Promise<string> {
      const tok = await load();
      if (!tok) throw new Error('Not connected to Google. Log in first.');
      if (tok.expiresAt - SKEW_MS > now()) return tok.accessToken;
      const t = await tokenRequest({ refresh_token: tok.refreshToken, grant_type: 'refresh_token' });
      if (t.error === 'invalid_grant') {
        await rm(o.tokenFile, { force: true });
        throw new Error('The Google login expired. Log in again.');
      }
      if (t.error || !t.access_token) throw new Error(`Google refused to renew the login: ${t.error_description ?? t.error ?? 'no access token'}`);
      await save({ ...tok, accessToken: t.access_token, expiresAt: now() + (t.expires_in ?? 3600) * 1000 });
      return t.access_token;
    },

    async status(): Promise<{ connected: boolean; email?: string }> {
      const tok = await load();
      return tok ? { connected: true, email: tok.email } : { connected: false };
    },

    async disconnect(): Promise<void> {
      await rm(o.tokenFile, { force: true });
    },
  };
}

export type Google = ReturnType<typeof createGoogle>;
