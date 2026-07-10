import type { ReactNode } from 'react';
import { Motion } from '@legendapp/motion';
import { MiniPlayerDock, ExpandedPlayer, usePlayerStore } from '@sos/app';

// §9 tab-bar accessory slot — Legend Motion owns entrance choreography
// (ladder rung 3). Mini player wins when audio is active (priority rule);
// other accessory kinds (announcements, downloads) join in later prompts.
export function AccessoryHost() {
  const hasTrack = usePlayerStore((s) => s.queue.length > 0);
  const accessory: ReactNode = hasTrack ? <MiniPlayerDock /> : null;
  if (!accessory) return <ExpandedPlayer />;
  return (
    <>
      <Motion.View
        initial={{ y: 56, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 24, stiffness: 260 }}
      >
        {accessory}
      </Motion.View>
      <ExpandedPlayer />
    </>
  );
}
