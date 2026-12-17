'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Code2, Download, ExternalLink, FileText, FolderOpen, Github, Grid2X2, Heart, HelpCircle, Linkedin, Mail, Maximize2, Minus, Monitor, MousePointer2, Search, Smartphone, Sparkles, UserRound, Wifi, X } from 'lucide-react';
import { projectsData } from '@/app/(informative)/projects/data/projectData';
import type { Project } from '@/app/(informative)/projects/types/project';
import { formatProjectTimeframe } from '@/app/(informative)/projects/utils/projectDates';
import { siteContactLinks } from '@/components/siteConfig';
import Demo, { demoApps, type DemoId } from './Demos';
import './desktop.css';

type AppId = 'welcome' | 'about' | 'projects' | 'resume' | 'apps' | 'contact' | DemoId;
type WindowState = { id: AppId; minimized: boolean; x: number; y: number; maximized: boolean };
const shortcuts = [
  { id: 'about', name: 'About me', icon: UserRound, color: 'sage', caption: 'The person behind the pixels' },
  { id: 'projects', name: 'Projects', icon: FolderOpen, color: 'orange', caption: 'Things I’ve been building' },
  { id: 'resume', name: 'Resume', icon: FileText, color: 'cream', caption: 'Experience, on paper' },
  { id: 'apps', name: 'Mobile apps', icon: Smartphone, color: 'lilac', caption: 'Small apps. Real problems.' },
  { id: 'contact', name: 'Contact', icon: Mail, color: 'blue', caption: 'Let’s start a conversation' },
] as const;
const titleFor = (id: AppId) => id === 'welcome' ? 'Welcome to my corner of the internet' : shortcuts.find(s => s.id === id)?.name ?? demoApps.find(a => a.id === id)?.name ?? id;

