/**
 * Instagram Reels safe zone for a 1080×1920 reel (spec Imelda sent 2026-11-10), as % of the frame:
 * 250 px top, 420 px bottom, 70 px left; on the right 55 px down to y = 1110 px, then 193 px (like/comment buttons).
 */
export const SAFE_ZONE = {
  top: (250 / 1920) * 100,
  bottom: (420 / 1920) * 100,
  left: (70 / 1080) * 100,
  rightUpper: (55 / 1080) * 100,
  rightLower: (193 / 1080) * 100,
  split: ((250 + 860) / 1920) * 100,
};

const shade = { position: 'absolute', background: 'rgba(255,69,58,.28)' } as const;

export function SafeZone() {
  const z = SAFE_ZONE;
  return (
    <div data-testid="safe-zone" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div style={{ ...shade, top: 0, left: 0, right: 0, height: `${z.top}%` }} />
      <div style={{ ...shade, bottom: 0, left: 0, right: 0, height: `${z.bottom}%` }} />
      <div style={{ ...shade, top: `${z.top}%`, bottom: `${z.bottom}%`, left: 0, width: `${z.left}%` }} />
      <div style={{ ...shade, top: `${z.top}%`, height: `${z.split - z.top}%`, right: 0, width: `${z.rightUpper}%` }} />
      <div style={{ ...shade, top: `${z.split}%`, bottom: `${z.bottom}%`, right: 0, width: `${z.rightLower}%` }} />
      <div style={{ position: 'absolute', bottom: `${z.bottom + 0.8}%`, left: `${z.left + 1}%`, color: '#fff', fontSize: 10, textShadow: '0 1px 2px #000' }}>Instagram UI covers the red areas</div>
    </div>
  );
}
