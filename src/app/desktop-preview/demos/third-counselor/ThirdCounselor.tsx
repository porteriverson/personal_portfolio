'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Bell, CalendarDays, Check, ChevronLeft, ChevronRight, Home, Map as MapIcon, MapPin, MessageCircle, Minus, Plus, RotateCcw, Search, Users, X } from 'lucide-react';
import { addDays, addMonths } from './core/dates';
import type { CalendarEvent, Interaction, Person, Reminder } from './core/types';
import { calendarDays, createSampleState, dateObject, eventLabels, interactionLabels, lastVisit, prettyDate, relativeDate, timeLabel, visitStatus } from './sample';
import './third-counselor.css';

type Page = 'home' | 'contacts' | 'person' | 'map' | 'calendar' | 'reminders';
type Sheet = { kind: 'interaction'; personId?: string } | { kind: 'event'; eventId?: string; personId?: string; date: string };
const tabs = [ { id: 'home', label: 'Home', icon: Home }, { id: 'contacts', label: 'Contacts', icon: Users }, { id: 'map', label: 'Map', icon: MapIcon }, { id: 'calendar', label: 'Calendar', icon: CalendarDays } ] as const;

/** Browser reconstruction of Third Counselor's core screens, with its fictional fixtures. */
export default function ThirdCounselor({ onNavigationChange }: { onNavigationChange?: (back: (() => void) | null) => void }) {
  const [data, setData] = useState(createSampleState);
  const [page, setPage] = useState<Page>('home');
  const [personId, setPersonId] = useState(data.people[0].id);
  const [personBack, setPersonBack] = useState<Page>('contacts');
  const [query, setQuery] = useState('');
  const [contactFilter, setContactFilter] = useState<'all' | 'due'>('all');
  const [selectedDate, setSelectedDate] = useState(data.today);
  const [month, setMonth] = useState(data.today.slice(0, 7) + '-01');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [notice, setNotice] = useState('');
  const [showCompleted, setShowCompleted] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const serial = useRef(1);
  const person = data.people.find(p => p.id === personId) ?? data.people[0];
  const needsVisit = data.people.filter(p => visitStatus(p, data.interactions, data.today) !== 'Current');
  const openReminders = data.reminders.filter(r => !r.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const upcomingEvents = data.events.filter(e => e.date >= data.today).sort((a, b) => a.date.localeCompare(b.date) || (a.startTime ?? '').localeCompare(b.startTime ?? ''));
  const nameFor = (id?: string) => data.people.find(p => p.id === id)?.name ?? '';

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); scrollRef.current?.scrollTo(0, 0); }, [page, personId]);
  const openPerson = (id: string) => { setPersonBack(page === 'person' ? 'contacts' : page); setPersonId(id); setPage('person'); };
  const openSheet = (next: Sheet) => { openerRef.current = document.activeElement as HTMLElement; setSheet(next); };
  const closeSheet = useCallback(() => { setSheet(null); requestAnimationFrame(() => openerRef.current?.isConnected ? openerRef.current.focus({ preventScroll: true }) : headingRef.current?.focus()); }, []);
  const goBack = useCallback(() => {
    if (sheet) closeSheet();
    else if (page === 'person') setPage(personBack);
    else if (page !== 'home') setPage('home');
  }, [sheet, closeSheet, page, personBack]);
  useEffect(() => {
    onNavigationChange?.(page === 'home' && !sheet ? null : goBack);
    return () => onNavigationChange?.(null);
  }, [onNavigationChange, page, sheet, goBack]);
  const logFor = (id?: string) => openSheet({ kind: 'interaction', personId: id });
  const newEvent = (id?: string) => openSheet({ kind: 'event', date: selectedDate, personId: id });
  const editEvent = (event: CalendarEvent) => openSheet({ kind: 'event', eventId: event.id, date: event.date });
  const markReminder = (reminder: Reminder) => {
    setData(prev => ({ ...prev, reminders: prev.reminders.map(r => r.id === reminder.id ? { ...r, completed: !r.completed } : r) }));
    setNotice(reminder.completed ? 'Reminder reopened.' : 'Reminder completed.');
  };
  const saveInteraction = (entry: Omit<Interaction, 'id'>) => {
    const id = `local-interaction-${serial.current++}`;
    setData(prev => ({ ...prev, interactions: [{ id, ...entry }, ...prev.interactions], reminders: [
      ...(entry.followUpDate ? [{ id: `followup:${id}`, personId: entry.personId, title: entry.followUpTitle || `Follow up with ${nameFor(entry.personId)}`, dueDate: entry.followUpDate, completed: false, source: 'followup' as const }] : []),
      ...prev.reminders,
    ] }));
    setNotice(`${interactionLabels[entry.type]} logged for ${nameFor(entry.personId)}${entry.followUpDate ? '; follow-up added to reminders and calendar' : ''}.`);
    closeSheet();
  };
  const saveEvent = (event: Omit<CalendarEvent, 'id'>) => {
    const id = sheet?.kind === 'event' ? sheet.eventId : undefined;
    setData(prev => ({ ...prev, events: id ? prev.events.map(e => e.id === id ? { ...event, id } : e) : [...prev.events, { ...event, id: `local-event-${serial.current++}` }] }));
    setSelectedDate(event.date); setMonth(event.date.slice(0, 7) + '-01');
    setNotice(id ? 'Sample event updated.' : 'Sample event added to the calendar.'); closeSheet();
  };
  const goCalendar = (date: string) => { setSelectedDate(date); setMonth(date.slice(0, 7) + '-01'); setPage('calendar'); };
  const changeMonth = (delta: number) => { const next = addMonths(month, delta); setMonth(next); setSelectedDate(next); };
  const sectionTitle = page === 'person' ? person.name : page === 'reminders' ? 'Reminders' : tabs.find(t => t.id === page)?.label ?? 'Home';
  const daysEvents = data.events.filter(e => e.date === selectedDate).sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''));
  const daysReminders = openReminders.filter(r => r.dueDate === selectedDate);
  const personInteractions = data.interactions.filter(i => i.personId === person.id).sort((a, b) => b.date.localeCompare(a.date));

  return <div className="tc-app" onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); goBack(); } }}>
    <div className="tc-sample-banner"><span /> Sample data · changes stay in this preview</div>
    <span className="sr-only" role="status">{notice}</span>
    <div className="tc-main" inert={!!sheet}>
      <header className="tc-header">
        {(page === 'person' || page === 'reminders') && <button className="tc-icon-button" onClick={goBack} aria-label={page === 'person' ? 'Back to previous screen' : 'Back to dashboard'}><ArrowLeft size={18} /></button>}
        <h2 ref={headingRef} tabIndex={-1}>{sectionTitle}</h2>
        {page === 'home' && <button className="tc-icon-button" onClick={() => setPage('reminders')} aria-label={`Open reminders, ${openReminders.length} pending`}><Bell size={18} /><i /></button>}
        {(page === 'home' || page === 'person') && <button className="tc-button tc-compact" onClick={() => logFor(page === 'person' ? person.id : undefined)}><Plus size={13} /> Log interaction</button>}
        {page === 'calendar' && <button className="tc-button tc-compact" onClick={() => newEvent()}><Plus size={14} /> Event</button>}
      </header>
      <div className="tc-scroll" ref={scrollRef}>
        {page === 'home' ? <>
          <button className="tc-overview-count" onClick={() => { setContactFilter('due'); setPage('contacts'); }}><span><strong>{needsVisit.length}</strong> people need a visit</span><ArrowRight size={17} /></button>
          <Section title="Needs attention" action={<button className="tc-link" onClick={() => setPage('reminders')}>See all</button>}>
            {openReminders.slice(0, 3).map(r => <ReminderRow key={r.id} reminder={r} today={data.today} onToggle={() => markReminder(r)} onOpen={() => r.personId ? openPerson(r.personId) : goCalendar(r.dueDate)} />)}
            {!openReminders.length && <Empty icon={<Check size={24} />} title="All caught up" text="No pending reminders. Add a follow-up when logging an interaction." />}
          </Section>
          <Section title="Upcoming" action={<button className="tc-link" onClick={() => goCalendar(data.today)}>Calendar</button>}>
            {upcomingEvents.slice(0, 3).map(event => <EventRow key={event.id} event={event} subtitle={`${relativeDate(event.date, data.today)} · ${timeLabel(event.startTime)}`} onClick={() => editEvent(event)} />)}
            {!upcomingEvents.length && <p className="tc-muted tc-space">No upcoming events.</p>}
          </Section>
          <Section title="People to connect with">
            {needsVisit.slice(0, 3).map(p => <PersonRow key={p.id} person={p} status={visitStatus(p, data.interactions, data.today)} onClick={() => openPerson(p.id)} />)}
            {!needsVisit.length && <p className="tc-muted tc-space">Everyone is up to date.</p>}
          </Section>
          <p className="tc-footnote">A working preview of Third Counselor. All people, interactions, and events are fictional.</p>
        </> : page === 'contacts' ? <>
          <label className="tc-search"><Search size={16} /><input aria-label="Search sample contacts" placeholder="Search people or tags" value={query} onChange={e => setQuery(e.target.value)} /></label>
          <div className="tc-filter" aria-label="Contact filters"><button aria-pressed={contactFilter === 'all'} onClick={() => setContactFilter('all')}>All people ({data.people.length})</button><button aria-pressed={contactFilter === 'due'} onClick={() => setContactFilter('due')}>Needs a visit ({needsVisit.length})</button></div>
          <div className="tc-contact-list">{data.people.filter(p => (contactFilter === 'all' || needsVisit.some(n => n.id === p.id)) && `${p.name} ${p.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())).map(p => <PersonRow key={p.id} person={p} status={visitStatus(p, data.interactions, data.today)} onClick={() => openPerson(p.id)} />)}</div>
          {!data.people.some(p => (contactFilter === 'all' || needsVisit.some(n => n.id === p.id)) && `${p.name} ${p.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())) && <Empty icon={<Users size={25} />} title="No matching people" text="Try a different name, tag, or filter." />}
        </> : page === 'person' ? <>
          <div className="tc-profile"><span className="tc-large-avatar">{initials(person.name)}</span><StatusBadge status={visitStatus(person, data.interactions, data.today)} /><p>{person.tags.join(' · ')}</p></div>
          <Section title="Contact details"><dl className="tc-details"><div><dt>Phone</dt><dd>{person.phone}</dd></div><div><dt>Email</dt><dd>{person.email}</dd></div><div><dt>Address</dt><dd>{person.address?.street}<br />{person.address?.city}, {person.address?.state} {person.address?.postalCode}</dd></div><div><dt>Last visit</dt><dd>{lastVisit(person.id, data.interactions) ? prettyDate(lastVisit(person.id, data.interactions)!) : 'No visits logged'}</dd></div></dl><button className="tc-link tc-space" onClick={() => setPage('map')}><MapPin size={14} /> View on sample map</button></Section>
          <Section title="Upcoming" action={<button className="tc-link" onClick={() => newEvent(person.id)}>Plan event</button>}>
            {data.events.filter(e => e.personIds.includes(person.id) && e.date >= data.today).map(e => <EventRow key={e.id} event={e} subtitle={`${prettyDate(e.date)} · ${timeLabel(e.startTime)}`} onClick={() => editEvent(e)} />)}
            {openReminders.filter(r => r.personId === person.id).map(r => <ReminderRow key={r.id} reminder={r} today={data.today} onToggle={() => markReminder(r)} onOpen={() => goCalendar(r.dueDate)} />)}
            {!data.events.some(e => e.personIds.includes(person.id) && e.date >= data.today) && !openReminders.some(r => r.personId === person.id) && <p className="tc-muted tc-space">Nothing planned yet.</p>}
          </Section>
          <Section title={`Interactions (${personInteractions.length})`}>
            {personInteractions.map(i => <article className="tc-interaction" key={i.id}><div><span className={`tc-kind tc-kind-${i.type}`}>{interactionLabels[i.type]}</span><time>{prettyDate(i.date)}</time></div>{i.note && <p>{i.note}</p>}{i.followUpDate && <small><Bell size={12} /> Follow-up: {prettyDate(i.followUpDate)}</small>}</article>)}
            {!personInteractions.length && <Empty icon={<MessageCircle size={24} />} title="Start a conversation" text="Log an interaction to remember it here." />}
          </Section>
        </> : page === 'map' ? <SampleMap people={data.people} interactions={data.interactions} today={data.today} initialPersonId={personId} onPerson={openPerson} onLog={logFor} /> : page === 'calendar' ? <>
          <div className="tc-calendar-nav"><button className="tc-icon-button" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={20} /></button><h3>{prettyDate(month, { month: 'long', year: 'numeric' })}</h3><button className="tc-icon-button" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={20} /></button></div>
          <div className="tc-calendar-week" aria-hidden="true">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
          <div className="tc-calendar-days" aria-label="Choose a calendar date">{calendarDays(month).map(day => {
            const count = data.events.filter(e => e.date === day).length + openReminders.filter(r => r.dueDate === day).length;
            return <button key={day} id={`tc-day-${day}`} className={`${day.slice(0, 7) !== month.slice(0, 7) ? 'tc-outside-month' : ''} ${day === data.today ? 'tc-today' : ''}`} tabIndex={day === selectedDate ? 0 : -1} aria-pressed={day === selectedDate} aria-label={`${prettyDate(day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${day === data.today ? ', today' : ''}, ${count} items`} onClick={() => { setSelectedDate(day); if (day.slice(0, 7) !== month.slice(0, 7)) setMonth(day.slice(0, 7) + '-01'); }} onKeyDown={e => {
              const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
              if (offset === undefined) return; e.preventDefault(); const next = addDays(day, offset); setSelectedDate(next); setMonth(next.slice(0, 7) + '-01'); requestAnimationFrame(() => document.getElementById(`tc-day-${next}`)?.focus());
            }}><span>{dateObject(day).getDate()}</span>{count > 0 && <i />}</button>;
          })}</div>
          <div className="tc-agenda-heading"><h3>{prettyDate(selectedDate, { weekday: 'long', month: 'short', day: 'numeric' })}</h3><button className="tc-link" onClick={() => goCalendar(data.today)}>Today</button></div>
          {daysEvents.map(event => <EventRow key={event.id} event={event} subtitle={`${timeLabel(event.startTime)}${event.location ? ` · ${event.location}` : ''}`} onClick={() => editEvent(event)} />)}
          {daysReminders.map(r => <ReminderRow key={r.id} reminder={r} today={data.today} onToggle={() => markReminder(r)} onOpen={() => r.personId ? openPerson(r.personId) : undefined} />)}
          {!daysEvents.length && !daysReminders.length && <Empty icon={<CalendarDays size={25} />} title="A little room in your day" text="Add a visit, meeting, interview, or reminder."><button className="tc-button" onClick={() => newEvent()}><Plus size={14} /> Add an event</button></Empty>}
        </> : <>
          <div className="tc-filter"><button aria-pressed={!showCompleted} onClick={() => setShowCompleted(false)}>Pending ({openReminders.length})</button><button aria-pressed={showCompleted} onClick={() => setShowCompleted(true)}>Completed</button></div>
          {data.reminders.filter(r => r.completed === showCompleted).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).map(r => <ReminderRow key={r.id} reminder={r} today={data.today} onToggle={() => markReminder(r)} onOpen={() => r.personId ? openPerson(r.personId) : goCalendar(r.dueDate)} />)}
          {!data.reminders.some(r => r.completed === showCompleted) && <Empty icon={<Check size={25} />} title={showCompleted ? 'Nothing completed yet' : 'All caught up'} text="Follow-ups you add while logging interactions appear here." />}
        </>}
      </div>
      <nav className="tc-tabs" aria-label="Third Counselor navigation">{tabs.map(t => <button key={t.id} aria-current={(page === t.id || page === 'person' && t.id === 'contacts') ? 'page' : undefined} onClick={() => setPage(t.id)}><t.icon size={21} strokeWidth={page === t.id ? 2.2 : 1.7} /><span>{t.label}</span></button>)}</nav>
    </div>
    {sheet && <div className="tc-sheet" role="region" aria-label={sheet.kind === 'interaction' ? 'Log an interaction' : sheet.eventId ? 'Edit sample event' : 'Add sample event'}><header><h2>{sheet.kind === 'interaction' ? 'Log interaction' : sheet.eventId ? 'Edit event' : 'New event'}</h2><button className="tc-icon-button" onClick={closeSheet} aria-label="Close form"><X size={20} /></button></header>
      {sheet.kind === 'interaction' ? <InteractionForm key={sheet.personId ?? 'all'} people={data.people} today={data.today} initialPersonId={sheet.personId} onSave={saveInteraction} onCancel={closeSheet} /> : <EventForm key={sheet.eventId ?? sheet.date} people={data.people} initial={data.events.find(e => e.id === sheet.eventId)} date={sheet.date} personId={sheet.personId} onSave={saveEvent} onCancel={closeSheet} />}
    </div>}
  </div>;
}

