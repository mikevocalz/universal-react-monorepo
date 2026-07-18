'use client';
import { Share } from 'react-native';
import {
  EventDetailScreen as SharedEventDetailScreen,
  type EventDetailScreenProps,
} from './screen.shared';

export function EventDetailScreen(props: EventDetailScreenProps) {
  return (
    <SharedEventDetailScreen
      {...props}
      onExportIcs={(ics, title) => Share.share({ message: ics, title })}
    />
  );
}
