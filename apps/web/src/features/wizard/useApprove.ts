import type { Video, VideoPatch } from '@mr/contracts';
import { useRef, useState } from 'react';
import { useCurrentUser, useData } from '../../data/DataProvider';

/**
 * One approval per click: a ref blocks the second click of a double click before React re-renders,
 * and `expected` (the status this screen was showing) makes the data layer reject stale approvals.
 */
export function useApprove(video: Video, onDone: (v: Video) => void) {
  const data = useData();
  const { user } = useCurrentUser();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const approve = async (patch?: VideoPatch) => {
    if (!user || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      if (patch) await data.updateVideo(video.videoId, patch);
      onDone(await data.approve(video.videoId, user, video.status));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      inFlight.current = false;
      setBusy(false);
    }
  };
  return { approve, busy, error };
}