function initials(name: string) { return name.split(' ').map(n => n[0]).slice(0, 2).join(''); }
function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) { return <section className="tc-section"><div className="tc-section-heading"><h3>{title}</h3>{action}</div>{children}</section>; }
function StatusBadge({ status }: { status: string }) { return <span className={`tc-status tc-status-${status.toLowerCase().replaceAll(' ', '-')}`}>{status}</span>; }
function Empty({ title, text, icon, children }: { title: string; text: string; icon: ReactNode; children?: ReactNode }) { return <div className="tc-empty">{icon}<h3>{title}</h3><p>{text}</p>{children}</div>; }
function PersonRow({ person, status, onClick }: { person: Person; status: string; onClick: () => void }) { return <button className="tc-person-row" onClick={onClick}><span className="tc-avatar">{initials(person.name)}</span><span><strong>{person.name}</strong><small>{person.tags.join(' · ')}</small></span><StatusBadge status={status} /><ChevronRight size={14} /></button>; }
function ReminderRow({ reminder, today, onToggle, onOpen }: { reminder: Reminder; today: string; onToggle: () => void; onOpen: () => void }) { return <div className={`tc-reminder-row ${reminder.completed ? 'tc-reminder-done' : ''}`}><button className="tc-reminder-check" aria-label={`${reminder.completed ? 'Reopen' : 'Complete'} ${reminder.title}`} aria-pressed={reminder.completed} onClick={onToggle}>{reminder.completed && <Check size={13} />}</button><button onClick={onOpen}><strong>{reminder.title}</strong><small className={!reminder.completed && reminder.dueDate < today ? 'tc-overdue' : ''}>{reminder.completed ? 'Completed' : `${relativeDate(reminder.dueDate, today)}${reminder.dueDate < today ? ' · Past due' : ''}`}</small></button><ChevronRight size={13} /></div>; }
function EventRow({ event, subtitle, onClick }: { event: CalendarEvent; subtitle: string; onClick: () => void }) { return <button className="tc-event-row" onClick={onClick}><span className={`tc-event-icon tc-event-${event.kind}`}>{event.kind === 'visit' ? <Users size={17} /> : event.kind === 'reminder' ? <Bell size={17} /> : <CalendarDays size={17} />}</span><span><strong>{event.title}</strong><small>{subtitle}</small></span><ChevronRight size={14} /></button>; }

