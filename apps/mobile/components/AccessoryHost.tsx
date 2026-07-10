import type { ReactNode } from 'react';
import { Motion } from '@legendapp/motion';

// §9 tab-bar accessory slot — Legend Motion owns entrance choreography
// (ladder rung 3). Mini player wins when audio is active; the player domain
// (PROMPT-11) feeds this. Until then the slot renders nothing.
export function AccessoryHost() {
  const accessory: ReactNode = null; // player/announcement/download accessories plug in here
  if (!accessory) return null;
  return (
    <Motion.View
      initial={{ y: 56, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 24, stiffness: 260 }}
    >
      {accessory}
    </Motion.View>
  );
}