export default function Desktop() {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [clock, setClock] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [launcher, setLauncher] = useState(false);
  const windowRefs = useRef<Partial<Record<AppId, HTMLElement | null>>>({});
  const openerRefs = useRef<Partial<Record<AppId, HTMLElement | null>>>({});
  const drag = useRef<{ id: AppId; x: number; y: number; startX: number; startY: number } | null>(null);
  const focusWindow = (id: AppId) => requestAnimationFrame(() => windowRefs.current[id]?.focus({ preventScroll: true }));
  const open = (id: AppId) => {
    openerRefs.current[id] = document.activeElement as HTMLElement;
    setLauncher(false);
    setWindows(prev => { const existing = prev.find(w => w.id === id); return [...prev.filter(w => w.id !== id), existing ? { ...existing, minimized: false } : { id, minimized: false, x: Math.min(prev.length * 24, 96), y: Math.min(prev.length * 18, 72), maximized: false }]; });
    setAnnouncement(`${titleFor(id)} opened`);
    focusWindow(id);
  };
  const front = (id: AppId) => setWindows(prev => { const found = prev.find(w => w.id === id); return found && prev.at(-1)?.id !== id ? [...prev.filter(w => w.id !== id), found] : prev; });
  const dismiss = (id: AppId, minimize = false) => {
    setWindows(prev => minimize ? prev.map(w => w.id === id ? { ...w, minimized: true } : w) : prev.filter(w => w.id !== id));
    setAnnouncement(`${titleFor(id)} ${minimize ? 'minimized; reopen from the dock' : 'closed'}`);
    requestAnimationFrame(() => { const next = [...windows].reverse().find(w => w.id !== id && !w.minimized); if (next) focusWindow(next.id); else if (openerRefs.current[id]?.isConnected) openerRefs.current[id]?.focus(); else document.getElementById('desktop-home')?.focus(); });
  };
  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem('porter-os-welcomed') === 'true'; localStorage.setItem('porter-os-welcomed', 'true'); } catch { /* Welcome remains available without storage. */ }
    if (!seen) setWindows([{ id: 'welcome', minimized: false, x: 0, y: 0, maximized: false }]);
    const tick = () => setClock(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
    tick(); const timer = setInterval(tick, 30000); return () => clearInterval(timer);
  }, []);
  const startDrag = (event: PointerEvent<HTMLElement>, w: WindowState) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || w.maximized || window.innerWidth <= 760 || (event.target as HTMLElement).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: w.id, x: w.x, y: w.y, startX: event.clientX, startY: event.clientY };
  };
  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d) return;
    const rect = windowRefs.current[d.id]?.getBoundingClientRect(); if (!rect) return;
    const baseLeft = (window.innerWidth - rect.width) / 2;
    const baseTop = Math.max(70, Math.min(126, window.innerHeight * .13));
    const x = Math.max(12 - baseLeft, Math.min(window.innerWidth - rect.width - 12 - baseLeft, d.x + event.clientX - d.startX));
    const y = Math.max(54 - baseTop, Math.min(window.innerHeight - 158 - baseTop, d.y + event.clientY - d.startY));
    setWindows(prev => prev.map(w => w.id === d.id ? { ...w, x, y } : w));
  };
  const active = [...windows].reverse().find(w => !w.minimized)?.id;
  return <main className="porter-desktop"><div className="sr-only" role="status">{announcement}</div><header className="desktop-menubar"><button className="os-brand" onClick={() => open('welcome')} aria-label="Open welcome"><span className="brand-mark">p<span>i</span></span><strong>Porter OS</strong><span className="version-tag">v.01</span></button><nav aria-label="Desktop menu"><button id="desktop-home" onClick={() => { setWindows(prev => prev.map(w => ({ ...w, minimized: true }))); setLauncher(false); }}>Desktop</button><button onClick={() => open('projects')}>Work</button><button onClick={() => open('contact')}>Say hello <ArrowRight size={12}/></button></nav><div className="system-tray"><span className="preview-label"><span className="status-dot"/> Portfolio preview</span><Wifi size={15}/><time suppressHydrationWarning>{clock}</time></div></header>
      <div className="desktop-wallpaper" aria-hidden="true"><div className="wallpaper-orbit orbit-one"/><div className="wallpaper-orbit orbit-two"/><div className="wallpaper-orbit orbit-three"/><div className="wallpaper-wordmark">porter<span>iverson</span><span className="wordmark-star">✳</span></div><span className="wallpaper-caption">A work in progress. Always.</span></div>
      <div className="desktop-intro"><span className="eyebrow">PERSONAL SPACE / PUBLIC EXPLORATION</span><h1>A few things<br/>I’ve put my <em>heart</em> into.</h1><p>Welcome to my desktop. Make yourself at home.</p><button onClick={() => open('welcome')}>Start here <ArrowRight size={15}/></button></div>
      <nav className="desktop-shortcuts" aria-label="Portfolio shortcuts">{shortcuts.map(({ id, name, icon: Icon, color, caption }) => <button key={id} onClick={() => open(id)} title={caption}><span className={`app-icon ${color}`}><Icon strokeWidth={1.5}/>{id === 'projects' && <span className="folder-sheet"/>}</span><span>{name}</span><span className="shortcut-arrow"><ArrowRight size={11}/></span></button>)}</nav>
      <aside className="desktop-note"><span className="note-tape"/><Sparkles size={20}/><p>Good software starts<br/>with a real problem.</p><span>That’s what I like to build.</span><button onClick={() => open('apps')}>Try a little something <ArrowRight size={14}/></button></aside>
      <div className="desktop-location"><span className="status-dot"/> Built with curiosity.<span>BYU · Information Systems</span></div>
      {windows.map((w, index) => <section key={w.id} hidden={w.minimized} ref={node => { windowRefs.current[w.id] = node; }} tabIndex={-1} role="region" aria-label={`${titleFor(w.id)} window`} className={`desktop-window ${w.id === 'welcome' ? 'welcome-window' : ''} ${w.maximized ? 'is-maximized' : ''} ${active === w.id ? 'is-active' : ''}`} style={{ '--window-x': `${w.x}px`, '--window-y': `${w.y}px`, zIndex: 100 + index } as CSSProperties} onPointerDownCapture={() => front(w.id)} onFocusCapture={() => front(w.id)} onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); dismiss(w.id); } }}>
        <header className="window-titlebar" onPointerDown={e => startDrag(e, w)} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}><div className="window-controls"><button className="control-close" aria-label={`Close ${titleFor(w.id)}`} onClick={() => dismiss(w.id)}><X size={12}/></button><button className="control-minimize" aria-label={`Minimize ${titleFor(w.id)}`} onClick={() => dismiss(w.id, true)}><Minus size={12}/></button><button className="control-maximize" aria-label={`${w.maximized ? 'Restore' : 'Maximize'} ${titleFor(w.id)}`} onClick={() => setWindows(prev => prev.map(item => item.id === w.id ? { ...item, maximized: !item.maximized, x: 0, y: 0 } : item))}><Maximize2 size={10}/></button></div><span className="window-title">{titleFor(w.id)}</span><button className="window-home" onClick={() => { setWindows(prev => prev.map(item => ({ ...item, minimized: true }))); document.getElementById('desktop-home')?.focus(); }} aria-label="Show desktop"><Grid2X2 size={15}/></button></header>
        <div className="window-content">{w.id === 'welcome' ? <Welcome open={open}/> : w.id === 'about' ? <About open={open}/> : w.id === 'projects' ? <Projects/> : w.id === 'resume' ? <Resume/> : w.id === 'contact' ? <Contact/> : w.id === 'apps' ? <AppLibrary open={open}/> : <><button className="back-to-apps" onClick={() => open('apps')}><ArrowLeft size={15}/> All apps</button><Demo id={w.id}/></>}</div>
        <footer className="window-statusbar"><span><span className="status-dot"/>{w.id === 'welcome' ? 'A little about me. A lot to explore.' : 'Porter Iverson / ' + titleFor(w.id)}</span><span>{w.id === 'projects' ? `${projectsData.length} projects` : 'Made with intention'}</span></footer>
      </section>)}
      <footer className="desktop-bottom"><Link href="/" className="classic-link"><ArrowLeft size={13}/> Classic portfolio</Link><div className="dock" role="navigation" aria-label="Application dock"><button className={`dock-launcher ${launcher ? 'dock-active' : ''}`} onClick={() => setLauncher(v => !v)} aria-label="Toggle app launcher" aria-expanded={launcher}><Grid2X2 size={25}/></button><span className="dock-divider"/>{shortcuts.map(({ id, name, icon: Icon, color }) => <button key={id} onClick={() => open(id)} className={active === id ? 'dock-active' : ''} aria-label={`Open ${name}`} title={name}><span className={`dock-icon ${color}`}><Icon size={23} strokeWidth={1.6}/></span><span className="dock-tooltip">{name}</span>{windows.some(w => w.id === id) && <span className="dock-dot"/>}</button>)}{windows.filter(w => demoApps.some(a => a.id === w.id)).map(w => <button key={w.id} className={active === w.id ? 'dock-active' : ''} onClick={() => open(w.id)} aria-label={`Open ${titleFor(w.id)}`} title={titleFor(w.id)}><Smartphone size={23}/><span className="dock-tooltip">{titleFor(w.id)}</span><span className="dock-dot"/></button>)}<span className="dock-divider"/><button onClick={() => open('welcome')} aria-label="Open welcome" title="Welcome"><HelpCircle size={25}/><span className="dock-tooltip">Welcome</span>{windows.some(w => w.id === 'welcome') && <span className="dock-dot"/>}</button></div><span className="desktop-hint"><MousePointer2 size={13}/> Click anything. Explore a little.</span></footer>
      {launcher && <nav className="launcher-menu" aria-label="App launcher"><div><span className="eyebrow">YOUR NEXT STOP</span><button onClick={() => setLauncher(false)} aria-label="Close launcher"><X size={17}/></button></div>{shortcuts.map(s => <button key={s.id} onClick={() => open(s.id)}><s.icon size={19}/><span>{s.name}<small>{s.caption}</small></span><ChevronRight size={15}/></button>)}{windows.filter(w => demoApps.some(a => a.id === w.id)).map(w => <button key={w.id} onClick={() => open(w.id)}><Smartphone size={19}/>{titleFor(w.id)}</button>)}</nav>}
    </main>;
}

