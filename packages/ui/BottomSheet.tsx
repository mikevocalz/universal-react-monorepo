'use client';
import { tv } from 'tailwind-variants';
import { Modal } from 'react-native';
import { View, Text, Pressable } from './tw';

// Gesture-driven drag-to-dismiss comes later with Reanimated (nav-shell prompt);
// for now the sheet slides via the Modal's native animationType and dismisses
// from the scrim / hardware back only.
const sheet = tv({
  slots: {
    wrapper: 'flex-1 justify-end',
    scrim: 'absolute inset-0 bg-ink-950/60',
    surface: 'rounded-t-sheet bg-surface-raised px-4 pb-6 pt-2 shadow-overlay',
    handle: 'mb-3 h-1 w-10 self-center rounded-full bg-border-strong',
    title: 'mb-3 font-display text-xl font-semibold text-text',
  },
});

export interface SheetSurfaceProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * The presentational sheet surface — exported separately so it can render
 * inline (e.g. in Storybook) without the RN Modal portal.
 */
export function SheetSurface({ title, children, className }: SheetSurfaceProps) {
  const s = sheet();
  return (
    <View role="dialog" aria-modal aria-label={title} className={s.surface({ className })}>
      <View className={s.handle()} />
      {title ? <Text className={s.title()}>{title}</Text> : null}
      {children}
    </View>
  );
}

export interface BottomSheetProps extends SheetSurfaceProps {
  open: boolean;
  onClose: () => void;
}

export function BottomSheet({ open, onClose, ...surfaceProps }: BottomSheetProps) {
  const s = sheet();
  return (
    <Modal transparent visible={open} animationType="slide" onRequestClose={onClose}>
      <View className={s.wrapper()}>
        <Pressable aria-label="Close sheet" onPress={onClose} className={s.scrim()} />
        <SheetSurface {...surfaceProps} />
      </View>
    </Modal>
  );
}
