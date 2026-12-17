// Reused from porteriverson/bishop-crm, revision 7dbb29cf7a794e96216ebb8b32e877dd25d29fa6.
import { addDays, addMonths, parseIsoDate, formatIsoDate } from './dates';
import { DEFAULT_CADENCE_MONTHS, type Interaction, type InteractionType, type IsoDate, type Person, type Reminder } from './types';

/*
 * Entirely fictional people for demo mode, screenshots, and App Store review.
 * Names, phone numbers (555 range), emails (example.com), and addresses are made up.
 */

const FIRST = [
  'Aaron', 'Benjamin', 'Calvin', 'Daniel', 'Eli', 'Franklin', 'Gabriel', 'Henry', 'Isaac', 'James', 'Kenneth', 'Lucas',
  'Marcus', 'Nathan', 'Oscar', 'Peter', 'Quentin', 'Robert', 'Samuel', 'Thomas', 'Victor', 'Walter', 'Xavier', 'Yusuf',
  'Zachary', 'Andre', 'Bradley', 'Carlos', 'Dennis', 'Edward', 'Felix', 'George',
];
const LAST = [
  'Whitfield', 'Ortiz', 'Brooks', 'Okafor', 'Thompson', 'Hayes', 'Nguyen', 'Castillo', 'Lindqvist', 'Abernathy', 'Morales',
  'Fairbanks', 'Delgado', 'Pruitt', 'Haddad', 'Sorensen', 'Iverson', 'Kimura', 'Lambert', 'Mendoza', 'Novak', 'Osei',
  'Petrov', 'Quintero', 'Rasmussen', 'Silva', 'Tanaka', 'Underwood', 'Vasquez', 'Watanabe', 'Young', 'Zeller',
];
const STREETS = [
  'Juniper Ln', 'Cottonwood Ct', 'Aspen Dr', 'Larkspur Way', 'Ridgecrest Rd', 'Meadowlark Ave', 'Willow Bend', 'Pinon Pl',
  'Foothill Cir', 'Sagebrush Trl', 'Bluebell St', 'Canyon View Dr',
];
const AREAS = [
  { tag: 'North side', lat: 40.028, lng: -105.256 },
  { tag: 'South side', lat: 40.009, lng: -105.252 },
  { tag: 'East side', lat: 40.021, lng: -105.236 },
  { tag: 'West side', lat: 40.015, lng: -105.271 },
];

const VISIT_NOTES = [
  'Dropped by after work. Brought the neighborhood newsletter.',
  'Helped move a couch. Asked about a ride to the clinic next month.',
  'Short visit on the porch. Doing well.',
  'Visited with my companion. Kids starting school next week.',
  'Brought dinner. Will check back after the surgery.',
  'Talked about the service project on Saturday.',
];
const OTHER_NOTES: Record<Exclude<InteractionType, 'visit'>, string[]> = {
  call: ['Called to check in. Doing fine.', 'Phone call about rides to the activity.', 'Left a voicemail.'],
  interview: ['Talked through how things are going.', 'Checked in about the family and next steps.'],
  text: ['Texted a birthday wish.', 'Texted to set up a visit.', 'Sent the meeting time.'],
  other: ['Chatted after the meeting.', 'Ran into him at the store.'],
};

