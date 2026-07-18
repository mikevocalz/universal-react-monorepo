'use client';
import {
  EventDetailScreen as SharedEventDetailScreen,
  type EventDetailScreenProps,
} from './screen.shared';

function downloadIcs(ics: string, title: string) {
  const url = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${title}.ics`;
  anchor.click();
}

export function EventDetailScreen(props: EventDetailScreenProps) {
  return <SharedEventDetailScreen {...props} onExportIcs={downloadIcs} />;
}
