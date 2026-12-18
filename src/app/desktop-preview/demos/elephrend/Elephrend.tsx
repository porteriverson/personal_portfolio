'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, CalendarDays, Cake, Check, ChevronRight, Gift, Heart, Keyboard, Lightbulb, Mail, Mic, Pencil, Phone, Plus, Search, Settings, ShieldCheck, Trash2, User, Users, X } from 'lucide-react';
import { createSampleData, daysUntil, formatDate, nextOccurrence, sampleConversation, type Contact, type DemoData, type Idea } from './sample';
import './elephrend.css';

type Tab = 'contacts' | 'dates' | 'record' | 'ideas' | 'settings';
type Sheet = { kind: 'contact' | 'date' | 'idea'; id?: string; contactId?: string };
const tabs = [
  { id: 'contacts', label: 'Contacts', icon: Users },
  { id: 'dates', label: 'Dates', icon: CalendarDays },
  { id: 'record', label: 'Record', icon: Mic },
  { id: 'ideas', label: 'Ideas', icon: Lightbulb },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export default function Elephrend({ onNavigationChange }: { onNavigationChange?: (back: (() => void) | null) => void }) {
  const [data, setData] = useState(createSampleData);
  const [tab, setTab] = useState<Tab>('contacts');
  const [contactId, setContactId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [relationship, setRelationship] = useState('All');
  const [ideaFilter, setIdeaFilter] = useState('All');
  const [sort, setSort] = useState('name');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [recordContact, setRecordContact] = useState('maya');
  const [mode, setMode] = useState<'voice' | 'type'>('voice');
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');
  const [removedIdea, setRemovedIdea] = useState<Idea | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const serial = useRef(1);
  const person = data.contacts.find(c => c.id === contactId);
  const recordingFor = data.contacts.find(c => c.id === recordContact) ?? data.contacts[0];
  const nameFor = (id: string) => data.contacts.find(c => c.id === id)?.name ?? 'Contact';
  const upcoming = data.dates.map(d => ({ ...d, next: nextOccurrence(d, data.today) })).filter(d => d.next >= data.today).sort((a, b) => a.next.localeCompare(b.next));
  const visibleContacts = data.contacts.filter(c => `${c.name} ${c.relationship} ${c.interests}`.toLowerCase().includes(query.toLowerCase()) && (relationship === 'All' || c.relationship === relationship)).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
  const visibleIdeas = data.ideas.filter(i => `${i.title} ${nameFor(i.contactId)}`.toLowerCase().includes(query.toLowerCase()) && (ideaFilter === 'All' || i.status === ideaFilter));

  useEffect(() => { scrollRef.current?.scrollTo(0, 0); headingRef.current?.focus({ preventScroll: true }); }, [tab, contactId]);

  const goTab = (next: Tab) => { setTab(next); setContactId(null); setQuery(''); };
  const openContact = (id: string) => { setContactId(id); };
  const openSheet = (next: Sheet) => { openerRef.current = document.activeElement as HTMLElement; setSheet(next); };
  const closeSheet = useCallback(() => { setSheet(null); requestAnimationFrame(() => openerRef.current?.isConnected ? openerRef.current.focus({ preventScroll: true }) : headingRef.current?.focus()); }, []);
  const goBack = useCallback(() => {
    if (sheet) closeSheet();
    else if (contactId) setContactId(null);
    else if (tab !== 'contacts') { setTab('contacts'); setQuery(''); }
  }, [sheet, closeSheet, contactId, tab]);
  useEffect(() => {
    onNavigationChange?.(tab === 'contacts' && !contactId && !sheet ? null : goBack);
    return () => onNavigationChange?.(null);
  }, [onNavigationChange, tab, contactId, sheet, goBack]);
  const captureFor = (id: string, typed = false) => { setRecordContact(id); setMode(typed ? 'type' : 'voice'); setDraft(''); goTab('record'); };
  const announce = (text: string) => { setNotice(text); setRemovedIdea(null); };
  const saveMemory = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setData(prev => ({ ...prev, memories: [{ id: `local-memory-${serial.current++}`, contactId: recordContact, text: draft.trim(), date: data.today }, ...prev.memories] }));
    setDraft(''); announce(`Memory saved for ${recordingFor.name}.`); openContact(recordContact);
  };
  const deleteIdea = (idea: Idea) => {
    setData(prev => ({ ...prev, ideas: prev.ideas.filter(i => i.id !== idea.id) }));
    setRemovedIdea(idea); setNotice('Idea deleted.');
  };
  const saveSheet = (fields: FormData) => {
    if (!sheet) return;
    const value = (name: string) => String(fields.get(name) ?? '').trim();
    const id = sheet.id ?? `local-${sheet.kind}-${serial.current++}`;
    if (sheet.kind === 'contact') {
      const contact: Contact = { id, name: value('name'), relationship: value('relationship'), phone: value('phone'), email: value('email'), interests: value('interests') };
      setData(prev => ({ ...prev, contacts: sheet.id ? prev.contacts.map(c => c.id === id ? contact : c) : [...prev.contacts, contact] }));
    } else if (sheet.kind === 'date') {
      const date = { id, contactId: value('contactId'), title: value('title'), date: value('date'), yearly: fields.has('yearly') };
      setData(prev => ({ ...prev, dates: sheet.id ? prev.dates.map(d => d.id === id ? date : d) : [...prev.dates, date] }));
    } else {
      const idea: Idea = { id, contactId: value('contactId'), title: value('title'), price: value('price'), category: value('category'), status: value('status') as Idea['status'] };
      setData(prev => ({ ...prev, ideas: sheet.id ? prev.ideas.map(i => i.id === id ? idea : i) : [idea, ...prev.ideas] }));
    }
    announce(`${sheet.kind === 'contact' ? 'Contact' : sheet.kind === 'date' ? 'Date' : 'Idea'} ${sheet.id ? 'updated' : 'added'}.`); closeSheet();
  };
  const title = person ? person.name : tab === 'dates' ? 'Upcoming' : tab === 'record' ? `Recording for ${recordingFor.name}` : tabs.find(t => t.id === tab)!.label;
  const subtitles = { contacts: 'Remember what matters to your people', dates: 'Important dates to remember', record: '', ideas: 'Gift suggestions & more', settings: 'A little more about this preview' };

  const ideaCard = (idea: Idea) => <article className="el-card el-idea" key={idea.id}>
    <button className="el-person-link" onClick={() => openContact(idea.contactId)}>{nameFor(idea.contactId)}</button>
    <button className="el-icon el-delete" aria-label={`Delete ${idea.title}`} onClick={() => deleteIdea(idea)}><Trash2 size={15} /></button>
    <button className="el-idea-body" onClick={() => openSheet({ kind: 'idea', id: idea.id })} aria-label={`Edit ${idea.title}`}><h3>{idea.title}</h3><div className="el-badges"><span>{idea.price}</span><span className="el-neutral">{idea.category}</span><span className={idea.status !== 'Saved' ? 'el-success' : ''}>{idea.status}</span></div></button>
  </article>;

  return <div className="el-app" onKeyDown={event => {
    if (event.key !== 'Escape') return;
    if (sheet || person || tab !== 'contacts') {
      event.preventDefault(); event.stopPropagation();
      goBack();
    }
  }}>
    <div className="el-demo-label"><span /> Sample data · changes stay in this preview</div>
    <div className="el-main" inert={!!sheet}>
      <header className={`el-header ${person ? 'el-detail-header' : ''} ${tab === 'record' && !person ? 'el-record-header' : ''}`}>
        {person && <button className="el-icon" onClick={goBack} aria-label="Back to previous screen"><ArrowLeft size={20} /></button>}
        <div><h2 ref={headingRef} tabIndex={-1}>{title}</h2>{!person && subtitles[tab] && <p>{subtitles[tab]}</p>}</div>
        {person && <button className="el-icon" aria-label={`Edit ${person.name}`} onClick={() => openSheet({ kind: 'contact', id: person.id })}><Pencil size={16} /></button>}
      </header>
      {notice && <div className="el-notice"><span role="status">{notice}</span>{removedIdea && <button onClick={() => { setData(prev => ({ ...prev, ideas: [removedIdea, ...prev.ideas] })); setRemovedIdea(null); setNotice('Idea restored.'); }}>Undo</button>}<button className="el-icon" aria-label="Dismiss message" onClick={() => { setNotice(''); setRemovedIdea(null); }}><X size={13} /></button></div>}
      <div className="el-scroll" ref={scrollRef}>
        {person ? <>
          <div className="el-profile"><Avatar contact={person} large /></div>
          <div className="el-actions">
            <button onClick={() => captureFor(person.id)}><span><Mic size={19} /></span>Record</button>
            <button onClick={() => openSheet({ kind: 'idea', contactId: person.id })}><span><Gift size={19} /></span>Gift Idea</button>
            <button onClick={() => captureFor(person.id, true)}><span><Lightbulb size={19} /></span>Remember</button>
          </div>
          <Section title="Contact Information"><dl className="el-details">
            <div><Phone size={17} /><span><dt>Phone</dt><dd>{person.phone || 'Not added yet'}</dd></span></div>
            <div><Mail size={17} /><span><dt>Email</dt><dd>{person.email || 'Not added yet'}</dd></span></div>
            <div><User size={17} /><span><dt>Relationship</dt><dd>{person.relationship}</dd></span></div>
          </dl></Section>
          <Section title="Interests & Hobbies"><div className="el-interest"><Heart size={18} /><div><small>NOTES</small><p>{person.interests || 'Add the little things you want to remember.'}</p></div></div></Section>
          <Section title="Important Dates" action={<button className="el-link" onClick={() => openSheet({ kind: 'date', contactId: person.id })}><Plus size={13} /> Add</button>}>
            {data.dates.filter(d => d.contactId === person.id).map(d => <button className="el-detail-row" key={d.id} onClick={() => openSheet({ kind: 'date', id: d.id })}><CalendarDays size={18} /><span><strong>{d.title}</strong><small>{formatDate(nextOccurrence(d, data.today))}{d.yearly ? ' · Every year' : ''}</small></span><ChevronRight size={15} /></button>)}
            {!data.dates.some(d => d.contactId === person.id) && <p className="el-muted">No important dates yet.</p>}
          </Section>
          <Section title="Memories & Conversations" action={<button className="el-link" onClick={() => captureFor(person.id, true)}><Plus size={13} /> Add</button>}>
            {data.memories.filter(m => m.contactId === person.id).map(m => <article className="el-card el-memory" key={m.id}><small>{formatDate(m.date)}</small><p>{m.text}</p></article>)}
            {!data.memories.some(m => m.contactId === person.id) && <p className="el-muted">Your next conversation can be the first memory.</p>}
          </Section>
          <Section title="Gift Ideas">{data.ideas.filter(i => i.contactId === person.id).map(ideaCard)}{!data.ideas.some(i => i.contactId === person.id) && <p className="el-muted">Save a thoughtful idea using Gift Idea above.</p>}</Section>
        </> : tab === 'contacts' ? <>
          <SearchField value={query} onChange={setQuery} placeholder="Search contacts" />
          <div className="el-toolbar"><label><span className="sr-only">Sort contacts</span><select aria-label="Sort contacts" value={sort} onChange={e => setSort(e.target.value)}><option value="name">Name A–Z</option><option value="reverse">Name Z–A</option></select></label><label><span className="sr-only">Filter contacts</span><select aria-label="Filter contacts" value={relationship} onChange={e => setRelationship(e.target.value)}>{['All', 'Friend', 'Family', 'Coworker', 'Other'].map(f => <option key={f}>{f}</option>)}</select></label></div>
          <p className="el-list-label">ELEPHRENDS · {visibleContacts.length}</p>
          {visibleContacts.map(c => {
            const next = upcoming.find(d => d.contactId === c.id);
            return <button className="el-contact" key={c.id} onClick={() => openContact(c.id)}><Avatar contact={c} /><span><strong>{c.name}</strong><small>{c.relationship}</small>{next && <em><CalendarDays size={10} />{next.title} · {daysUntil(next.next, data.today) === 0 ? 'Today' : `in ${daysUntil(next.next, data.today)} days`}</em>}</span><ChevronRight size={15} /></button>;
          })}
          {!visibleContacts.length && <Empty icon={<Users />} title="No matching contacts" text="Try another name or relationship filter." />}
        </> : tab === 'dates' ? <>
          {upcoming.map(d => {
            const days = daysUntil(d.next, data.today);
            return <article className={`el-card el-date ${days === 0 ? 'el-date-today' : ''}`} key={d.id}>
              <button className="el-date-open" onClick={() => openSheet({ kind: 'date', id: d.id })} aria-label={`Edit ${d.title} for ${nameFor(d.contactId)}`}><span className="el-countdown">{days === 0 ? <Cake size={21} /> : <b>{days}</b>}<small>{days === 0 ? 'Today' : days === 1 ? 'day' : 'days'}</small></span><span><strong>{nameFor(d.contactId)}</strong><small>{d.title} · {new Date(`${d.next}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>{d.yearly && <em>Repeats yearly</em>}</span><ChevronRight size={14} /></button>
              <div className="el-date-actions"><button onClick={() => openContact(d.contactId)}>View contact</button><button onClick={() => { setIdeaFilter('All'); goTab('ideas'); setQuery(nameFor(d.contactId)); }}><Gift size={12} /> Gift ideas</button></div>
            </article>;
          })}
          {!upcoming.length && <Empty icon={<CalendarDays />} title="No upcoming dates" text="Add an important date to someone you care about." />}
        </> : tab === 'record' ? <form className="el-record" onSubmit={saveMemory}>
          <label className="el-contact-picker"><User size={18} /><span className="sr-only">Recording contact</span><select aria-label="Recording contact" value={recordContact} onChange={e => { setRecordContact(e.target.value); setDraft(''); }}>{data.contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <h3>Input Mode</h3><div className="el-modes"><button type="button" aria-pressed={mode === 'voice'} onClick={() => setMode('voice')}><Mic size={15} />Voice</button><button type="button" aria-pressed={mode === 'type'} onClick={() => setMode('type')}><Keyboard size={16} />Type</button></div>
          {mode === 'voice' && <div className={`el-voice ${draft ? 'el-voice-compact' : ''}`}><button type="button" className="el-mic" onClick={() => { setDraft(sampleConversation(recordingFor)); announce('Sample conversation loaded. You can edit it before saving.'); }} aria-label="Load sample conversation"><Mic size={32} /></button><strong>Try a sample conversation</strong><p>Load a sample to explore the recording flow.<br />Microphone and speech recognition are available in the iPhone app.</p></div>}
          {(mode === 'type' || draft) && <div className="el-note-input"><label htmlFor="el-memory">{mode === 'type' ? 'Type your notes' : 'Sample conversation'}</label><p>What would you like to remember about {recordingFor.name.split(' ')[0]}?</p><textarea id="el-memory" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write what you want to remember from this interaction…" required maxLength={5000} rows={6} /><button className="el-button" type="submit" disabled={!draft.trim()}><Check size={15} />Save memory</button></div>}
          {mode === 'type' && !draft && <button type="button" className="el-link el-load-sample" onClick={() => setDraft(sampleConversation(recordingFor))}>Use sample notes</button>}
        </form> : tab === 'ideas' ? <>
          <SearchField value={query} onChange={setQuery} placeholder="Search ideas or contacts" />
          <div className="el-filters" aria-label="Filter ideas">{['All', 'Saved', 'Purchased', 'Given'].map(f => <button key={f} aria-pressed={ideaFilter === f} onClick={() => setIdeaFilter(f)}>{f}</button>)}</div>
          {visibleIdeas.map(ideaCard)}
          {!visibleIdeas.length && <Empty icon={<Lightbulb />} title="No matching ideas" text="Try another filter, or save a new gift idea." />}
        </> : <>
          <div className="el-settings-profile"><span className="el-avatar"><Heart size={24} /></span><strong>Welcome to Elephrend</strong><p>Remember the little things.<br />Show up for your people.</p></div>
          <Section title="About this demo"><div className="el-card el-about"><ShieldCheck size={21} /><h3>A space to explore</h3><p>All contacts and conversations are fictional. Your changes stay in this preview and reset when you leave the demo.</p><p>Explore contacts, add important dates, save typed memories, and keep gift ideas for your people.</p><p>The iPhone app also includes voice capture and contact imports.</p></div></Section>
        </>}
      </div>
      {!person && ['contacts', 'dates', 'ideas'].includes(tab) && <button className="el-fab" aria-label={`Add ${tab === 'contacts' ? 'contact' : tab === 'dates' ? 'important date' : 'gift idea'}`} onClick={() => openSheet({ kind: tab === 'contacts' ? 'contact' : tab === 'dates' ? 'date' : 'idea' })}><Plus size={24} /></button>}
      <nav className="el-tabs" aria-label="Elephrend navigation">{tabs.map(t => <button key={t.id} aria-label={t.label} aria-current={!person && tab === t.id ? 'page' : undefined} className={t.id === 'record' ? 'el-record-tab' : ''} onClick={() => goTab(t.id)}><span><t.icon size={20} /></span>{t.id !== 'record' && <small>{t.label}</small>}</button>)}</nav>
    </div>
    {sheet && <Editor key={`${sheet.kind}-${sheet.id ?? sheet.contactId ?? 'new'}`} sheet={sheet} data={data} onClose={closeSheet} onSave={saveSheet} />}
  </div>;
}

function Avatar({ contact, large = false }: { contact: Contact; large?: boolean }) {
  return <span className={`el-avatar ${large ? 'el-avatar-large' : ''}`} aria-hidden="true">{contact.name.split(' ').slice(0, 2).map(n => n[0]).join('')}</span>;
}
function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return <section className="el-section"><div className="el-section-heading"><h3>{title}</h3>{action}</div>{children}</section>;
}
function SearchField({ value, onChange, placeholder }: { value: string; onChange: (text: string) => void; placeholder: string }) {
  return <label className="el-search"><Search size={15} /><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />{value && <button type="button" aria-label="Clear search" onClick={() => onChange('')}><X size={14} /></button>}</label>;
}
function Empty({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <div className="el-empty">{icon}<strong>{title}</strong><p>{text}</p></div>;
}

function Editor({ sheet, data, onClose, onSave }: { sheet: Sheet; data: DemoData; onClose: () => void; onSave: (fields: FormData) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const contact = sheet.kind === 'contact' ? data.contacts.find(c => c.id === sheet.id) : undefined;
  const date = sheet.kind === 'date' ? data.dates.find(d => d.id === sheet.id) : undefined;
  const idea = sheet.kind === 'idea' ? data.ideas.find(i => i.id === sheet.id) : undefined;
  useEffect(() => { ref.current?.querySelector<HTMLElement>('input,select')?.focus(); }, []);
  const title = `${sheet.id ? 'Edit' : 'Add'} ${sheet.kind === 'contact' ? 'contact' : sheet.kind === 'date' ? 'important date' : 'gift idea'}`;
  return <div className="el-editor" ref={ref} role="dialog" aria-modal="true" aria-labelledby="el-editor-title" onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const elements = Array.from(ref.current?.querySelectorAll<HTMLElement>('button,input,select,textarea') ?? []);
    const first = elements[0], last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }}>
    <header><h3 id="el-editor-title">{title}</h3><button className="el-icon" onClick={onClose} aria-label="Close form"><X size={19} /></button></header>
    <form className="el-form" onSubmit={event => {
      event.preventDefault();
      const form = event.currentTarget;
      const titleField = form.elements.namedItem(sheet.kind === 'contact' ? 'name' : 'title') as HTMLInputElement;
      if (!titleField.value.trim()) { titleField.setCustomValidity('Please enter a name or title.'); titleField.reportValidity(); return; }
      onSave(new FormData(form));
    }} onInput={event => { if (event.target instanceof HTMLInputElement) event.target.setCustomValidity(''); }}>
      {sheet.kind === 'contact' ? <>
        <label>Name<input name="name" defaultValue={contact?.name} required maxLength={80} placeholder="Full name" /></label>
        <label>Relationship<select aria-label="Relationship" name="relationship" defaultValue={contact?.relationship ?? 'Friend'}>{['Friend', 'Family', 'Coworker', 'Other'].map(r => <option key={r}>{r}</option>)}</select></label>
        <label>Phone<input name="phone" type="tel" defaultValue={contact?.phone} placeholder="Phone number" maxLength={40} /></label>
        <label>Email<input name="email" type="email" defaultValue={contact?.email} placeholder="name@example.com" maxLength={150} /></label>
        <label>Interests & hobbies<textarea name="interests" defaultValue={contact?.interests} rows={4} maxLength={2000} placeholder="Their favorite things, hobbies, and little details…" /></label>
      </> : <>
        <label>Contact<select aria-label="Contact" name="contactId" defaultValue={date?.contactId ?? idea?.contactId ?? sheet.contactId ?? data.contacts[0].id} required>{data.contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>{sheet.kind === 'date' ? 'Occasion' : 'Gift idea'}<input name="title" defaultValue={date?.title ?? idea?.title} placeholder={sheet.kind === 'date' ? 'Birthday, anniversary, or something special' : 'Something they would love'} required maxLength={160} /></label>
        {sheet.kind === 'date' ? <>
          <label>Date<input type="date" name="date" defaultValue={date?.date ?? data.today} min="1900-01-01" max="2100-12-31" required /></label>
          <label className="el-checkbox"><input type="checkbox" name="yearly" defaultChecked={date?.yearly ?? true} />Repeat every year</label>
        </> : <>
          <label>Price range<select aria-label="Price range" name="price" defaultValue={idea?.price ?? '$25–$50'}>{['Under $25', '$25–$50', '$50–$100', '$100+', 'No cost'].map(p => <option key={p}>{p}</option>)}</select></label>
          <label>Category<select aria-label="Category" name="category" defaultValue={idea?.category ?? 'Item'}>{['Item', 'Experience', 'Subscription', 'Other'].map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Status<select aria-label="Status" name="status" defaultValue={idea?.status ?? 'Saved'}>{['Saved', 'Purchased', 'Given'].map(s => <option key={s}>{s}</option>)}</select></label>
        </>}
      </>}
      <button type="submit" className="el-button"><Check size={15} />{sheet.id ? 'Save changes' : 'Save'}</button><button type="button" className="el-cancel" onClick={onClose}>Cancel</button>
    </form>
  </div>;
}
