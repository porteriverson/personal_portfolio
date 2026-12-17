// Reused from porteriverson/bishop-crm, revision 7dbb29cf7a794e96216ebb8b32e877dd25d29fa6.
/** ISO calendar date without time, e.g. "2026-11-05". */
export type IsoDate = string;

/** Full ISO timestamp, e.g. "2026-11-05T22:24:00.000Z". */
export type IsoDateTime = string;

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface GeoPoint {
  lat: number;
  lng: number;
  /** "geocoder" when resolved automatically, "manual" when the user placed the pin. */
  source: 'geocoder' | 'manual';
}

export interface Person {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: Address;
  location?: GeoPoint;
  /** Address key of a lookup that found no match, so it is not repeated until the address changes. */
  geocodeMiss?: string;
  /** Birthday as "YYYY-MM-DD", or "--MM-DD" when the year is unknown. */
  birthday?: string;
  job?: string;
  hobbies?: string;
  bestTimeToVisit?: string;
  tags: string[];
  /** How often this person should be visited. Defaults to DEFAULT_CADENCE_MONTHS. */
  cadenceMonths: number;
  notes?: string;
  /** False when the person is no longer on the roster but has not been removed. */
  active: boolean;
}

export const INTERACTION_TYPES = ['visit', 'call', 'interview', 'other'] as const;
/** `text` remains readable for interactions saved by older app versions. */
export type InteractionType = (typeof INTERACTION_TYPES)[number] | 'text';

export interface Interaction {
  id: string;
  personId: string;
  date: IsoDate;
  type: InteractionType;
  note?: string;
  followUpDate?: IsoDate;
  /** Short title shown on the linked follow-up reminder. */
  followUpTitle?: string;
  /** Private context carried into the notes field when the reminder is opened. */
  followUpNote?: string;
  /** Account that first recorded this interaction, for attribution in a shared list. */
  createdBy?: string;
  createdByName?: string;
  /** Most recent account to edit it. Empty until another edit occurs. */
  updatedBy?: string;
  updatedByName?: string;
}

/** "planned" reminders come from Plan visits and close automatically when the visit is logged. */
export const REMINDER_SOURCES = ['birthday', 'manual', 'followup', 'planned'] as const;
export type ReminderSource = (typeof REMINDER_SOURCES)[number];

export interface Reminder {
  id: string;
  personId?: string;
  title: string;
  note?: string;
  dueDate: IsoDate;
  completed: boolean;
  source: ReminderSource;
  /** Custom follow-up title; absent follow-up titles are generated from the linked person's current name. */
  followUpTitle?: string;
  /** Optional confirmed time. Unset reminders and planned visits remain date-only. */
  startTime?: string;
  endTime?: string;
  timeZone?: string;
  hostUserIds?: string[];
}

export type CalendarEventKind = 'meeting' | 'interview' | 'visit' | 'reminder' | 'other';
export type CalendarFrequency = 'daily' | 'weekly' | 'monthly';

export interface CalendarEventOverride {
  /** The original occurrence date is the key. Null skips that occurrence. */
  date?: IsoDate;
  title?: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  notes?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  kind: CalendarEventKind;
  date: IsoDate;
  allDay: boolean;
  startTime?: string;
  endTime?: string;
  timeZone: string;
  location?: string;
  notes?: string;
  personIds: string[];
  attendeeNames: string[];
  /** Team members whose booking links should treat this event as busy. */
  hostUserIds: string[];
  alertMinutes?: number;
  recurrence?: { frequency: CalendarFrequency; interval: number; until?: IsoDate; weekdays?: number[] };
  exceptions?: Record<IsoDate, CalendarEventOverride | null>;
  /** Reserved for later Apple/Google calendar integration. */
  external?: { provider: 'apple' | 'google'; calendarId: string; eventId: string; status: string };
}

export const DEFAULT_CADENCE_MONTHS = 12;
