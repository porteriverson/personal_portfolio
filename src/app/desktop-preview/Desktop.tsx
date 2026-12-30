'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import emailjs from '@emailjs/browser';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, BookOpen, Bot, BriefcaseBusiness, CalendarDays, Code2, ExternalLink, FileText, FolderOpen, Github, Globe, Grid2X2, Home, Layers3, Linkedin, Mail, Maximize2, Minus, Smartphone, UserRound, Users, Wifi, X } from 'lucide-react';
import { projectsData } from '@/content/projects';
import type { Project } from '@/lib/portfolio/types';
import { formatProjectTimeframe } from '@/lib/portfolio/projectDates';
import { siteContactLinks } from '@/components/siteConfig';
import ResumeWindow from './ResumeWindow';
import Phone from './Phone';
import AgentConnect from '@/components/AgentConnect';
import BlogWindow from './BlogWindow';
import type { BlogPost } from '@/lib/portfolio/blogTypes';
import { journey } from '@/content/journey';
import { introduction } from '@/content/profile';
import './desktop.css';

type AppId = 'welcome' | 'about' | 'projects' | 'project-detail' | 'resume' | 'apps' | 'contact' | 'agent' | 'blog';
type WindowState = { id: AppId; minimized: boolean; x: number; y: number; maximized: boolean; width?: number; height?: number };
const resizeCorners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
type ResizeCorner = (typeof resizeCorners)[number];
type ResizeDrag = { id: AppId; corner: ResizeCorner; startX: number; startY: number; x: number; y: number; width: number; height: number };
const shortcuts = [
  { id: 'welcome', name: 'Home', icon: Home, color: 'cream' },
  { id: 'about', name: 'About me', icon: UserRound, color: 'sage' },
  { id: 'projects', name: 'Projects', icon: FolderOpen, color: 'orange' },
  { id: 'blog', name: 'Blog', icon: BookOpen, color: 'sage' },
  { id: 'resume', name: 'Resume', icon: FileText, color: 'cream' },
  { id: 'apps', name: 'Mobile apps', icon: Smartphone, color: 'lilac' },
  { id: 'contact', name: 'Contact', icon: Mail, color: 'blue' },
  { id: 'agent', name: 'MCP', icon: Bot, color: 'yellow' },
] as const;
const titleFor = (id: AppId) => id === 'about' ? 'My Journey' : id === 'contact' ? 'New message' : id === 'project-detail' ? 'Project' : shortcuts.find(s => s.id === id)!.name;
const menuLabelFor = (id: AppId) => id === 'about' ? 'About' : id === 'projects' ? 'Files' : id === 'apps' ? 'Apps' : shortcuts.find(s => s.id === id)!.name;

