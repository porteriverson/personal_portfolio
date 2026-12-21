'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import emailjs from '@emailjs/browser';
import { ArrowLeft, ArrowRight, Bot, ExternalLink, FileText, FolderOpen, Github, Globe, Grid2X2, Home, Linkedin, List, Mail, Maximize2, Minus, Search, Smartphone, UserRound, Wifi, X } from 'lucide-react';
import { projectsData } from '@/app/(informative)/projects/data/projectData';
import type { Project } from '@/app/(informative)/projects/types/project';
import { formatProjectTimeframe } from '@/app/(informative)/projects/utils/projectDates';
import { siteContactLinks } from '@/components/siteConfig';
import ResumeWindow from './ResumeWindow';
import Phone from './Phone';
import AgentConnect from './AgentConnect';
import './desktop.css';

type AppId = 'welcome' | 'about' | 'projects' | 'resume' | 'apps' | 'contact' | 'agent';
type WindowState = { id: AppId; minimized: boolean; x: number; y: number; maximized: boolean; width?: number; height?: number };
const resizeCorners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
type ResizeCorner = (typeof resizeCorners)[number];
type ResizeDrag = { id: AppId; corner: ResizeCorner; startX: number; startY: number; x: number; y: number; width: number; height: number };
const shortcuts = [
  { id: 'welcome', name: 'Home', icon: Home, color: 'cream' },
  { id: 'about', name: 'About me', icon: UserRound, color: 'sage' },
  { id: 'projects', name: 'Projects', icon: FolderOpen, color: 'orange' },
  { id: 'resume', name: 'Resume', icon: FileText, color: 'cream' },
  { id: 'apps', name: 'Mobile apps', icon: Smartphone, color: 'lilac' },
  { id: 'contact', name: 'Contact', icon: Mail, color: 'blue' },
  { id: 'agent', name: 'Connect your agent', icon: Bot, color: 'yellow' },
] as const;
const titleFor = (id: AppId) => id === 'about' ? 'My Journey' : id === 'contact' ? 'New message' : shortcuts.find(s => s.id === id)!.name;
const menuLabelFor = (id: AppId) => id === 'about' ? 'About' : id === 'projects' ? 'Files' : id === 'apps' ? 'Apps' : id === 'agent' ? 'Agents' : shortcuts.find(s => s.id === id)!.name;

