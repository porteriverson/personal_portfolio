'use client';

import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useCallback, useRef, useState } from 'react';
import { ArrowRight, BatteryFull, Check, ChevronLeft, ChevronRight, ExternalLink, Heart, Home, ImageIcon, Info, RotateCcw, Signal, Users, Wifi } from 'lucide-react';

const WhoseTurn = dynamic(() => import('./demos/whose-turn/WhoseTurn'), {
  loading: () => <div className="phone-demo-loading" role="status">Opening Whose Turn…</div>,
  ssr: false,
});

const ThirdCounselor = dynamic(() => import('./demos/third-counselor/ThirdCounselor'), {
  loading: () => <div className="phone-demo-loading" role="status">Opening Third Counselor…</div>,
  ssr: false,
});
const Elephrend = dynamic(() => import('./demos/elephrend/Elephrend'), {
  loading: () => <div className="phone-demo-loading" role="status">Opening Elephrend…</div>,
  ssr: false,
});
const playableIds = new Set(['turn', 'counselor', 'elephrend']);

const apps = [
  {
    id: 'counselor', name: 'Third Counselor', date: 'November 2026–Present', icon: Users,
    image: '/desktop-preview/counselor-icon.webp', color: 'sage',
    summary: 'Thoughtful ministering, organized.',
    description: 'Keep track of people, plan visits, log interactions, and remember who needs a follow-up.',
    source: 'https://github.com/porteriverson/bishop-crm',
    screens: [
      { image: '/desktop-preview/counselor-01.webp', title: 'A clear place to start', text: 'The home screen brings upcoming reminders and people who need a visit into one view.' },
      { image: '/desktop-preview/counselor-02.webp', title: 'People, with context', text: 'Browse the people list and open a contact to see the context behind a connection.' },
      { image: '/desktop-preview/counselor-03.webp', title: 'Plan ahead', text: 'A calendar helps keep planned visits and follow-ups organized.' },
      { image: '/desktop-preview/counselor-05.webp', title: 'Remember the interaction', text: 'Record a visit or conversation so the next check-in can be more thoughtful.' },
    ],
    features: ['People & households', 'Visits & reminders', 'Calendar planning', 'Interaction history'],
  },
  {
    id: 'elephrend', name: 'Elephrend', date: undefined, icon: Heart,
    image: '/desktop-preview/elephrend-icon.webp', color: 'lilac',
    summary: 'Remember what matters to your people.',
    description: 'A voice-first personal relationship assistant for iPhone. Remember birthdays, conversations, important moments, and thoughtful gift ideas.',
    source: 'https://elephrend.com',
    screens: [
      { image: '/desktop-preview/elephrend-contact-detail.webp', title: 'The details that matter', text: 'A person’s page brings remembered details and interactions together.' },
      { image: '/desktop-preview/elephrend-record.webp', title: 'Capture a thought', text: 'The actual capture screen shows the voice-first experience. This screenshot tour never requests microphone access.' },
      { image: '/desktop-preview/elephrend-ideas.webp', title: 'Turn memories into thoughtfulness', text: 'Keep thoughtful ideas close to the people they belong to.' },
      { image: '/desktop-preview/elephrend-settings.webp', title: 'Made for your iPhone', text: 'Explore the app’s settings and preferences in this original portfolio screenshot.' },
    ],
    features: ['Voice-first capture', 'Personal details', 'Gift ideas', 'On-device data'],
  },
  {
    id: 'turn', name: 'Whose Turn', date: 'July 2026', icon: RotateCcw, image: '', color: 'yellow',
    summary: 'Game night, without “is it my turn?”',
    description: 'A lightweight mobile app for in-person board, card, and party games. One person hosts, others join with a short two-word code, and each phone lights up green when it’s that player’s turn.',
    source: 'https://github.com/porteriverson/whose-turn', screens: [],
    features: ['Host or join a game', 'Shared player roster', 'Turn countdowns', 'Green active-turn screen', 'Pause & reconnect', 'Game-over stats'],
  },
  {
    id: 'cleaner', name: 'Swipe Cleaner', date: undefined, icon: ImageIcon, image: '', color: 'blue',
    summary: 'Make room, one choice at a time.',
    description: 'An on-device iPhone cleanup prototype. Review photos, videos, contacts, and selected files one at a time. Keep an item or queue it, then review the queue before confirming any changes in the real app.',
    source: 'https://github.com/porteriverson/swipe-cleaner', screens: [],
    features: ['Photos & videos', 'Selected files', 'Contact review', 'Keep or queue', 'Review before confirming', 'No account or tracking'],
  },
];
type App = typeof apps[number];

