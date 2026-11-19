import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Work already paid for is kept per video, so running the same video again costs nothing:
 *   <root>/<video key>/transcript.json        what whisper heard
 *   <root>/<video key>/brain-<prompt id>.json what Claude answered for exactly that prompt
 * The video key comes from the file's bytes, not its name, so a renamed copy still hits the cache
 * and two different clips called "IMG_0001.mov" never share one.
 */
const short = (hex: string) => hex.slice(0, 16);

export function hashText(text: string): string {
  return short(createHash('sha256').update(text).digest('hex'));
}

export async function fileKey(file: string): Promise<string> {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return short(hash.digest('hex'));
}

/** Parsed JSON saved under (key, name), or null when it is missing or damaged. */
export async function readCache(root: string, key: string, name: string): Promise<unknown | null> {
  try {
    return JSON.parse(await readFile(path.join(root, key, `${name}.json`), 'utf8'));
  } catch {
    return null;
  }
}

export async function writeCache(root: string, key: string, name: string, value: unknown): Promise<void> {
  await mkdir(path.join(root, key), { recursive: true });
  await writeFile(path.join(root, key, `${name}.json`), JSON.stringify(value, null, 2));
}
