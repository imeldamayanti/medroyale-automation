import type { Edl, StyleId } from '@mr/contracts';
import { useEffect, useRef, useState } from 'react';
import { Overlay } from './Overlay';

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
};

/** 9:16 player with the style overlay drawn live in the browser. Falls back to a dark placeholder. */
export function PhonePreview({ src, poster, edl, styleId, hookColorIndex, time, videoTime, onTime, width = 300 }: Props) {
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
          onError={() => setFailed(true)}
          onLoadedMetadata={(e) => frozen && seekTo !== undefined && (e.currentTarget.currentTime = seekTo)}
          data-video-time={frozen ? seekTo : undefined}
          onTimeUpdate={(e) => {
            const now = e.currentTarget.currentTime;
            setT(now);
            onTime?.(now);
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <div data-testid="preview-placeholder" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#8a8178', fontSize: 12, textAlign: 'center', padding: 20 }}>
          No sample video yet
          <br />
          (run scripts/copy-samples.sh)
        </div>
      )}
      <Overlay edl={edl} styleId={styleId} t={shown} hookColorIndex={hookColorIndex} />
    </div>
  );
}