/** Playable previews and real-screen tours share the same phone launcher. */
export default function Phone() {
  const [app, setApp] = useState<App | null>(null);
  const [playable, setPlayable] = useState(false);
  const [demoHome, setDemoHome] = useState(false);
  const [screen, setScreen] = useState<number | null>(null);
  const demoBack = useRef<(() => void) | null>(null);
  const reportNavigation = useCallback((back: (() => void) | null) => {
    demoBack.current = back;
    setDemoHome(back === null);
  }, []);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const homeRef = useRef<HTMLButtonElement | null>(null);
  const openApp = (next: App) => {
    demoBack.current = null;
    setApp(next); setScreen(null); setPlayable(playableIds.has(next.id)); setDemoHome(playableIds.has(next.id));
    requestAnimationFrame(() => headingRef.current?.focus());
  };
  const goHome = () => {
    demoBack.current = null;
    setApp(null); setScreen(null); setPlayable(false); setDemoHome(false);
    requestAnimationFrame(() => homeRef.current?.focus());
  };
  const showAppInfo = () => { setPlayable(false); setDemoHome(false); };
  const goBack = () => {
    if (playable) demoBack.current?.();
    else if (screen !== null) setScreen(screen > 0 ? screen - 1 : null);
    else goHome();
  };
  const current = screen !== null ? app?.screens[screen] : null;
  return (
    <div className="phone-stage">
      <div className={`portfolio-phone ${app ? 'has-app' : 'at-home'} ${playable ? app?.id === 'counselor' ? 'is-counselor-demo' : app?.id === 'elephrend' ? 'is-elephrend-demo' : 'is-turn-demo' : ''}`} onKeyDown={event => {
        if (event.key !== 'Escape' || !app) return;
        event.preventDefault(); event.stopPropagation();
        if (playable && demoHome) goHome(); else goBack();
      }}>
        <div className="phone-island" aria-hidden="true" />
        <div className="phone-system-status"><span>9:41</span><span><Signal size={12} /><Wifi size={12} /><BatteryFull size={17} /></span></div>
        {!app ? <div className="phone-home-screen">
          <nav className="phone-app-grid" aria-label="Mobile apps">
            {apps.map(a => <button key={a.id} onClick={() => openApp(a)} aria-label={`Open ${a.name}`}>
              <AppIcon app={a} /><span>{a.name}</span>
            </button>)}
          </nav>
          <div className="phone-page-dots" aria-hidden="true"><i /><i /></div>
        </div> : <>
          <header className="phone-app-header"><button onClick={() => playable && demoHome ? showAppInfo() : goBack()} aria-label={playable && demoHome ? `About ${app.name}` : playable ? `Back within ${app.name}` : screen === null ? 'Back to phone home' : screen > 0 ? 'Previous screen' : `Back to ${app.name} overview`}>{playable && demoHome ? <Info size={17} /> : <ChevronLeft size={19} />}</button><span>{app.name}{app.date && <small className="phone-header-date">{app.date}</small>}</span><button onClick={goHome} aria-label="Phone home"><Home size={16} /></button></header>
          {playable && app.id === 'counselor' ? <ThirdCounselor onNavigationChange={reportNavigation} /> : playable && app.id === 'elephrend' ? <Elephrend onNavigationChange={reportNavigation} /> : playable && app.id === 'turn' ? <WhoseTurn onNavigationChange={reportNavigation} /> : current ? <div className="phone-tour">
            <div className="tour-image"><Image src={current.image} alt={`${app.name}: ${current.title}. Actual app screenshot.`} width={660} height={1260} unoptimized priority /></div>
            <div className="tour-caption" aria-live="polite"><span>SCREEN TOUR · {(screen ?? 0) + 1} / {app.screens.length}</span><h3>{current.title}</h3><p>{current.text}</p></div>
            <nav className="tour-controls" aria-label="Screenshot tour controls">
              <button onClick={() => setScreen(i => Math.max(0, (i ?? 0) - 1))} disabled={screen === 0} aria-label="Previous screen"><ChevronLeft size={18} /></button>
              <div>{app.screens.map((s, i) => <button key={s.image} onClick={() => setScreen(i)} aria-label={`Show ${s.title}`} aria-pressed={screen === i}><span /></button>)}</div>
              <button onClick={() => screen === app.screens.length - 1 ? setScreen(null) : setScreen(i => (i ?? 0) + 1)} aria-label={screen === app.screens.length - 1 ? 'Finish tour' : 'Next screen'}>{screen === app.screens.length - 1 ? <Check size={18} /> : <ChevronRight size={18} />}</button>
            </nav>
          </div> : <div className="phone-app-overview">
            <AppIcon app={app} />
            <span className="phone-preview-kind">{playableIds.has(app.id) ? 'PLAYABLE / LOCAL DEMO' : app.screens.length ? 'REAL APP / SCREEN TOUR' : 'APP / PRODUCT OVERVIEW'}</span>
            <h2 ref={headingRef} tabIndex={-1}>{app.name}</h2>
            <p className="phone-app-summary">{app.summary}</p>
            <p>{app.description}</p>
            {playableIds.has(app.id) && <button className="phone-tour-start" onClick={() => { setDemoHome(true); setPlayable(true); }}>Play the local demo <ArrowRight size={16} /></button>}
            {app.screens.length > 0 && <><button className="phone-tour-start" onClick={() => setScreen(0)}>Explore the actual screens <ArrowRight size={16} /></button><div className="phone-filmstrip">{app.screens.map((s, i) => <button key={s.image} onClick={() => setScreen(i)} aria-label={`View ${s.title}`}><Image src={s.image} alt="" width={90} height={172} unoptimized /></button>)}</div></>}
            <h3>Inside the app</h3>
            <ul className="phone-feature-list">{app.features.map(f => <li key={f}><Check size={13} />{f}</li>)}</ul>
            <a className="phone-source-link" href={app.source} target="_blank" rel="noopener noreferrer">{app.id === 'elephrend' ? 'Visit Elephrend' : 'Explore the source'}<ExternalLink size={14} /></a>
            <p className="phone-preview-note">{app.id === 'counselor' ? 'A local browser recreation with the actual app’s fictional sample data. Contacts, interaction logging, calendar, dashboard, and an illustrated sample map share in-memory state.' : app.id === 'elephrend' ? 'A browser recreation with fictional contacts, important dates, typed memories, sample conversations, and gift ideas. Changes stay in this preview. Voice recognition and device contact imports are available in the iPhone app.' : app.id === 'turn' ? 'A browser recreation of the actual screens using the app’s game engine. Sample players replace the live multiplayer service.' : app.screens.length ? 'Original interface imagery. This is a screen tour, not a running app.' : 'A product overview from the app’s source. A playable build is not included yet.'}</p>
          </div>}
        </>}
        <button className="phone-home-button" ref={homeRef} onClick={goHome} aria-label="Return to phone home"><span /></button>
      </div>
    </div>
  );
}

function AppIcon({ app }: { app: App }) {
  return <span className={`phone-app-icon ${app.color}`}>{app.image ? <Image src={app.image} alt="" width={64} height={64} /> : <app.icon size={31} strokeWidth={1.7} />}</span>;
}
