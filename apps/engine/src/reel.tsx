import { HOOK_SECONDS, type Edl, type StyleId } from '@mr/contracts';
import { Overlay } from '@mr/overlay';
import { renderToStaticMarkup } from 'react-dom/server';

/** Sound effects live next to the composition (see export.ts, which makes them). */
export const SFX_FILES = { correct: 'assets/sfx/ting.wav', wrong: 'assets/sfx/buzz.wav' } as const;
export const SFX_SECONDS = { correct: 0.6, wrong: 0.45 } as const;
export const CUT_FILE = 'assets/cut.mp4';
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Every moment (raw-video seconds) something on screen changes, inside the cut, once each. */
export function sliceBoundaries(edl: Edl): number[] {
  const raw = [
    edl.trimIn,
    edl.trimOut,
    edl.trimIn + HOOK_SECONDS,
    ...edl.questions.flatMap((q) => [q.start, q.end]),
    ...edl.captions.flatMap((c) => [c.start, c.end]),
    ...edl.scoreEvents.map((e) => e.t),
  ];
  return [...new Set(raw.map(r3).filter((t) => t >= edl.trimIn && t <= edl.trimOut))].sort((a, b) => a - b);
}

/**
 * A HyperFrames composition for one reel. The overlay is the editor's own <Overlay>, rendered once for each
 * stretch where nothing changes and placed as a timed clip, so the MP4 matches the preview exactly.
 * The video it plays is the already-cut file (CUT_FILE), so every time here counts from the cut (0 = edl.trimIn).
 */
export function buildReelHtml(edl: Edl, styleId: StyleId): string {
  const total = r3(edl.trimOut - edl.trimIn);
  const bounds = sliceBoundaries(edl);
  const overlays = bounds.slice(0, -1).map((a, i) => {
    const b = bounds[i + 1]!;
    const markup = renderToStaticMarkup(<Overlay edl={edl} styleId={styleId} t={(a + b) / 2} hideSfxHint />);
    return `<div id="ov-${i + 1}" class="clip" data-overlay="${i + 1}" data-start="${r3(a - edl.trimIn)}" data-duration="${r3(b - a)}" data-track-index="2" style="position:absolute;inset:0;z-index:2;container-type:inline-size">${markup}</div><!--/overlay-->`;
  });
  const sounds = edl.sfx
    .filter((x) => x.t >= edl.trimIn && x.t < edl.trimOut)
    .map((x, i) => {
      const start = r3(x.t - edl.trimIn);
      const duration = r3(Math.min(SFX_SECONDS[x.kind], total - start));
      return `<audio id="sfx-${i + 1}" class="clip" src="${SFX_FILES[x.kind]}" data-start="${start}" data-duration="${duration}" data-track-index="${10 + i}" data-volume="0.8"></audio>`;
    });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${REEL_WIDTH}, height=${REEL_HEIGHT}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${REEL_WIDTH}px; height: ${REEL_HEIGHT}px; overflow: hidden; background: #000; }
      #root { position: relative; width: ${REEL_WIDTH}px; height: ${REEL_HEIGHT}px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${REEL_WIDTH}" data-height="${REEL_HEIGHT}">
      <video id="cut" class="clip" src="${CUT_FILE}" data-start="0" data-duration="${total}" data-track-index="0" data-has-audio="true" playsinline style="position:absolute;left:0;top:0;width:${REEL_WIDTH}px;height:${REEL_HEIGHT}px;object-fit:cover"></video>
      ${overlays.join('\n      ')}
      ${sounds.join('\n      ')}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
}
