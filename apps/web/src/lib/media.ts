/** Read a video's duration in the browser; resolves undefined if metadata never loads (e.g. in tests). */
export function readDuration(url: string, timeoutMs = 1200): Promise<number | undefined> {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    const done = (d?: number) => {
      clearTimeout(timer);
      v.removeAttribute('src');
      resolve(d && Number.isFinite(d) ? Math.round(d * 10) / 10 : undefined);
    };
    const timer = setTimeout(() => done(undefined), timeoutMs);
    v.preload = 'metadata';
    v.onloadedmetadata = () => done(v.duration);
    v.onerror = () => done(undefined);
    v.src = url;
  });
}