export default function Desktop({ posts }: { posts: BlogPost[] }) {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [clock, setClock] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [openMenu, setOpenMenu] = useState<'porter' | 'files' | null>(null);
  const [openedProject, setOpenedProject] = useState<Project | null>(null);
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
        : { id, minimized: false, x: Math.min(prev.length * 20, 60), y: Math.min(prev.length * 14, 42), maximized: false, width: id === 'project-detail' ? 760 : undefined, height: id === 'project-detail' ? 660 : undefined }];
    });
    setAnnouncement(`${titleFor(id)} opened`);
    focusTarget.current = id;
  };
  const openProject = (project: Project) => {
    setOpenedProject(project);
    open('project-detail');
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
    if (id === 'project-detail' && !minimize) setOpenedProject(null);
    setWindows(prev => minimize ? prev.map(w => w.id === id ? { ...w, minimized: true } : w) : prev.filter(w => w.id !== id));
    setAnnouncement(`${titleFor(id)} ${minimize ? 'minimized; reopen from its desktop icon' : 'closed'}`);
    const next = [...windows].reverse().find(w => w.id !== id && !w.minimized);
    if (next) focusTarget.current = next.id;
    else requestAnimationFrame(() => document.getElementById(`shortcut-${id === 'project-detail' ? 'projects' : id}`)?.focus());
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
        <div className="menubar-dropdown" onMouseLeave={() => setOpenMenu(null)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenMenu(null); }} onKeyDown={event => { if (event.key === 'Escape') { setOpenMenu(null); (event.currentTarget.querySelector('button') as HTMLButtonElement)?.focus(); } }}>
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
          <div className="menubar-dropdown" onMouseLeave={() => setOpenMenu(null)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenMenu(null); }} onKeyDown={event => { if (event.key === 'Escape') { setOpenMenu(null); (event.currentTarget.querySelector('button') as HTMLButtonElement)?.focus(); } }}>
            <button className="menubar-menu-trigger" aria-haspopup="menu" aria-expanded={openMenu === 'files'} onClick={() => setOpenMenu(openMenu === 'files' ? null : 'files')}>Files</button>
            {openMenu === 'files' && <div className="menubar-dropdown-panel" role="menu" aria-label="Files">
              {(['projects', 'blog', 'resume', 'apps'] as const).map(id => {
                const w = windows.find(item => item.id === id);
                const label = shortcuts.find(shortcut => shortcut.id === id)!.name;
                return <button key={id} role="menuitem" aria-label={`Open ${label}${w?.minimized ? ', minimized' : ''}`} onClick={() => { open(id); setOpenMenu(null); }}>{label}</button>;
              })}
            </div>}
          </div>
          {(['about', 'contact', 'agent'] as const).map(id => {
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
        tabIndex={-1} role="region" aria-label={`${w.id === 'project-detail' ? openedProject?.title ?? 'Project' : titleFor(w.id)} window`}
        className={`desktop-window ${w.id === 'welcome' ? 'welcome-window' : ''} ${w.id === 'apps' ? 'phone-window' : ''} ${w.id === 'project-detail' ? 'project-detail-window' : ''} ${w.maximized ? 'is-maximized' : ''} ${active === w.id ? 'is-active' : ''}`}
        style={{ '--window-x': `${w.x}px`, '--window-y': `${w.y}px`, '--window-width': w.width ? `${w.width}px` : undefined, '--window-height': w.height ? `${w.height}px` : undefined, zIndex: 100 + index } as CSSProperties}
        onPointerDownCapture={() => front(w.id)} onFocusCapture={() => front(w.id)}
        onKeyDown={event => { if (event.key === 'Escape' && !event.defaultPrevented) { event.stopPropagation(); dismiss(w.id); } }}
      >
        <header className="window-titlebar" onPointerDown={e => startDrag(e, w)} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
          <div className="window-controls">
            <button className="control-close" aria-label={`Close ${w.id === 'project-detail' ? openedProject?.title ?? 'Project' : titleFor(w.id)}`} onClick={() => dismiss(w.id)}><X size={12} /></button>
            <button className="control-minimize" aria-label={`Minimize ${w.id === 'project-detail' ? openedProject?.title ?? 'Project' : titleFor(w.id)}`} onClick={() => dismiss(w.id, true)}><Minus size={12} /></button>
            <button className="control-maximize" aria-label={`${w.maximized ? 'Restore' : 'Maximize'} ${w.id === 'project-detail' ? openedProject?.title ?? 'Project' : titleFor(w.id)}`} onClick={() => setWindows(prev => prev.map(item => item.id === w.id ? { ...item, maximized: !item.maximized, x: 0, y: 0 } : item))}><Maximize2 size={10} /></button>
          </div>
          <span className="window-title">{w.id === 'project-detail' ? openedProject?.title ?? 'Project' : titleFor(w.id)}</span>
          <button className="window-home" onClick={showDesktop} aria-label="Show desktop" title="Show desktop"><Grid2X2 size={15} /></button>
        </header>
        <div className="window-content">
          {w.id === 'welcome' ? <Welcome open={open} /> : w.id === 'about' ? <About open={open} /> : w.id === 'projects' ? <Projects openApp={open} openProject={openProject} /> : w.id === 'project-detail' ? openedProject ? <ProjectDetailWindow project={openedProject} /> : null : w.id === 'blog' ? <BlogWindow posts={posts} /> : w.id === 'resume' ? <ResumeWindow onContact={() => open('contact')} /> : w.id === 'contact' ? <Contact /> : w.id === 'agent' ? <AgentConnect desktop onContact={() => open('contact')} /> : <Phone />}
        </div>
        {!w.maximized && w.id !== 'apps' && resizeCorners.map(corner => <button key={corner} className={`resize-handle resize-${corner}`} aria-label={`Resize ${titleFor(w.id)} window from ${corner}`} onPointerDown={event => startResize(event, w, corner)} onPointerMove={moveResize} onPointerUp={() => { resizeDrag.current = null; }} onLostPointerCapture={() => { resizeDrag.current = null; }} />)}
      </section>)}
    </main>
  );
}