function InteractionForm({ people, today, initialPersonId, onSave, onCancel }: { people: Person[]; today: string; initialPersonId?: string; onSave: (entry: Omit<Interaction, 'id'>) => void; onCancel: () => void }) {
  const [personId, setPersonId] = useState(initialPersonId ?? '');
  const [type, setType] = useState<Interaction['type']>('visit');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [followUp, setFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState(addDays(today, 7));
  const [followUpTitle, setFollowUpTitle] = useState('');
  return <form className="tc-form tc-scroll" onSubmit={e => { e.preventDefault(); onSave({ personId, type, date, note: note.trim() || undefined, followUpDate: followUp ? followUpDate : undefined, followUpTitle: followUp ? followUpTitle.trim() || undefined : undefined }); }}>
    <p className="tc-form-intro">A small moment worth remembering.</p>
    <label>Person<select autoFocus required value={personId} onChange={e => setPersonId(e.target.value)}><option value="" disabled>Choose a person</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <fieldset><legend>Interaction type</legend><div className="tc-choice-grid">{(['visit', 'call', 'interview', 'other'] as const).map(kind => <button key={kind} type="button" aria-pressed={type === kind} onClick={() => setType(kind)}>{interactionLabels[kind]}</button>)}</div></fieldset>
    <label>Date<input type="date" required value={date} max={today} min="1900-01-01" onChange={e => setDate(e.target.value)} /></label>
    <label>Notes <span className="tc-optional">(optional)</span><textarea value={note} onChange={e => setNote(e.target.value)} placeholder="What would be helpful to remember?" maxLength={2000} rows={4} /></label>
    <label className="tc-checkbox"><input type="checkbox" checked={followUp} onChange={e => setFollowUp(e.target.checked)} /><span>Add a follow-up reminder</span></label>
    {followUp && <div className="tc-followup-fields"><label>Follow up on<input type="date" required min={date} value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} /></label><label>Reminder title <span className="tc-optional">(optional)</span><input value={followUpTitle} maxLength={120} onChange={e => setFollowUpTitle(e.target.value)} placeholder="e.g. Ask how the move went" /></label><p className="tc-muted">It will appear on the dashboard and calendar.</p></div>}
    <button className="tc-button tc-full" type="submit"><Check size={16} /> Save interaction</button><button className="tc-cancel" type="button" onClick={onCancel}>Cancel</button>
  </form>;
}

