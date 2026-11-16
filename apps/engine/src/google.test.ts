import { existsSync, mkdtempSync, readFileSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createGoogle, SCOPES, type GoogleFetch } from './google';

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });

function setup(replies: Record<string, ReturnType<typeof reply> | ReturnType<typeof reply>[]> = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'google-'));
  const tokenFile = path.join(dir, 'google-token.json');
  const calls: { url: string; body: string; headers: Record<string, string> }[] = [];
  const queues = Object.fromEntries(Object.entries(replies).map(([k, v]) => [k, Array.isArray(v) ? [...v] : [v]]));
  const fetchFn: GoogleFetch = vi.fn(async (url, init) => {
    calls.push({ url, body: init?.body ?? '', headers: init?.headers ?? {} });
    const key = Object.keys(queues).find((k) => url.includes(k));
    const q = key ? queues[key]! : undefined;
    const r = q?.length ? (q.length > 1 ? q.shift()! : q[0]!) : reply(500, { error: 'unscripted' });
    return r;
  });
  const clock = { t: 1_000_000 };
  const google = createGoogle({ clientId: 'the-client-id.apps.googleusercontent.com', clientSecret: 'GOCSPX-the-secret', redirectUri: 'http://127.0.0.1:5181/api/google/callback', tokenFile, fetchFn, now: () => clock.t });
  return { google, calls, tokenFile, clock, fetchFn };
}

const exchange = reply(200, { access_token: 'ya29.first', refresh_token: '1//refresh-1', expires_in: 3600, scope: SCOPES.join(' '), token_type: 'Bearer' });
const userinfo = reply(200, { email: 'editor@medroyale.co.uk' });