/** Small deterministic PRNG so the demo looks the same every time it is loaded. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface DemoDataset {
  people: Person[];
  interactions: Interaction[];
  reminders: Reminder[];
}

/** Builds a realistic dataset relative to `today`: a mix of current, due-soon, overdue, and never-visited people. */
export function demoDataset(today: IsoDate, count = 32): DemoDataset {
  const rand = mulberry32(42);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
  const people: Person[] = [];
  const interactions: Interaction[] = [];
  const reminders: Reminder[] = [];
  const thisYear = parseIsoDate(today).year;

  for (let i = 0; i < count; i++) {
    const id = `demo-person-${String(i + 1).padStart(2, '0')}`;
    const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`;
    const area = AREAS[i % AREAS.length]!;
    const age = 19 + Math.floor(rand() * 68);

    // Every fifth person has a birthday in the next few weeks so the dashboard has something to show.
    const birthday =
      i % 5 === 2
        ? (() => {
            const upcoming = parseIsoDate(addDays(today, 3 + i));
            return formatIsoDate({ year: thisYear - age, month: upcoming.month, day: Math.min(upcoming.day, 28) });
          })()
        : formatIsoDate({ year: thisYear - age, month: 1 + Math.floor(rand() * 12), day: 1 + Math.floor(rand() * 28) });

    const tags = [area.tag];
    if (age > 75) tags.push('Homebound');
    if (age < 26) tags.push('Student');
    if (i % 9 === 4) tags.push('New move-in');

    people.push({
      id,
      name,
      phone: `(555) 01${String(i % 100).padStart(2, '0')}-${String(2000 + i * 37).slice(-4)}`,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`,
      address: { street: `${100 + Math.floor(rand() * 2400)} ${pick(STREETS)}`, city: 'Cedar Hollow', state: 'CO', postalCode: '80301' },
      location: { lat: area.lat + (rand() - 0.5) * 0.012, lng: area.lng + (rand() - 0.5) * 0.016, source: 'geocoder' },
      birthday,
      tags,
      cadenceMonths: tags.includes('Homebound') ? 3 : DEFAULT_CADENCE_MONTHS,
      active: true,
    });

    // Status mix: ~15% never visited, ~20% overdue, ~15% due soon, the rest current.
    const roll = rand();
    let lastVisit: IsoDate | undefined;
    const cadence = people[i]!.cadenceMonths;
    if (roll < 0.15) lastVisit = undefined;
    else if (roll < 0.35) lastVisit = addDays(addMonths(today, -cadence), -(10 + Math.floor(rand() * 120)));
    else if (roll < 0.5) lastVisit = addDays(addMonths(today, -cadence), 2 + Math.floor(rand() * 25));
    else lastVisit = addDays(today, -(3 + Math.floor(rand() * 150)));

    let n = 0;
    const nextId = () => `demo-interaction-${String(i + 1).padStart(2, '0')}-${++n}`;
    if (lastVisit) {
      interactions.push({ id: nextId(), personId: id, date: lastVisit, type: 'visit', note: pick(VISIT_NOTES) });
      const older = addMonths(lastVisit, -(cadence + Math.floor(rand() * 4)));
      interactions.push({ id: nextId(), personId: id, date: older, type: 'visit', note: pick(VISIT_NOTES) });
    }
    const extra = Math.floor(rand() * 3);
    for (let k = 0; k < extra; k++) {
      const type = pick(['call', 'interview', 'other'] as const);
      interactions.push({ id: nextId(), personId: id, date: addDays(today, -(1 + Math.floor(rand() * 200))), type, note: pick(OTHER_NOTES[type]) });
    }

    if (i % 7 === 1 && lastVisit) {
      const interaction = interactions.find((x) => x.personId === id && x.date === lastVisit)!;
      interaction.followUpDate = addDays(today, 2 + (i % 5));
      reminders.push({
        id: followUpReminderId(interaction.id),
        personId: id,
        title: followUpTitle(name),
        dueDate: interaction.followUpDate,
        completed: false,
        source: 'followup',
      });
    }
  }

  reminders.push(
    { id: 'demo-reminder-1', title: 'Plan quorum service project', dueDate: addDays(today, 4), completed: false, source: 'manual' },
    {
      id: 'demo-reminder-2',
      personId: people[3]?.id,
      title: `Arrange rides for ${people[3]?.name ?? 'a member'}`,
      dueDate: addDays(today, 1),
      completed: false,
      source: 'manual',
    },
    { id: 'demo-reminder-3', title: 'Update visiting assignments', dueDate: addDays(today, -2), completed: false, source: 'manual' },
  );

  return { people, interactions, reminders };
}

/** Just the people, for places that only need names and addresses. */
export function demoPeople(today: IsoDate = '2026-01-01'): Person[] {
  return demoDataset(today).people;
}

// Pure helpers retained locally instead of importing the production repository.
function followUpReminderId(interactionId: string) { return `followup:${interactionId}`; }
function followUpTitle(name: string | undefined) { return name ? `Follow up with ${name}` : 'Follow up'; }
