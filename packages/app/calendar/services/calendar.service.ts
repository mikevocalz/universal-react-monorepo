import type { EventSummary } from '../../events/types/events.types';

export type CalendarView = 'agenda' | 'week' | 'month';

export interface AgendaSection {
  /** e.g. "December 2026" or "This week" */
  title: string;
  events: EventSummary[];
}

const MONTH_FMT = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

export function groupAgenda(events: EventSummary[]): AgendaSection[] {
  const byMonth = new Map<string, EventSummary[]>();
  for (const e of events) {
    const key = MONTH_FMT.format(new Date(e.startsAt));
    byMonth.set(key, [...(byMonth.get(key) ?? []), e]);
  }
  return [...byMonth.entries()].map(([title, evts]) => ({ title, events: evts }));
}

export function filterWeek(events: EventSummary[], from = new Date()): EventSummary[] {
  const end = new Date(from);
  end.setDate(end.getDate() + 7);
  return events.filter((e) => {
    const t = new Date(e.startsAt);
    return t >= from && t <= end;
  });
}

export interface MonthCell {
  date: Date;
  inMonth: boolean;
  events: EventSummary[];
}

/** 6x7 grid for the given month, events attached per day. */
export function buildMonthGrid(events: EventSummary[], year: number, month: number): MonthCell[] {
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const cells: MonthCell[] = [];
  for (let i = 0; i < 42; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    cells.push({
      date,
      inMonth: date.getMonth() === month,
      events: events.filter((e) => {
        const t = new Date(e.startsAt);
        return t.getFullYear() === date.getFullYear()
          && t.getMonth() === date.getMonth()
          && t.getDate() === date.getDate();
      }),
    });
  }
  return cells;
}

export function eventDateParts(startsAt: string): { day: string; month: string; time: string } {
  const d = new Date(startsAt);
  return {
    day: String(d.getDate()),
    month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    time: d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit' }),
  };
}