describe('createGoogle login', () => {
  it('builds the Google consent address with offline access, every scope and a state', () => {
    const { google } = setup();
    const { url, state } = google.startLogin();
    const u = new URL(url);
    expect(u.origin + u.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(u.searchParams.get('client_id')).toBe('the-client-id.apps.googleusercontent.com');
    expect(u.searchParams.get('redirect_uri')).toBe('http://127.0.0.1:5181/api/google/callback');
    expect(u.searchParams.get('response_type')).toBe('code');
    expect(u.searchParams.get('access_type')).toBe('offline');
    expect(u.searchParams.get('prompt')).toBe('consent');
    expect(u.searchParams.get('scope')!.split(' ')).toEqual(SCOPES);
    expect(u.searchParams.get('state')).toBe(state);
    expect(url).not.toContain('GOCSPX');
  });

  it('refuses a callback whose state it did not hand out, without calling Google', async () => {
    const { google, fetchFn } = setup();
    await expect(google.finishLogin('code-1', 'forged')).rejects.toThrow(/not started here|expired/i);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('swaps the code for tokens, learns the email and keeps the refresh token in a private file', async () => {
    const { google, calls, tokenFile } = setup({ 'oauth2.googleapis.com/token': exchange, 'oauth2/v3/userinfo': userinfo });
    const { state } = google.startLogin();
    const out = await google.finishLogin('code-1', state);
    expect(out).toEqual({ email: 'editor@medroyale.co.uk' });
    const body = new URLSearchParams(calls[0]!.body);
    expect(body.get('code')).toBe('code-1');
    expect(body.get('grant_type')).toBe('authorization_code');
    expect(body.get('client_secret')).toBe('GOCSPX-the-secret');
    expect(body.get('redirect_uri')).toBe('http://127.0.0.1:5181/api/google/callback');
    expect(calls[1]!.headers.Authorization).toBe('Bearer ya29.first');
    expect(JSON.parse(readFileSync(tokenFile, 'utf8'))).toMatchObject({ refreshToken: '1//refresh-1', email: 'editor@medroyale.co.uk' });
    expect(statSync(tokenFile).mode & 0o777).toBe(0o600);
  });

  it('uses a state only once', async () => {
    const { google } = setup({ 'oauth2.googleapis.com/token': exchange, 'oauth2/v3/userinfo': userinfo });
    const { state } = google.startLogin();
    await google.finishLogin('code-1', state);
    await expect(google.finishLogin('code-2', state)).rejects.toThrow(/not started here|expired/i);
  });

  it('explains when Google refuses the code', async () => {
    const { google } = setup({ 'oauth2.googleapis.com/token': reply(400, { error: 'invalid_grant', error_description: 'Bad Request' }) });
    const { state } = google.startLogin();
    await expect(google.finishLogin('bad', state)).rejects.toThrow('Google refused the login: Bad Request');
  });

  it('explains when Google sends no refresh token, and saves nothing', async () => {
    const { google, tokenFile } = setup({ 'oauth2.googleapis.com/token': reply(200, { access_token: 'ya29.x', expires_in: 3600 }), 'oauth2/v3/userinfo': userinfo });
    const { state } = google.startLogin();
    await expect(google.finishLogin('code-1', state)).rejects.toThrow(/refresh token/i);
    expect(existsSync(tokenFile)).toBe(false);
  });
});

/** A logged-in engine. `later` is what Google answers to the NEXT token request (a refresh). */
async function connected(over: Parameters<typeof setup>[0] = {}) {
  const later = over['oauth2.googleapis.com/token'];
  const s = setup({ ...over, 'oauth2.googleapis.com/token': [exchange, ...(later ? (Array.isArray(later) ? later : [later]) : [])], 'oauth2/v3/userinfo': userinfo });
  const { state } = s.google.startLogin();
  await s.google.finishLogin('code-1', state);
  s.calls.length = 0;
  return s;
}

describe('createGoogle access token', () => {
  it('says to log in first when there is no login yet', async () => {
    await expect(setup().google.accessToken()).rejects.toThrow(/log in/i);
    expect(await setup().google.status()).toEqual({ connected: false });
  });

  it('hands out the saved access token while it is still valid, with no network call', async () => {
    const { google, calls } = await connected();
    expect(await google.accessToken()).toBe('ya29.first');
    expect(calls).toHaveLength(0);
  });

  it('refreshes once the access token is about to expire, and keeps the refresh token', async () => {
    const { google, calls, clock, tokenFile } = await connected({ 'oauth2.googleapis.com/token': reply(200, { access_token: 'ya29.second', expires_in: 3600 }) });
    clock.t += 3_600_000;
    expect(await google.accessToken()).toBe('ya29.second');
    const body = new URLSearchParams(calls[0]!.body);
    expect(body.get('grant_type')).toBe('refresh_token');
    expect(body.get('refresh_token')).toBe('1//refresh-1');
    expect(JSON.parse(readFileSync(tokenFile, 'utf8'))).toMatchObject({ refreshToken: '1//refresh-1', accessToken: 'ya29.second' });
  });

  it('asks for a new login when Google says the refresh token no longer works', async () => {
    const { google, clock, tokenFile } = await connected({ 'oauth2.googleapis.com/token': reply(400, { error: 'invalid_grant' }) });
    clock.t += 3_600_000;
    await expect(google.accessToken()).rejects.toThrow(/expired.*log in again/i);
    expect(existsSync(tokenFile)).toBe(false);
    expect(await google.status()).toEqual({ connected: false });
  });

  it('reports who is connected, and never exposes a token or the secret', async () => {
    const { google } = await connected();
    const status = await google.status();
    expect(status).toEqual({ connected: true, email: 'editor@medroyale.co.uk' });
    expect(JSON.stringify(status)).not.toMatch(/refresh|ya29|GOCSPX/);
  });

  it('forgets the login on request', async () => {
    const { google, tokenFile } = await connected();
    await google.disconnect();
    expect(existsSync(tokenFile)).toBe(false);
    expect((await google.status()).connected).toBe(false);
  });
});