export default function Desktop() {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [clock, setClock] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [openMenu, setOpenMenu] = useState<'porter' | 'files' | null>(null);
  const focusTarget = useRef<AppId | null>(null);
  const windowRefs = useRef<Partial<Record<AppId, HTMLElement | null>>>({});
  const drag = useRef<{ id: AppId; x: number; y: number; startX: number; startY: number } | null>(null);
  const resizeDrag = useRef<ResizeDrag | null>(null);
  const active = [...windows].reverse().find(w => !w.minimized)?.id;

  useEffect(() => {
    const target = focusTarget.current;
    if (!target) return;
    windowRefs.current[target]?.focus({ preventScroll: true });
    focusTarget.current = null;
  }, [windows]);

  const open = (id: AppId) => {
    setWindows(prev => {
      const existing = prev.find(w => w.id === id);
      return [...prev.filter(w => w.id !== id), existing
        ? { ...existing, minimized: false }
        : { id, minimized: false, x: Math.min(prev.length * 20, 60), y: Math.min(prev.length * 14, 42), maximized: false }];
    });
    setAnnouncement(`${titleFor(id)} opened`);
    focusTarget.current = id;
  };
  const front = (id: AppId) => setWindows(prev => {
    const found = prev.find(w => w.id === id);
    return found && prev.at(-1)?.id !== id ? [...prev.filter(w => w.id !== id), found] : prev;
  });
  const showDesktop = () => {
    setWindows(prev => prev.map(w => ({ ...w, minimized: true })));
    requestAnimationFrame(() => document.getElementById('desktop-home')?.focus());
  };
  const dismiss = (id: AppId, minimize = false) => {
    setWindows(prev => minimize ? prev.map(w => w.id === id ? { ...w, minimized: true } : w) : prev.filter(w => w.id !== id));
    setAnnouncement(`${titleFor(id)} ${minimize ? 'minimized; reopen from its desktop icon' : 'closed'}`);
    const next = [...windows].reverse().find(w => w.id !== id && !w.minimized);
    if (next) focusTarget.current = next.id;
    else requestAnimationFrame(() => document.getElementById(`shortcut-${id}`)?.focus());
  };
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem('porter-os-welcomed-v2') === 'true';
    } catch { /* Welcome remains available from its desktop icon. */ }
    let welcomeFrame: number | undefined;
    if (!seen) {
      welcomeFrame = requestAnimationFrame(() => {
        focusTarget.current = 'welcome';
        setWindows([{ id: 'welcome', minimized: false, x: 0, y: 0, maximized: false }]);
        try { localStorage.setItem('porter-os-welcomed-v2', 'true'); } catch { /* Welcome can appear again next visit. */ }
      });
    }
    const tick = () => setClock(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
    tick();
    const timer = setInterval(tick, 30000);
    return () => {
      clearInterval(timer);
      if (welcomeFrame !== undefined) cancelAnimationFrame(welcomeFrame);
    };
  }, []);

  const startDrag = (event: PointerEvent<HTMLElement>, w: WindowState) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || w.maximized || window.innerWidth <= 760 || (event.target as HTMLElement).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: w.id, x: w.x, y: w.y, startX: event.clientX, startY: event.clientY };
  };
  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const rect = windowRefs.current[d.id]?.getBoundingClientRect();
    if (!rect) return;
    const baseLeft = (window.innerWidth - rect.width) / 2;
    const baseTop = 76;
    const x = Math.max(12 - baseLeft, Math.min(window.innerWidth - rect.width - 12 - baseLeft, d.x + event.clientX - d.startX));
    const y = Math.max(54 - baseTop, Math.min(window.innerHeight - 64 - baseTop, d.y + event.clientY - d.startY));
    setWindows(prev => prev.map(w => w.id === d.id ? { ...w, x, y } : w));
  };
  const startResize = (event: PointerEvent<HTMLButtonElement>, w: WindowState, corner: ResizeCorner) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || w.maximized || window.innerWidth <= 760 || w.id === 'apps') return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = windowRefs.current[w.id]?.getBoundingClientRect();
    if (!rect) return;
    resizeDrag.current = { id: w.id, corner, startX: event.clientX, startY: event.clientY, x: w.x, y: w.y, width: rect.width, height: rect.height };
  };
  const moveResize = (event: PointerEvent<HTMLButtonElement>) => {
    const d = resizeDrag.current;
    if (!d) return;
    event.preventDefault();
    const deltaX = event.clientX - d.startX;
    const deltaY = event.clientY - d.startY;
    const fromLeft = d.corner.endsWith('left');
    const fromTop = d.corner.startsWith('top');
    const maxWidth = window.innerWidth <= 1100 ? window.innerWidth - 200 : window.innerWidth - 270;
    const width = Math.max(Math.min(480, maxWidth), Math.min(maxWidth, d.width + (fromLeft ? -deltaX : deltaX)));
    const height = Math.max(360, Math.min(window.innerHeight - 120, d.height + (fromTop ? -deltaY : deltaY)));
    const widthChange = width - d.width;
    const heightChange = height - d.height;
    setWindows(prev => prev.map(w => w.id === d.id ? {
      ...w,
      width,
      height,
      x: d.x + (fromLeft ? -widthChange / 2 : widthChange / 2),
      y: d.y + (fromTop ? -heightChange : 0),
    } : w));
  };

  return (
    <main className="porter-desktop">
      <h1 className="sr-only">Porter Iverson’s desktop portfolio</h1>
      <div className="sr-only" role="status">{announcement}</div>
      <div className="desktop-wallpaper" aria-hidden="true" />
      <header className="desktop-menubar">
        <div className="menubar-dropdown" onMouseEnter={() => setOpenMenu('porter')} onMouseLeave={() => setOpenMenu(null)}>
          <button className="menubar-brand" aria-haspopup="menu" aria-expanded={openMenu === 'porter'} onClick={() => setOpenMenu(openMenu === 'porter' ? null : 'porter')}>
            <Image className="desktop-logo" src="/favicon.ico" alt="" width={28} height={28} />
            <strong>Porter Iverson</strong>
          </button>
          {openMenu === 'porter' && <div className="menubar-dropdown-panel" role="menu" aria-label="Porter Iverson">
            <button role="menuitem" onClick={() => { open('welcome'); setOpenMenu(null); }}>Home</button>
            <Link role="menuitem" href="/" onClick={() => setOpenMenu(null)}>Classic site</Link>
          </div>}
        </div>
        <nav className="window-switcher" aria-label="Portfolio apps">
          <div className="menubar-dropdown" onMouseEnter={() => setOpenMenu('files')} onMouseLeave={() => setOpenMenu(null)}>
            <button className="menubar-menu-trigger" aria-haspopup="menu" aria-expanded={openMenu === 'files'} onClick={() => setOpenMenu(openMenu === 'files' ? null : 'files')}>Files</button>
            {openMenu === 'files' && <div className="menubar-dropdown-panel" role="menu" aria-label="Files">
              {(['resume', 'apps'] as const).map(id => {
                const w = windows.find(item => item.id === id);
                const label = menuLabelFor(id);
                return <button key={id} role="menuitem" aria-label={`Open ${label}${w?.minimized ? ', minimized' : ''}`} onClick={() => { open(id); setOpenMenu(null); }}>{label}</button>;
              })}
            </div>}
          </div>
          {(['about', 'contact', 'agent'] as const).map(id => {
            const app = shortcuts.find(item => item.id === id)!;
            const w = windows.find(item => item.id === id);
            return <button key={id} onClick={() => open(id)} aria-label={`Open ${menuLabelFor(id)}${w?.minimized ? ', minimized' : ''}`} title={menuLabelFor(id)} aria-pressed={active === id}>
              <span>{menuLabelFor(id)}</span>
              {w && <span className={`minimized-indicator ${w.minimized ? 'is-minimized' : ''}`} />}
            </button>;
          })}
        </nav>
        <div className="system-tray"><Wifi size={14} /><time suppressHydrationWarning>{clock}</time></div>
      </header>
      <nav className="desktop-shortcuts" aria-label="Portfolio shortcuts">
        {shortcuts.map(({ id, name, icon: Icon, color }) => <button id={`shortcut-${id}`} key={id} onClick={() => open(id)} aria-label={`Open ${name}`}>
          <span className={`app-icon ${color}`}><Icon strokeWidth={1.5} /></span>
          <span>{name}</span>
          {windows.some(w => w.id === id) && <span className="shortcut-open" aria-hidden="true" />}
        </button>)}
        <Link href="/" className="desktop-shortcut" aria-label="Open classic portfolio">
          <span className="app-icon charcoal"><Globe strokeWidth={1.5} /></span><span>Classic site</span>
        </Link>
      </nav>
      {windows.map((w, index) => <section
        key={w.id} hidden={w.minimized}
        ref={node => { windowRefs.current[w.id] = node; }}
        tabIndex={-1} role="region" aria-label={`${titleFor(w.id)} window`}
        className={`desktop-window ${w.id === 'welcome' ? 'welcome-window' : ''} ${w.id === 'apps' ? 'phone-window' : ''} ${w.maximized ? 'is-maximized' : ''} ${active === w.id ? 'is-active' : ''}`}
        style={{ '--window-x': `${w.x}px`, '--window-y': `${w.y}px`, '--window-width': w.width ? `${w.width}px` : undefined, '--window-height': w.height ? `${w.height}px` : undefined, zIndex: 100 + index } as CSSProperties}
        onPointerDownCapture={() => front(w.id)} onFocusCapture={() => front(w.id)}
        onKeyDown={event => { if (event.key === 'Escape' && !event.defaultPrevented) { event.stopPropagation(); dismiss(w.id); } }}
      >
        <header className="window-titlebar" onPointerDown={e => startDrag(e, w)} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
          <div className="window-controls">
            <button className="control-close" aria-label={`Close ${titleFor(w.id)}`} onClick={() => dismiss(w.id)}><X size={12} /></button>
            <button className="control-minimize" aria-label={`Minimize ${titleFor(w.id)}`} onClick={() => dismiss(w.id, true)}><Minus size={12} /></button>
            <button className="control-maximize" aria-label={`${w.maximized ? 'Restore' : 'Maximize'} ${titleFor(w.id)}`} onClick={() => setWindows(prev => prev.map(item => item.id === w.id ? { ...item, maximized: !item.maximized, x: 0, y: 0 } : item))}><Maximize2 size={10} /></button>
          </div>
          <span className="window-title">{titleFor(w.id)}</span>
          <button className="window-home" onClick={showDesktop} aria-label="Show desktop" title="Show desktop"><Grid2X2 size={15} /></button>
        </header>
        <div className="window-content">
          {w.id === 'welcome' ? <Welcome open={open} /> : w.id === 'about' ? <About open={open} /> : w.id === 'projects' ? <Projects /> : w.id === 'resume' ? <ResumeWindow onContact={() => open('contact')} /> : w.id === 'contact' ? <Contact /> : w.id === 'agent' ? <AgentConnect onContact={() => open('contact')} /> : <Phone />}
        </div>
        {!w.maximized && w.id !== 'apps' && resizeCorners.map(corner => <button key={corner} className={`resize-handle resize-${corner}`} aria-label={`Resize ${titleFor(w.id)} window from ${corner}`} onPointerDown={event => startResize(event, w, corner)} onPointerMove={moveResize} onPointerUp={() => { resizeDrag.current = null; }} onLostPointerCapture={() => { resizeDrag.current = null; }} />)}
      </section>)}
    </main>
  );
}

