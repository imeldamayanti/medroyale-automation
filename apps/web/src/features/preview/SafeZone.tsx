/**
 * Areas the Instagram Reels UI covers on a 9:16 reel. APPROXIMATE (common creator guidance for 1080x1920):
 * top bar ~10%, bottom caption/username ~22%, right-hand buttons ~14% wide from ~45% down.
 * Replace with Imelda's exact spec when it arrives.
 */
export const SAFE_ZONE = { top: 10, bottom: 22, right: 14, rightFrom: 45 };

const shade = { position: 'absolute', background: 'rgba(255,69,58,.28)', outline: '1px dashed rgba(255,69,58,.9)' } as const;

export function SafeZone() {
  const z = SAFE_ZONE;
  return (
    <div data-testid="safe-zone" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div style={{ ...shade, top: 0, left: 0, right: 0, height: `${z.top}%` }} />
      <div style={{ ...shade, bottom: 0, left: 0, right: 0, height: `${z.bottom}%` }} />
      <div style={{ ...shade, top: `${z.rightFrom}%`, bottom: `${z.bottom}%`, right: 0, width: `${z.right}%` }} />
      <div style={{ position: 'absolute', bottom: `${z.bottom + 1}%`, left: '4%', color: '#fff', fontSize: 10, textShadow: '0 1px 2px #000' }}>Instagram UI (approx.)</div>
    </div>
  );
}
