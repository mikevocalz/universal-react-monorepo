'use client';
import { PlaybackEngine, MiniPlayerDock, ExpandedPlayer, usePlayerStore } from '@sos/app';

/** Web player shell: engine + bottom-docked mini player (§9 accessory analog). */
export function PlayerDock() {
  const hasTrack = usePlayerStore((s) => s.queue.length > 0);
  return (
    <>
      <PlaybackEngine />
      {hasTrack ? (
        <div className="sticky bottom-0 z-40 mx-auto w-full max-w-content-feed px-0 sm:px-4 sm:pb-2">
          <div className="overflow-hidden sm:rounded-card sm:shadow-raised">
            <MiniPlayerDock />
          </div>
        </div>
      ) : null}
      <ExpandedPlayer />
    </>
  );
}