function Welcome({ open }: { open: (id: AppId) => void }) {
  return <div className="welcome-body"><div className="welcome-copy"><span className="eyebrow"><span className="status-dot"/> NICE TO MEET YOU</span><h2>I’m Porter.<br/>I like to <span>build things.</span></h2><p>I’m a student at BYU getting a master’s degree in Information Systems Management. I’m fascinated by the potential of technology to solve problems and improve lives.</p><div className="welcome-actions"><button className="primary-button" onClick={() => open('projects')}>Explore my work <ArrowRight size={17}/></button><button className="text-button" onClick={() => open('about')}>A little about me <ArrowRight size={15}/></button></div><div className="welcome-footnote"><MousePointer2 size={14}/><span>One click opens an app. Drag a title bar to make it yours.</span></div></div><div className="welcome-portrait"><div className="portrait-arch"><Image src="/Iverson,Porter.png" alt="Porter Iverson" width={420} height={480} priority/></div><span className="portrait-spark">✳</span><span className="portrait-label">The human behind the work.</span><span className="portrait-sticker"><Code2 size={16}/> Builder at heart</span></div><div className="welcome-bottom"><span>01 / WELCOME</span><span>Your curiosity is the only system requirement. <Heart size={12}/></span></div></div>;
}

function About({ open }: { open: (id: AppId) => void }) {
  const moments = [ { title: 'Fremont High School', date: '2018–2020', image: '/graduation.png', text: 'I love to be involved in my community. I was the Student Body President and captain of the soccer team. Planning our biggest events and competing for Fremont filled me with school pride.' }, { title: 'Texas McAllen Mission', date: '2021–2023', image: '/missionary.png', text: 'There is joy in serving others! For two years I lived in the Rio Grande Valley of Southern Texas. I learned Spanish and how to connect with people from diverse backgrounds.' }, { title: 'BYU Soccer', date: '2023–Present', image: '/soccer.png', text: 'Competing at the highest level and winning back-to-back National Championships requires teamwork and unity. Brotherhood is the best word to describe my experience playing soccer at BYU.' }, { title: 'Information Systems at BYU', date: '2023–Present', image: '/Iverson,Porter.png', text: 'I study daily to sharpen my skills in web development, business analytics, software engineering, and product management. My expected graduation date is April 2027.' } ];
  return <div className="content-page"><span className="eyebrow">BEYOND THE CODE</span><h2>A few defining moments.</h2><p className="page-lede">The people, places, and experiences that have shaped my journey.</p><div className="moments">{moments.map(m => <article key={m.title}><Image src={m.image} alt={m.title} width={170} height={140}/><div><span className="eyebrow">{m.date}</span><h3>{m.title}</h3><p>{m.text}</p></div></article>)}</div><button className="primary-button" onClick={() => open('contact')}>Let’s connect <ArrowRight size={16}/></button></div>;
}

