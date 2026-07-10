'use client';
/**
 * Premium interaction haptics via react-native-pulsar (project decision).
 * Semantic vocabulary — components never call Pulsar directly.
 */
import { Presets } from 'react-native-pulsar';

export const haptics = {
  /** button/row press */
  tap: () => Presets.System.impactLight(),
  /** primary action confirmed (RSVP, check-in, post) */
  success: () => Presets.System.notificationSuccess(),
  /** destructive/warning moment */
  warning: () => Presets.System.notificationWarning(),
  /** tab/segment/selection change */
  selection: () => Presets.System.selection(),
};