function Welcome({ open }: { open: (id: AppId) => void }) {
  return <div className="welcome-body"><div className="welcome-copy"><h2>{introduction.greeting}</h2><p>{introduction.text}</p><div className="welcome-actions"><button className="primary-button" onClick={() => open('projects')}>View projects <ArrowRight size={17}/></button><button className="text-button" onClick={() => open('about')}>About me <ArrowRight size={15}/></button></div><div className="welcome-links" aria-label="Social links"><a href={siteContactLinks.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16}/> LinkedIn <ExternalLink size={12}/></a><a href={siteContactLinks.github} target="_blank" rel="noopener noreferrer"><Github size={16}/> GitHub <ExternalLink size={12}/></a></div></div><div className="welcome-portrait"><div className="portrait-arch"><Image src={introduction.portrait} alt="Porter Iverson" width={420} height={480} priority/></div></div></div>;
}

function About({ open }: { open: (id: AppId) => void }) {
  return <div className="content-page"><h2>My Journey</h2><div className="moments">{journey.map(moment => <article key={moment.id}><Image src={moment.imageUrl!} alt={moment.title} width={170} height={140}/><div><span className="eyebrow">{moment.dateTime}</span><h3>{moment.title}</h3><p>{moment.description}</p></div></article>)}</div><button className="primary-button" onClick={() => open('contact')}>Contact me <ArrowRight size={16}/></button></div>;
}

function ProjectArtwork({ project }: { project: Project }) {
  const [imageFailed, setImageFailed] = useState(false);
  if (imageFailed) {
    return <span className="file-project-icon project-artwork-fallback" aria-label={`${project.title} image unavailable`}>
      <span className="project-artwork-mark" aria-hidden="true">{project.title.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}</span>
    </span>;
  }
  return <span className="file-project-icon">
    <Image src={project.images[0]} alt="" width={34} height={34} unoptimized onError={() => setImageFailed(true)} />
  </span>;
}

function Projects({ openApp, openProject }: { openApp: (id: AppId) => void; openProject: (project: Project) => void }) {
  const [filter, setFilter] = useState<'All' | Project['type']>('All');
  const [sort, setSort] = useState<{ key: 'name' | 'category' | 'status' | 'dates'; direction: 'asc' | 'desc' }>({ key: 'dates', direction: 'desc' });
  const filtered = projectsData.filter(project => filter === 'All' || project.type === filter);
  const sorted = [...filtered].sort((left, right) => {
    const comparison = sort.key === 'dates'
      ? (left.startDate ? Date.parse(left.startDate) : 0) - (right.startDate ? Date.parse(right.startDate) : 0)
      : sort.key === 'name'
        ? left.title.localeCompare(right.title)
        : sort.key === 'category'
          ? left.type.localeCompare(right.type)
          : (left.status ?? '').localeCompare(right.status ?? '');
    return sort.direction === 'asc' ? comparison : -comparison;
  });
  const toggleSort = (key: typeof sort.key) => setSort(current => ({
    key,
    direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
  }));
  const sortIcon = (key: typeof sort.key) => sort.key === key
    ? sort.direction === 'asc' ? <ArrowUp size={12}/> : <ArrowDown size={12}/>
    : <ArrowUpDown size={12}/>;
  const filters = ['All', 'Personal', 'Professional', 'Group'] as const;

  return <div className="desktop-file-explorer">
    <aside className="project-folders" aria-label="File explorer navigation">
      <section aria-labelledby="folder-heading"><p id="folder-heading" className="folder-label"><FolderOpen size={15}/> Folders</p>
        <nav aria-label="Filter projects by category">
          {filters.map(folder => <button key={folder} aria-pressed={filter === folder} onClick={() => setFilter(folder)}>
            {folder === 'All' ? <Layers3 size={16}/> : folder === 'Personal' ? <UserRound size={16}/> : folder === 'Professional' ? <BriefcaseBusiness size={16}/> : <Users size={16}/>}
            <span>{folder === 'All' ? 'All projects' : folder}</span><small>{folder === 'All' ? projectsData.length : projectsData.filter(project => project.type === folder).length}</small>
          </button>)}
        </nav>
      </section>
      <section className="desktop-folder-section" aria-labelledby="desktop-folder-heading"><p id="desktop-folder-heading" className="folder-label"><Home size={15}/> Desktop</p>
        <nav aria-label="Open desktop apps">
          {shortcuts.map(({ id, name, icon: Icon }) => <button key={id} onClick={() => openApp(id)} aria-label={`Open ${name}`}><Icon size={16}/><span>{name}</span></button>)}
        </nav>
      </section>
      <p className="folder-tip">Open a project or desktop app from here.</p>
    </aside>
    <section className="project-file-list" aria-label="Projects">
      <header className="file-list-heading"><span><FolderOpen size={15}/> Projects <b>/</b> {filter === 'All' ? 'All projects' : filter}</span><small>{filtered.length} items</small></header>
      <div className="file-list-columns" aria-label="Sort projects">
        <button onClick={() => toggleSort('name')} aria-label={`Sort by name ${sort.key === 'name' ? sort.direction : 'ascending'}`} aria-pressed={sort.key === 'name'}><Code2 size={14}/> Name {sortIcon('name')}</button>
        <button onClick={() => toggleSort('category')} aria-label={`Sort by category ${sort.key === 'category' ? sort.direction : 'ascending'}`} aria-pressed={sort.key === 'category'}>Category {sortIcon('category')}</button>
        <button onClick={() => toggleSort('status')} aria-label={`Sort by status ${sort.key === 'status' ? sort.direction : 'ascending'}`} aria-pressed={sort.key === 'status'}>Status {sortIcon('status')}</button>
        <button onClick={() => toggleSort('dates')} aria-label={`Sort by dates ${sort.key === 'dates' ? sort.direction : 'ascending'}`} aria-pressed={sort.key === 'dates'}><CalendarDays size={14}/> Dates {sortIcon('dates')}</button>
      </div>
      <div className="file-list-rows">
        {sorted.map(project => <button key={project.id} className="project-file-row" onClick={() => openProject(project)} aria-label={`Open ${project.title}`}>
          <span className="file-project-name"><ProjectArtwork project={project}/><span><strong>{project.title}</strong><small>{project.type} · {formatProjectTimeframe(project)}</small></span></span>
          <span className="file-category">{project.type}</span>
          <span className="file-status">{project.status ? <i className={`status-${project.status.toLowerCase().replace(' ', '-')}`}>{project.status}</i> : '—'}</span>
          <span className="file-dates">{formatProjectTimeframe(project)}</span>
        </button>)}
        {!filtered.length && <p className="empty-state">No projects in this folder yet.</p>}
      </div>
      <footer className="file-list-footer">Showing {filtered.length} of {projectsData.length} projects</footer>
    </section>
  </div>;
}