function EventForm({ people, initial, date: initialDate, personId: initialPersonId, onSave, onCancel }: { people: Person[]; initial?: CalendarEvent; date: string; personId?: string; onSave: (event: Omit<CalendarEvent, 'id'>) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [kind, setKind] = useState<CalendarEvent['kind']>(initial?.kind ?? (initialPersonId ? 'visit' : 'meeting'));
  const [date, setDate] = useState(initial?.date ?? initialDate);
  const [allDay, setAllDay] = useState(initial?.allDay ?? false);
  const [startTime, setStartTime] = useState(initial?.startTime ?? '09:00');
  const [endTime, setEndTime] = useState(initial?.endTime ?? '');
  const [personId, setPersonId] = useState(initial?.personIds[0] ?? initialPersonId ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState('');
  return <form className="tc-form tc-scroll" onSubmit={e => {
    e.preventDefault();
    if (!title.trim()) { setError('Give the event a title.'); return; }
    if (!allDay && endTime && endTime <= startTime) { setError('Choose an end time after the start time.'); return; }
    onSave({ title: title.trim(), kind, date, allDay, startTime: allDay ? undefined : startTime, endTime: allDay ? undefined : endTime || undefined, timeZone: initial?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone, personIds: personId ? [personId] : [], attendeeNames: [], hostUserIds: [], location: location.trim() || undefined, notes: notes.trim() || undefined });
  }}>
    <label>Title<input autoFocus required value={title} maxLength={120} onChange={e => setTitle(e.target.value)} placeholder="e.g. Visit with Aaron" /></label>
    <label>Type<select value={kind} onChange={e => setKind(e.target.value as CalendarEvent['kind'])}>{Object.entries(eventLabels).map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select></label>
    <label>Date<input type="date" required value={date} min="1900-01-01" onChange={e => setDate(e.target.value)} /></label>
    <label className="tc-checkbox"><input type="checkbox" checked={allDay} onChange={e => setAllDay(e.target.checked)} /><span>All day</span></label>
    {!allDay && <div className="tc-time-fields"><label>Starts<input type="time" required value={startTime} onChange={e => setStartTime(e.target.value)} /></label><label>Ends <span className="tc-optional">(optional)</span><input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} /></label></div>}
    <label>Person <span className="tc-optional">(optional)</span><select value={personId} onChange={e => setPersonId(e.target.value)}><option value="">No person linked</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label>Location <span className="tc-optional">(optional)</span><input value={location} maxLength={160} onChange={e => setLocation(e.target.value)} placeholder="A sample place to meet" /></label>
    <label>Notes <span className="tc-optional">(optional)</span><textarea value={notes} maxLength={2000} onChange={e => setNotes(e.target.value)} rows={3} /></label>
    {error && <p className="tc-error" role="alert">{error}</p>}
    <button className="tc-button tc-full" type="submit"><Check size={16} /> {initial ? 'Save changes' : 'Create event'}</button><button type="button" className="tc-cancel" onClick={onCancel}>Cancel</button>
  </form>;
}

function SampleMap({ people, interactions, today, initialPersonId, onPerson, onLog }: { people: Person[]; interactions: Interaction[]; today: string; initialPersonId: string; onPerson: (id: string) => void; onLog: (id: string) => void }) {
  const [selectedId, setSelectedId] = useState(initialPersonId);
  const [dueOnly, setDueOnly] = useState(false);
  const [zoom, setZoom] = useState(1);
  const visible = people.filter(p => !dueOnly || visitStatus(p, interactions, today) !== 'Current');
  const selected = visible.find(p => p.id === selectedId) ?? visible[0];
  const lats = people.map(p => p.location?.lat ?? 0), lngs = people.map(p => p.location?.lng ?? 0);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  return <div className="tc-map-page">
    <div className="tc-map-heading"><span><MapPin size={13} /> Cedar Hollow</span><span>{visible.length} sample contacts</span></div>
    <div className="tc-map-filter"><label><input type="checkbox" checked={dueOnly} onChange={e => setDueOnly(e.target.checked)} /> Needs a visit only</label></div>
    <div className="tc-map-viewport" aria-label="Illustrated fictional neighborhood map with selectable contact pins">
      <div className="tc-map-content" style={{ transform: `scale(${zoom})` }}>
        <svg viewBox="0 0 500 500" preserveAspectRatio="none" aria-hidden="true" className="tc-map-art">
          <rect width="500" height="500" fill="#e7ecdf" />
          <path d="M345 -10Q285 90 371 178T343 335T410 510" fill="none" stroke="#bacfd1" strokeWidth="33" />
          <path d="M0 95L200 105L260 72M15 260L215 250L285 320L500 300M-5 410L240 400L500 430M75 -10L90 500M230 -10L220 510M450 -10L465 510" fill="none" stroke="#ccd3c2" strokeWidth="22" />
          <path d="M0 95L200 105L260 72M15 260L215 250L285 320L500 300M-5 410L240 400L500 430M75 -10L90 500M230 -10L220 510M450 -10L465 510" fill="none" stroke="#fffdf3" strokeWidth="15" />
          <rect x="110" y="305" width="89" height="67" rx="16" fill="#bdcfab" /><path d="M125 345Q150 305 184 350" fill="none" stroke="#d8e5c5" strokeWidth="5" />
          {[[112,132],[159,132],[112,181],[165,194],[254,130],[280,170],[110,36],[153,30],[22,147],[24,195],[253,364],[295,360],[115,435],[170,438],[362,40],[393,90],[378,212],[407,236]].map(([x, y], i) => <rect key={i} x={x} y={y} width="25" height="20" rx="3" fill="#d1d8c5" stroke="#c0cbb4" />)}
          <g fill="#8b9b83" fontSize="9" fontFamily="Arial,sans-serif"><text x="110" y="91">Juniper Lane</text><text x="110" y="245">Cottonwood Court</text><text x="113" y="390">Willow Bend</text><text x="120" y="353">Meadow Park</text><text x="295" y="471">CEDAR HOLLOW</text></g>
        </svg>
        {visible.map(p => <button key={p.id} className={`tc-map-pin ${selected?.id === p.id ? 'tc-pin-selected' : ''} ${visitStatus(p, interactions, today) === 'Current' ? 'tc-pin-current' : ''}`} style={{ left: `${18 + 64 * ((p.location?.lng ?? minLng) - minLng) / (maxLng - minLng || 1)}%`, top: `${18 + 64 * (1 - ((p.location?.lat ?? minLat) - minLat) / (maxLat - minLat || 1))}%` }} onClick={() => setSelectedId(p.id)} aria-label={`Show ${p.name} on sample map`} aria-pressed={selected?.id === p.id} title={p.name}><span>{initials(p.name)}</span></button>)}
      </div>
      <div className="tc-map-zoom"><button onClick={() => setZoom(z => Math.min(1.6, z + .2))} disabled={zoom >= 1.6} aria-label="Zoom sample map in"><Plus size={17} /></button><button onClick={() => setZoom(z => Math.max(1, z - .2))} disabled={zoom <= 1} aria-label="Zoom sample map out"><Minus size={17} /></button><button onClick={() => setZoom(1)} aria-label="Reset sample map zoom"><RotateCcw size={14} /></button></div>
    </div>
    <p className="tc-map-disclaimer">Illustrated sample neighborhood · not for navigation</p>
    {selected ? <div className="tc-map-selection" aria-live="polite"><button className="tc-map-person" onClick={() => onPerson(selected.id)}><strong>{selected.name}</strong><StatusBadge status={visitStatus(selected, interactions, today)} /><span>{selected.address?.street}</span><ChevronRight size={15} /></button><button className="tc-button tc-full" onClick={() => onLog(selected.id)}><Plus size={14} /> Log interaction</button></div> : <Empty icon={<Check size={24} />} title="Everyone is up to date" text="Turn off the filter to see all sample contacts." />}
    <Section title="People on the map">{visible.map(p => <button className="tc-map-list-row" key={p.id} onClick={() => setSelectedId(p.id)} aria-pressed={selected?.id === p.id}><MapPin size={14} /><span>{p.name}</span>{selected?.id === p.id && <Check size={14} />}</button>)}</Section>
  </div>;
}