function Projects() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<Project | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const filtered = projectsData.filter(p => (filter === 'All' || p.type === filter) && `${p.title} ${p.technologies.join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  if (selected) return <div className="content-page project-detail"><button className="text-button back-link" onClick={() => setSelected(null)}><ArrowLeft size={15}/> All projects</button><span className="eyebrow">{selected.type} / {formatProjectTimeframe(selected)}</span><h2>{selected.title}</h2><div className="project-screenshot"><Image src={selected.images[imageIndex]} alt={`${selected.title} screenshot ${imageIndex + 1}`} width={1000} height={560} unoptimized/><div className="screenshot-nav">{selected.images.map((_, i) => <button key={i} aria-label={`Show screenshot ${i + 1}`} aria-pressed={imageIndex === i} onClick={() => setImageIndex(i)}>{i + 1}</button>)}</div></div><p>{selected.description}</p>{selected.contributions && <><h3>{selected.type === 'Personal' ? 'What I built' : 'My contributions'}</h3><p>{selected.contributions}</p></>}<div className="tech-tags">{selected.technologies.map(t => <span key={t}>{t}</span>)}</div><div className="project-links">{selected.demoLink && selected.demoLink !== '#' && <a className="primary-button" href={selected.demoLink} target="_blank" rel="noopener noreferrer">Open live site <ExternalLink size={15}/></a>}{selected.video && <a className="secondary-button" href={selected.video} target="_blank" rel="noopener noreferrer">Recorded demo <ExternalLink size={15}/></a>}{selected.repoLink && selected.repoLink !== '#' && <a className="secondary-button" href={selected.repoLink} target="_blank" rel="noopener noreferrer"><Github size={16}/> View source</a>}</div></div>;
  return <div className="content-page"><div className="page-heading"><div><span className="eyebrow">THE WORKBENCH</span><h2>Ideas, made real.</h2></div><span className="count-badge">{projectsData.length} projects</span></div><p className="page-lede">Products, client work, and experiments built to solve real problems.</p><div className="project-toolbar"><div className="filter-tabs" aria-label="Filter projects">{['All', 'Personal', 'Professional', 'Group'].map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div><label className="project-search"><Search size={15}/><input aria-label="Search projects" placeholder="Find a project…" value={query} onChange={e => setQuery(e.target.value)}/></label></div><div className="project-grid">{filtered.map(p => <button key={p.id} className="project-tile" onClick={() => { setSelected(p); setImageIndex(0); }}><div className="project-thumbnail"><Image src={p.images[0]} alt="" width={440} height={240} unoptimized/>{p.status && <span>{p.status}</span>}</div><div className="project-tile-copy"><span className="eyebrow">{p.type}</span><h3>{p.title}<ArrowRight size={17}/></h3><p>{p.technologies.slice(0, 3).join(' / ')}</p></div></button>)}</div>{!filtered.length && <div className="empty-state"><Search size={30}/><h3>No projects found.</h3><p>Try another name or technology.</p><button className="secondary-button" onClick={() => { setQuery(''); setFilter('All'); }}>Clear filters</button></div>}</div>;
}

function Resume() {
  return <div className="content-page resume-content"><span className="eyebrow">EXPERIENCE, ON PAPER</span><h2>Porter Iverson</h2><p className="page-lede">Business Analyst · Web Developer · Innovator</p><div className="project-links"><a href={siteContactLinks.resume} target="_blank" rel="noopener noreferrer" className="primary-button">Open PDF <ExternalLink size={16}/></a><a href={siteContactLinks.resume} download className="secondary-button"><Download size={16}/> Download resume</a></div><p className="pdf-note">Existing portfolio résumé · PDF · 2025</p><object data={siteContactLinks.resume} type="application/pdf" aria-label="Porter Iverson’s résumé PDF"><div className="pdf-fallback"><FileText size={44}/><h3>Your résumé is ready.</h3><p>Use “Open PDF” above to read it in your browser.</p></div></object></div>;
}
function AppLibrary({ open }: { open: (id: AppId) => void }) {
  return <div className="content-page"><span className="eyebrow">SMALL APPS. REAL PROBLEMS.</span><h2>A pocket-sized playground.</h2><p className="page-lede">Get a feel for what I’m building. Each preview has a little something you can try.</p><div className="app-library">{demoApps.map(a => <button key={a.id} onClick={() => open(a.id)}><span className={`app-icon ${a.color}`}><a.icon size={30} strokeWidth={1.5}/></span><div><h3>{a.name}</h3><p>{a.summary}</p><span>Try the preview <ArrowRight size={14}/></span></div><ChevronRight size={20}/></button>)}</div><div className="library-note"><Monitor size={18}/><p>Made for iPhone. Reimagined for this desktop.<br/><span>These small demos use fictional content and local, in-memory state.</span></p></div></div>;
}
function Contact() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  return <div className="content-page contact-page"><div className="contact-stamp"><Mail size={44} strokeWidth={1.3}/><span>✳</span></div><span className="eyebrow">GOOD THINGS START WITH A HELLO</span><h2>Let’s make<br/>a connection.</h2><p className="page-lede">Have a project in mind, a question about my work, or a shared love of soccer? I’d love to hear from you.</p><a className="primary-button" href={siteContactLinks.email}>Email Porter <ArrowRight size={17}/></a><button className="text-button" onClick={async () => { try { await navigator.clipboard.writeText(siteContactLinks.email.replace('mailto:', '')); setCopied(true); setCopyError(false); } catch { setCopyError(true); } }}>{copied ? <><Check size={15}/> Email copied</> : 'Copy email address'}</button><p role="status">{copyError ? siteContactLinks.email.replace('mailto:', '') : copied ? 'Ready to paste into your email app.' : ''}</p><div className="contact-socials"><a href={siteContactLinks.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={19}/><span>LinkedIn<small>Let’s connect professionally</small></span><ExternalLink size={14}/></a><a href={siteContactLinks.github} target="_blank" rel="noopener noreferrer"><Github size={19}/><span>GitHub<small>A closer look at the code</small></span><ExternalLink size={14}/></a></div></div>;
}