function Welcome({ open }: { open: (id: AppId) => void }) {
  return <div className="welcome-body"><div className="welcome-copy"><h2>I’m Porter.</h2><p>I’m a BYU student pursuing a master’s degree in Information Systems Management. I enjoy building technology that solves problems and improves people’s lives.</p><div className="welcome-actions"><button className="primary-button" onClick={() => open('projects')}>View projects <ArrowRight size={17}/></button><button className="text-button" onClick={() => open('about')}>About me <ArrowRight size={15}/></button></div><div className="welcome-links" aria-label="Social links"><a href={siteContactLinks.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16}/> LinkedIn <ExternalLink size={12}/></a><a href={siteContactLinks.github} target="_blank" rel="noopener noreferrer"><Github size={16}/> GitHub <ExternalLink size={12}/></a></div></div><div className="welcome-portrait"><div className="portrait-arch"><Image src="/Iverson,Porter.png" alt="Porter Iverson" width={420} height={480} priority/></div></div></div>;
}

function About({ open }: { open: (id: AppId) => void }) {
  const moments = [ { title: 'Fremont High School', date: '2018–2020', image: '/graduation.png', text: 'I served as Student Body President and captained the soccer team, organizing school events and building community.' }, { title: 'Texas McAllen Mission', date: '2021–2023', image: '/missionary.png', text: 'I spent two years in South Texas, learned Spanish, and built connections with people from different backgrounds.' }, { title: 'BYU Soccer', date: '2023–Present', image: '/soccer.png', text: 'Playing on BYU’s back-to-back national championship teams has taught me the value of trust and teamwork.' }, { title: 'Information Systems at BYU', date: '2023–Present', image: '/Iverson,Porter.png', text: 'I study web development, analytics, software engineering, and product management. I expect to graduate in April 2027.' } ];
  return <div className="content-page"><h2>My Journey</h2><div className="moments">{moments.map(m => <article key={m.title}><Image src={m.image} alt={m.title} width={170} height={140}/><div><span className="eyebrow">{m.date}</span><h3>{m.title}</h3><p>{m.text}</p></div></article>)}</div><button className="primary-button" onClick={() => open('contact')}>Contact me <ArrowRight size={16}/></button></div>;
}

