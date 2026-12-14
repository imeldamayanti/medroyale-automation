import type { Edl, StyleId } from '@mr/contracts';
import { useEffect, useRef, useState } from 'react';
import { Overlay } from './Overlay';
import { SafeZone } from './SafeZone';

type Props = {
  src?: string;
  poster?: string;
  edl: Edl;
  styleId: StyleId;
  hookColorIndex?: number;
  /** Freeze the overlay (and video) at this time, e.g. 0.5 for the first-frame still. */
  time?: number;
  /** Freeze the video at a different moment than the overlay (style reference compare). Defaults to `time`. */
  videoTime?: number;
  onTime?(t: number): void;
  width?: number | string;
  /** Draw the areas Instagram's Reels UI covers (approximate until the exact spec arrives). */
  showSafeZone?: boolean;
};

/** 9:16 player with the style overlay drawn live in the browser. Falls back to a dark placeholder. */
export function PhonePreview({ src, poster, edl, styleId, hookColorIndex, time, videoTime, onTime, width = 300, showSafeZone }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(time ?? 0);
  const [failed, setFailed] = useState(false);
  const frozen = time !== undefined;
  const shown = frozen ? time : t;
  const seekTo = videoTime ?? time;

  useEffect(() => {
    if (frozen && ref.current && seekTo !== undefined) {
      ref.current.currentTime = seekTo;
      ref.current.pause();
    }
  }, [frozen, seekTo]);

  // The video starts at question 1 (edl.trimIn) and ends at edl.trimOut; the raw opening is never shown.
  const { trimIn, trimOut } = edl;
  const hasEnd = trimOut > trimIn;
  const keepInCut = (v: HTMLVideoElement) => {
    if (v.currentTime < trimIn - 0.05) v.currentTime = trimIn;
    else if (hasEnd && v.currentTime >= trimOut) v.pause();
  };
  useEffect(() => {
    if (!frozen && ref.current && ref.current.currentTime < trimIn) ref.current.currentTime = trimIn;
  }, [frozen, trimIn]);

  const hasVideo = !!src && !failed;
  return (
    <div style={{ width, maxWidth: '100%', aspectRatio: '9 / 16', position: 'relative', borderRadius: 22, overflow: 'hidden', background: '#1c1a18', containerType: 'inline-size', flexShrink: 0 }}>
      {hasVideo ? (
        <video
          ref={ref}
          src={src}
          poster={poster}
          playsInline
          muted
          controls={!frozen}
          // Browser fullscreen shows the raw file without our overlay (and crops it on a wide screen), so it is off.
          controlsList="nofullscreen noremoteplayback"
          disablePictureInPicture
          onError={() => setFailed(true)}
          onLoadedMetadata={(e) => {
            if (frozen && seekTo !== undefined) e.currentTarget.currentTime = seekTo;
            else if (!frozen && trimIn > 0) e.currentTarget.currentTime = trimIn;
          }}
          onPlay={(e) => {
            const v = e.currentTarget;
            if (!frozen && (v.currentTime < trimIn || (hasEnd && v.currentTime >= trimOut))) v.currentTime = trimIn;
          }}
          data-video-time={frozen ? seekTo : undefined}
          onTimeUpdate={(e) => {
            if (!frozen) keepInCut(e.currentTarget);
            const now = e.currentTarget.currentTime;
            setT(now);
            onTime?.(now);
          }}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', background: '#000' }}
        />
      ) : poster ? (
        // No file to play (e.g. a trial reel that lives on Instagram): its picture is the frame, the overlay is drawn on it.
        <img data-testid="preview-poster" src={poster} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : (
        <div data-testid="preview-placeholder" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#8a8178', fontSize: 12, textAlign: 'center', padding: 20 }}>
          No sample video yet
          <br />
          (run scripts/copy-samples.sh)
        </div>
      )}
      <Overlay edl={edl} styleId={styleId} t={shown} hookColorIndex={hookColorIndex} />
      {showSafeZone && <SafeZone />}
    </div>
  );
}
