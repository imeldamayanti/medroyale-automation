import type { Video } from '@mr/contracts';
import { useState } from 'react';

/** Cover for a reel card: its poster, else the first frame of the video, else a grey tile labelled "Sample frame". No stock photos. */
export function VideoCover({ video }: { video: Pick<Video, 'poster' | 'src'> }) {
  const [broken, setBroken] = useState(false);
  const shown = !broken && (video.poster || video.src);
  return (
    <div className="cover">
      {shown ? (
        video.poster ? (
          <img src={video.poster} alt="" loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <video src={`${video.src}#t=0.5`} preload="metadata" muted playsInline aria-hidden="true" tabIndex={-1} onError={() => setBroken(true)} />
        )
      ) : (
        <span className="sf">Sample frame</span>
      )}
    </div>
  );
}