function Projects() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<Project | null>(null);
  const [view, setView] = useState<'icons' | 'list'>('icons');
  const [imageIndex, setImageIndex] = useState(0);
  const filtered = projectsData.filter(p => (filter === 'All' || p.type === filter) && `${p.title} ${p.technologies.join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  if (selected) return <div className="content-page project-detail"><button className="text-button back-link" onClick={() => setSelected(null)}><ArrowLeft size={15}/> All projects</button><span className="eyebrow">{[selected.type, ...(selected.tags ?? [])].join(" / ")} / {formatProjectTimeframe(selected)}</span><h2>{selected.title}</h2><div className="project-screenshot"><Image src={selected.images[imageIndex]} alt={`${selected.title} screenshot ${imageIndex + 1}`} width={1000} height={560} unoptimized/><div className="screenshot-nav">{selected.images.map((_, i) => <button key={i} aria-label={`Show screenshot ${i + 1}`} aria-pressed={imageIndex === i} onClick={() => setImageIndex(i)}>{i + 1}</button>)}</div></div><p>{selected.description}</p>{selected.contributions && <><h3>{selected.type === 'Personal' ? 'What I built' : 'My contributions'}</h3><p>{selected.contributions}</p></>}<div className="tech-tags">{selected.technologies.map(t => <span key={t}>{t}</span>)}</div><div className="project-links">{selected.demoLink && selected.demoLink !== '#' && <a className="primary-button" href={selected.demoLink} target="_blank" rel="noopener noreferrer">Open live site <ExternalLink size={15}/></a>}{selected.video && <a className="secondary-button" href={selected.video} target="_blank" rel="noopener noreferrer">Recorded demo <ExternalLink size={15}/></a>}{selected.repoLink && selected.repoLink !== '#' && <a className="secondary-button" href={selected.repoLink} target="_blank" rel="noopener noreferrer"><Github size={16}/> View source</a>}</div></div>;
  return <div className="content-page project-explorer"><div className="explorer-heading"><h2>Projects</h2><span className="count-badge">{filtered.length} items</span></div><div className="project-toolbar"><div className="filter-tabs" aria-label="Project folders">{['All', 'Personal', 'Professional', 'Group'].map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div><div className="explorer-tools"><label className="project-search"><Search size={15}/><input aria-label="Search projects" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)}/></label><div className="view-switch" aria-label="Project view"><button aria-label="Icon view" title="Icon view" aria-pressed={view === 'icons'} onClick={() => setView('icons')}><Grid2X2 size={16}/></button><button aria-label="List view" title="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={17}/></button></div></div></div><div className={`project-grid ${view === 'list' ? 'list-view' : ''}`}>{filtered.map(p => <button key={p.id} className="project-tile" onClick={() => { setSelected(p); setImageIndex(0); }}><div className="project-thumbnail"><Image src={p.images[0]} alt="" width={440} height={240} unoptimized/>{p.status && <span>{p.status}</span>}</div><div className="project-tile-copy"><span className="eyebrow">{[p.type, ...(p.tags ?? [])].join(" / ")}</span><h3>{p.title}<ArrowRight size={17}/></h3><p>{p.technologies.slice(0, 3).join(' / ')}</p></div></button>)}</div>{!filtered.length && <div className="empty-state"><Search size={30}/><h3>No projects found.</h3><button className="secondary-button" onClick={() => { setQuery(''); setFilter('All'); }}>Clear filters</button></div>}</div>;
}

function Contact() {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
    if (!serviceId || !templateId || !publicKey) { setStatus('error'); return; }
    setStatus('sending');
    try {
      await emailjs.send(serviceId, templateId, { name: senderName, email: senderEmail, subject, message, from_name: senderName, from_email: senderEmail, to_name: 'Porter Iverson' }, { publicKey });
      setStatus('sent');
      setSenderName(''); setSenderEmail(''); setSubject(''); setMessage('');
    } catch { setStatus('error'); }
  };
  return <div className="content-page contact-page"><form className="mail-client" onSubmit={sendMessage}><label><span>To</span><input value="Porter Iverson" readOnly aria-label="To" /></label><label><span>From</span><input value={senderName} onChange={e => setSenderName(e.target.value)} placeholder="Your name" required aria-label="Your name" /></label><label><span>Email</span><input type="email" value={senderEmail} onChange={e => setSenderEmail(e.target.value)} placeholder="Your email" required aria-label="Your email" /></label><label><span>Subject</span><input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" required aria-label="Subject" /></label><label className="mail-message"><span>Message</span><textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Write a message…" rows={6} required aria-label="Message" /></label><footer><p role="status" aria-live="polite">{status === 'sent' ? 'Message sent. Thanks for reaching out.' : status === 'sending' ? 'Sending…' : status === 'error' ? 'Could not send your message. Please try again.' : ' '}</p><button className="primary-button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send'} <ArrowRight size={15}/></button></footer></form></div>;
}
