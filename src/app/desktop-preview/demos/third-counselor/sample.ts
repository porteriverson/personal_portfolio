import { addDays, addMonths } from './core/dates';
import { demoDataset } from './core/demo';
import type { CalendarEvent, Interaction, Person, Reminder } from './core/types';

export type SampleState = { today: string; people: Person[]; interactions: Interaction[]; reminders: Reminder[]; events: CalendarEvent[] };
export const interactionLabels = { visit: 'Visit', call: 'Call', interview: 'Interview', other: 'Other', text: 'Text' };
export const eventLabels = { visit: 'Visit', meeting: 'Meeting', interview: 'Interview', reminder: 'Reminder', other: 'Other' };

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function dateObject(date: string) { return new Date(`${date}T12:00:00`); }
export function prettyDate(date: string, options?: Intl.DateTimeFormatOptions) {
  return dateObject(date).toLocaleDateString('en-US', options ?? { month: 'short', day: 'numeric', year: 'numeric' });
}
export function relativeDate(date: string, today: string) {
  if (date === today) return 'Today';
  if (date === addDays(today, 1)) return 'Tomorrow';
  return prettyDate(date, { month: 'short', day: 'numeric' });
}
export function createSampleState(): SampleState {
  const today = dateKey(new Date());
  const data = demoDataset(today, 12);
  const makeEvent = (id: string, title: string, kind: CalendarEvent['kind'], offset: number, time: string, personIds: string[] = []): CalendarEvent => ({
    id, title, kind, date: addDays(today, offset), allDay: false, startTime: time,
    timeZone: 'UTC', personIds, attendeeNames: [], hostUserIds: [],
    location: kind === 'visit' ? 'Cedar Hollow · sample address' : 'Community center · sample location',
    notes: 'Fictional event for this portfolio preview.',
  });
  return { today, ...data, events: [
    makeEvent('sample-event-1', 'Visit with Aaron', 'visit', 1, '18:00', [data.people[0].id]),
    makeEvent('sample-event-2', 'Neighborhood service project', 'meeting', 3, '10:00'),
    makeEvent('sample-event-3', 'Check in with Daniel', 'interview', 5, '16:30', [data.people[3].id]),
  ] };
}
export function lastVisit(personId: string, interactions: Interaction[]) {
  return interactions.filter(i => i.personId === personId && i.type === 'visit').map(i => i.date).sort().at(-1);
}
export function visitStatus(person: Person, interactions: Interaction[], today: string): 'Overdue' | 'Due soon' | 'Current' | 'Never visited' {
  const last = lastVisit(person.id, interactions);
  if (!last) return 'Never visited';
  const due = addMonths(last, person.cadenceMonths);
  if (due < today) return 'Overdue';
  if (due <= addDays(today, 30)) return 'Due soon';
  return 'Current';
}
export function calendarDays(month: string) {
  const first = dateObject(`${month.slice(0, 7)}-01`);
  const start = addDays(dateKey(first), -first.getDay());
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
export function timeLabel(time?: string) {
  if (!time) return 'All day';
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}