function ProjectDetailWindow({ project }: { project: Project }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => {
    setImageIndex(0);
    setImageFailed(false);
  }, [project.id]);
  return <div className="desktop-project-detail">
    <div className="desktop-project-preview">{imageFailed ? <div className="project-artwork-fallback project-detail-fallback"><span className="project-artwork-mark" aria-hidden="true">{project.title.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}</span><span className="project-artwork-title">{project.title}</span></div> : <Image src={project.images[imageIndex]} alt={`${project.title} screenshot ${imageIndex + 1}`} width={1000} height={560} unoptimized onError={() => setImageFailed(true)} />}{project.images.length > 1 && <div className="project-preview-controls"><button onClick={() => { setImageFailed(false); setImageIndex(index => (index - 1 + project.images.length) % project.images.length); }} aria-label="Previous image">‹</button><span>{imageIndex + 1} / {project.images.length}</span><button onClick={() => { setImageFailed(false); setImageIndex(index => (index + 1) % project.images.length); }} aria-label="Next image">›</button></div>}</div>
    <div className="project-file-copy"><span className="eyebrow">{project.type} / {formatProjectTimeframe(project)}</span><h2>{project.title}</h2><p>{project.description}</p>{project.contributions && <><h3>{project.type === 'Personal' ? 'What I built' : 'My contributions'}</h3><p>{project.contributions}</p></>}<h3>Technologies</h3><div className="tech-tags">{project.technologies.map(technology => <span key={technology}>{technology}</span>)}</div><div className="project-links">{project.demoLink && project.demoLink !== '#' && <a className="primary-button" href={project.demoLink} target="_blank" rel="noopener noreferrer">{project.demoLabel || 'Open live site'} <ExternalLink size={15}/></a>}{project.appStoreLink && <a className="secondary-button" href={project.appStoreLink} target="_blank" rel="noopener noreferrer">View on App Store</a>}{project.video && <a className="secondary-button" href={project.video} target="_blank" rel="noopener noreferrer">Recorded demo</a>}{project.repoLink && project.repoLink !== '#' && <a className="secondary-button" href={project.repoLink} target="_blank" rel="noopener noreferrer"><Github size={16}/> View source</a>}</div></div>
  </div>;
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
