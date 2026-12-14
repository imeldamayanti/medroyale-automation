import { createReadStream } from 'node:fs';
import { del, put } from '@vercel/blob';

/**
 * Instagram's Reels publishing for this app wants a `video_url` it can fetch, not an upload of the bytes (the resumable upload
 * answers "The parameter video_url is required"). So the exported MP4 is put on a public link for the few minutes Instagram
 * needs, and taken down again as soon as the post is done (or has failed).
 *
 * The link has a random suffix, so it cannot be guessed, and it is deleted after use. The token stays in this process.
 */
export type HostedVideo = { url: string; remove: () => Promise<void> };
export type MediaHost = {
  /** Puts the MP4 on a public URL. `name` is only a readable label for the file, e.g. the video id. */
  upload: (file: { path: string; size: number }, name: string) => Promise<HostedVideo>;
};

export function createBlobHost(token: string): MediaHost {
  return {
    async upload(file, name) {
      const blob = await put(`reels/${name.replace(/[^A-Za-z0-9._-]/g, '_')}.mp4`, createReadStream(file.path), {
        access: 'public',
        token,
        addRandomSuffix: true,
        contentType: 'video/mp4',
        multipart: file.size > 20_000_000,
      });
      return { url: blob.url, remove: () => del(blob.url, { token }) };
    },
  };
}
