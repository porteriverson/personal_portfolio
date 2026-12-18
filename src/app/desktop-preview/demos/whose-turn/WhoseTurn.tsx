'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Check, CirclePause, CircleStop, CircleX, Flag, Home, Plus, RotateCcw, Settings, Trophy, Users, X } from 'lucide-react';
import { MAX_PLAYERS } from './constants/defaults';
import type { GameSettings, GameState, PlayerPresence } from './types/game';
import { canPlayerPause, computePlayerStats, createInitialGameState, endTurnNow, forfeitTurn, formatDuration, getActivePlayerId, getLastTurnForPlayer, getPausedByPlayerId, getRemainingMs, initializePauseBudgets, pauseTurn, resetGameToLobby, resumeTurn, startTurn, tickPausePool } from './utils/gameLogic';
import './whose-turn.css';

const SAMPLE_NAMES = ['Jamie', 'Riley', 'Sam', 'Alex', 'Jordan', 'Morgan', 'Taylor', 'Casey', 'Quinn', 'Skyler', 'Avery'];
const HOST_ID = 'sample-host';

/** DOM presentation of the original screens; the original pure game engine runs locally. */
export default function WhoseTurn({ onNavigationChange }: { onNavigationChange?: (back: (() => void) | null) => void }) {
  const [view, setView] = useState<'home' | 'session'>('home');
  const [name, setName] = useState('Alex');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [players, setPlayers] = useState<PlayerPresence[]>([]);
  const [game, setGame] = useState<GameState>(() => createInitialGameState(HOST_ID));
  const [perspective, setPerspective] = useState(HOST_ID);
  const [newPlayer, setNewPlayer] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [endConfirm, setEndConfirm] = useState(false);
  const [now, setNow] = useState(0);
  const [notice, setNotice] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const settingsTrigger = useRef<HTMLButtonElement>(null);
  const endTrigger = useRef<HTMLButtonElement>(null);
  const nextId = useRef(1);
  const focusHeading = () => requestAnimationFrame(() => headingRef.current?.focus());

  useEffect(() => { headingRef.current?.focus(); }, []);
  useEffect(() => {
    if (game.phase !== 'ended') return;
    requestAnimationFrame(() => headingRef.current?.focus());
  }, [game.phase]);

  useEffect(() => {
    if (game.phase !== 'playing') return;
    const timer = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      setGame(prev => {
        if (prev.phase !== 'playing') return prev;
        if (prev.isPaused) return tickPausePool(prev, time);
        return getRemainingMs(prev, time) <= 0 ? forfeitTurn(prev, time) : prev;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [game.phase]);

  const prepare = () => {
    const hostName = name.trim() || 'Alex';
    const roster = [hostName, ...SAMPLE_NAMES.filter(n => n !== hostName).slice(0, Math.min(2, maxPlayers - 1))].map((n, i) => ({ playerId: i === 0 ? HOST_ID : `sample-${nextId.current++}`, name: n, joinedAt: i }));
    setPlayers(roster);
    setGame({ ...createInitialGameState(HOST_ID), playerOrder: roster.map(p => p.playerId) });
    setPerspective(HOST_ID); setView('session'); setNotice('Sample lobby created. Nothing is shared online.'); focusHeading();
  };
  const updateSettings = (settings: GameSettings) => setGame(prev => ({ ...prev, settings }));
  const begin = () => {
    const time = Date.now(); setNow(time); setNotice('Game started.');
    setGame(prev => startTurn(initializePauseBudgets({ ...prev, phase: 'playing', currentTurnIndex: prev.firstPlayerIndex, currentRound: 1, turnHistory: [] }, prev.playerOrder), time));
    focusHeading();
  };
  const movePlayer = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= players.length) return;
    const order = [...players];
    [order[index], order[target]] = [order[target], order[index]];
    const firstId = game.playerOrder[game.firstPlayerIndex];
    setPlayers(order);
    setGame(prev => ({ ...prev, playerOrder: order.map(p => p.playerId), firstPlayerIndex: Math.max(0, order.findIndex(p => p.playerId === firstId)) }));
    setNotice(`${players[index].name} moved ${direction === -1 ? 'up' : 'down'}.`);
  };
  const addPlayer = () => {
    if (players.length >= maxPlayers) return;
    const next = { playerId: `sample-${nextId.current++}`, name: newPlayer.trim() || SAMPLE_NAMES.find(n => !players.some(p => p.name === n)) || `Player ${players.length + 1}`, joinedAt: players.length };
    setPlayers(prev => [...prev, next]);
    setGame(prev => ({ ...prev, playerOrder: [...prev.playerOrder, next.playerId] }));
    setNewPlayer(''); setNotice(`${next.name} joined the sample lobby.`);
  };
  const removePlayer = (id: string) => {
    const first = game.playerOrder[game.firstPlayerIndex];
    const roster = players.filter(p => p.playerId !== id);
    setPlayers(roster);
    setGame(prev => ({ ...prev, playerOrder: roster.map(p => p.playerId), firstPlayerIndex: Math.max(0, roster.findIndex(p => p.playerId === first)) }));
    setNotice('Sample player removed.');
  };
  const playAgain = () => { setGame(resetGameToLobby); setSettingsOpen(false); setEndConfirm(false); setNotice('Back in the lobby.'); focusHeading(); };
  const cancelEnd = () => { setEndConfirm(false); requestAnimationFrame(() => endTrigger.current?.focus()); };
  const closeSettings = () => { setSettingsOpen(false); requestAnimationFrame(() => settingsTrigger.current?.focus()); };
  const activeId = getActivePlayerId(game);
  const activePlayer = players.find(p => p.playerId === activeId);
  const isMine = activeId === perspective;
  const remaining = getRemainingMs(game, now);
  const lastMyTurn = getLastTurnForPlayer(game.turnHistory, perspective);
  const pausedBy = players.find(p => p.playerId === getPausedByPlayerId(game))?.name;
  const lastGlobalTurn = game.turnHistory.at(-1);
  const stats = computePlayerStats(game, players);
  const nextTurn = () => { setGame(prev => endTurnNow(prev)); setNow(Date.now()); };
  const pause = (by: 'host' | 'player') => { setGame(prev => pauseTurn(prev, by)); setNow(Date.now()); };
  const resume = () => { setGame(prev => resumeTurn(prev)); setNow(Date.now()); };
  const finish = () => {
    setGame(prev => ({ ...prev, phase: 'ended', turnStartedAt: null, isPaused: false, pausedAt: null, pauseInitiatedBy: null }));
    setSettingsOpen(false); setEndConfirm(false); setNotice('Game over. Showing completed-turn statistics.'); focusHeading();
  };

  const goBack = useCallback(() => {
    if (settingsOpen && game.phase !== 'ended') {
      setSettingsOpen(false); requestAnimationFrame(() => settingsTrigger.current?.focus()); return;
    } else if (endConfirm && game.phase !== 'ended') {
      setEndConfirm(false); requestAnimationFrame(() => endTrigger.current?.focus()); return;
    } else if (game.phase === 'playing') { setEndConfirm(true); return; }
    else if (game.phase === 'ended') { setGame(resetGameToLobby); setSettingsOpen(false); setEndConfirm(false); }
    else setView('home');
    requestAnimationFrame(() => headingRef.current?.focus());
  }, [settingsOpen, endConfirm, game.phase]);
  useEffect(() => {
    onNavigationChange?.(view === 'home' ? null : goBack);
    return () => onNavigationChange?.(null);
  }, [onNavigationChange, view, goBack]);

  const showSettings = settingsOpen && game.phase !== 'ended';
  const showEndConfirm = endConfirm && game.phase !== 'ended';

  return <div className={`wt-app ${view === 'session' && game.phase === 'playing' && isMine ? 'wt-active' : ''}`} onKeyDown={event => { if (event.key === 'Escape' && view !== 'home') { event.preventDefault(); event.stopPropagation(); goBack(); } }}>
    <div className="wt-demo-label"><span /> Local demo · fictional players</div>
    <span className="sr-only" role="status">{notice}</span>
    <div className="wt-main" inert={showSettings || showEndConfirm}>
    {view === 'home' ? <div className="wt-scroll wt-home">
      <h2 ref={headingRef} tabIndex={-1}>Whose Turn</h2>
      <p className="wt-subtitle">Coordinate turns and timers for game night.</p>
      <div className="wt-card"><label htmlFor="wt-name">Your name</label><input id="wt-name" value={name} onChange={e => setName(e.target.value)} maxLength={24} placeholder="Display name" autoComplete="off" /></div>
      <div className="wt-card"><Stepper label="Max players (host)" value={maxPlayers} min={2} max={MAX_PLAYERS} onChange={setMaxPlayers} /><button className="wt-primary" onClick={prepare}>Host a Game</button></div>
      <div className="wt-card wt-demo-intro"><Users size={23} /><h3>Try a whole game night.</h3><p>Set up a sample group, change the settings, and switch between players’ screens. All players run on this one phone.</p><button className="wt-outline" onClick={prepare}>Open sample lobby</button></div>
      <p className="wt-footnote">The real app syncs phones with a two-word code. This preview stays local—no sign-in or live session.</p>
    </div> : game.phase === 'lobby' ? <div className="wt-scroll wt-lobby">
      <h2 className="wt-code-label" ref={headingRef} tabIndex={-1}>Sample session</h2><div className="wt-session-code">brave otter</div><p className="wt-subtitle">Demo code only · no devices connected</p>
      <div className="wt-section-title"><h3>Players ({players.length}/{maxPlayers})</h3><button className="wt-icon-button" onClick={() => setView('home')} aria-label="Back to game setup"><Home size={18} /></button></div>
      <p className="wt-hint">Tap a player to pick who goes first.</p>
      <ol className="wt-roster">{players.map((p, i) => <li key={p.playerId} className={game.firstPlayerIndex === i ? 'wt-first' : ''}>
        <div className="wt-reorder"><button onClick={() => movePlayer(i, -1)} disabled={i === 0} aria-label={`Move ${p.name} up`}><ArrowUp size={13} /></button><button onClick={() => movePlayer(i, 1)} disabled={i === players.length - 1} aria-label={`Move ${p.name} down`}><ArrowDown size={13} /></button></div>
        <button className="wt-player-choice" aria-pressed={game.firstPlayerIndex === i} onClick={() => setGame(prev => ({ ...prev, firstPlayerIndex: i }))}><span>{p.name}{game.firstPlayerIndex === i && <small>Goes first</small>}</span>{p.playerId === HOST_ID && <b>HOST</b>}</button>
        {p.playerId !== HOST_ID && <button className="wt-icon-button" aria-label={`Remove ${p.name}`} onClick={() => removePlayer(p.playerId)}><X size={13} /></button>}
      </li>)}</ol>
      {players.length < maxPlayers && <form className="wt-add-player" onSubmit={e => { e.preventDefault(); addPlayer(); }}><input aria-label="Sample player name" placeholder="Add a sample player" value={newPlayer} maxLength={24} onChange={e => setNewPlayer(e.target.value)} /><button aria-label="Add sample player"><Plus size={19} /></button></form>}
      <h3 className="wt-settings-title">Settings</h3><GameSettingsPanel value={game.settings} onChange={updateSettings} />
      <button className="wt-primary" onClick={begin} disabled={players.length < 2}>Start Game</button>
      {players.length < 2 && <p className="wt-hint">Add one more player to start.</p>}
    </div> : game.phase === 'playing' ? <>
      <div className="wt-perspective"><label htmlFor="wt-viewing">Viewing as</label><select id="wt-viewing" value={perspective} onChange={e => setPerspective(e.target.value)}>{players.map(p => <option key={p.playerId} value={p.playerId}>{p.name}{p.playerId === HOST_ID ? ' (Host)' : ''}</option>)}</select></div>
      <div className="wt-playing-scroll">
        <h2 ref={headingRef} tabIndex={-1} className="sr-only">Game in progress</h2>
        <button className="wt-turn-screen" onClick={isMine && !game.isPaused ? nextTurn : undefined} disabled={!isMine || game.isPaused} aria-label={isMine ? 'End your turn' : `Waiting for ${activePlayer?.name}`}>
          <span className="wt-turn-badge" role="status">{isMine ? <><Check size={18} /> Your turn</> : <><Users size={18} /> Waiting</>}</span>
          <strong className={`wt-timer ${remaining <= game.settings.lowTimeWarningSeconds * 1000 ? 'wt-low-time' : ''}`}>{formatDuration(remaining)}</strong>
          {!isMine ? <><span className="wt-active-name">{activePlayer?.name}’s turn</span>{lastGlobalTurn?.playerId === perspective && lastGlobalTurn.autoSkipped && <span className="wt-skipped">Time’s up — you were skipped</span>}{lastMyTurn && <span className="wt-last-turn">Your last turn: {formatDuration(lastMyTurn.durationMs)}{lastMyTurn.autoSkipped ? ' — Skipped' : ''}</span>}</> : <span className="wt-tap-hint">Tap anywhere to end your turn</span>}
          {game.isPaused && <span className="wt-paused">Paused by {pausedBy}{game.pauseInitiatedBy === 'host' ? ' (Host)' : ''}</span>}
          <span className="wt-round">Round {game.currentRound}{game.settings.roundsEnabled ? ` of ${game.settings.roundCount}` : ''}</span>
        </button>
        {game.isPaused ? <button className="wt-resume" onClick={resume}>Resume</button> : <div className="wt-action-row">
          {isMine && activeId && canPlayerPause(game, activeId) && <button onClick={() => pause('player')} aria-label="Pause your turn"><CirclePause size={25} /><span>Player Pause</span><small>{game.settings.pauseModel === 'count' ? `${game.playerPauseCounts[activeId]} left` : formatDuration(game.playerPausePoolRemainingMs[activeId] ?? 0)}</small></button>}
          <button onClick={() => pause('host')} aria-label="Pause the game for everyone"><CircleStop size={25} /><span>Host Pause</span></button>
          <button ref={endTrigger} onClick={() => setEndConfirm(true)} aria-label="End game"><CircleX size={25} /><span>End Game</span></button>
          <button ref={settingsTrigger} onClick={() => setSettingsOpen(true)} aria-label="Open game settings"><Settings size={25} /><span>Settings</span></button>
        </div>}
        <div className="wt-simulation-controls"><span>Try the other players’ perspectives above.</span>{!isMine && !game.isPaused && <button onClick={nextTurn}>Finish {activePlayer?.name}’s sample turn <ArrowDown size={12} /></button>}{game.isPaused && game.pauseInitiatedBy === 'player' && game.settings.pauseModel === 'pool' && activeId && <span>Pause pool: {formatDuration(game.playerPausePoolRemainingMs[activeId] ?? 0)}</span>}</div>
      </div>
    </> : <div className="wt-scroll wt-stats">
      <Trophy size={31} className="wt-trophy" /><h2 ref={headingRef} tabIndex={-1}>Game Over</h2><p className="wt-subtitle">brave otter · {game.turnHistory.length} completed turns</p>
      <div className="wt-stat-list">{stats.map(p => <article key={p.playerId}><div><h3>{p.name}</h3><span>{p.turnCount} turns · {p.autoSkipCount} skipped</span></div><dl><div><dt>Average</dt><dd>{formatDuration(p.averageTurnMs)}</dd></div><div><dt>Fastest</dt><dd>{p.fastestTurnMs === null ? '—' : formatDuration(p.fastestTurnMs)}</dd></div><div><dt>Total</dt><dd>{formatDuration(p.totalTimeMs)}</dd></div></dl></article>)}</div>
      <div className="wt-stats-actions"><button className="wt-outline" onClick={() => { setView('home'); setGame(createInitialGameState(HOST_ID)); setSettingsOpen(false); setEndConfirm(false); }}><Home size={21} />Home</button><button className="wt-primary" onClick={playAgain}><RotateCcw size={21} />Play Again</button></div>
      <p className="wt-footnote">Statistics include completed turns. Everything resets when you leave this app preview.</p>
    </div>}
    </div>
    {showSettings && <div className="wt-sheet" role="region" aria-label="Current game settings" onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSettings(); } }}><div className="wt-sheet-header"><h3>Game Settings</h3><button onClick={closeSettings} autoFocus aria-label="Close game settings"><X size={21} /></button></div><div className="wt-scroll"><p className="wt-hint">Current game settings. Return to the lobby after this game to change them.</p><GameSettingsPanel value={game.settings} onChange={updateSettings} readOnly /><button className="wt-primary" onClick={closeSettings}>Back to game</button></div></div>}
    {showEndConfirm && <div className="wt-sheet wt-end-confirm" role="region" aria-label="End sample game" onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelEnd(); } }}><Flag size={30} /><h3>End this game?</h3><p>See the stats for completed turns, or keep playing with your sample group.</p><button className="wt-primary" onClick={finish} autoFocus>End game &amp; see stats</button><button className="wt-outline" onClick={cancelEnd}>Keep playing</button></div>}
  </div>;
}

function Stepper({ label, value, min, max, step = 1, suffix = '', onChange, disabled = false }: { label: string; value: number; min: number; max: number; step?: number; suffix?: string; onChange: (n: number) => void; disabled?: boolean }) {
  return <div className="wt-stepper"><span>{label}</span><div><button type="button" disabled={disabled || value <= min} aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - step))}>{step === 1 ? '−' : `−${step}s`}</button><output aria-label={label}>{value}{suffix}</output><button type="button" disabled={disabled || value >= max} aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + step))}>{step === 1 ? '+' : `+${step}s`}</button></div></div>;
}
function Toggle({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: () => void; disabled?: boolean }) {
  return <div className="wt-toggle"><span>{label}</span><button type="button" role="switch" aria-label={label} aria-checked={value} disabled={disabled} onClick={onChange}>{value ? 'On' : 'Off'}</button></div>;
}
function SettingCard({ children }: { children: ReactNode }) { return <div className="wt-card">{children}</div>; }
function GameSettingsPanel({ value, onChange, readOnly = false }: { value: GameSettings; onChange: (s: GameSettings) => void; readOnly?: boolean }) {
  const update = (partial: Partial<GameSettings>) => onChange({ ...value, ...partial });
  return <div className="wt-settings">
    <SettingCard><Stepper label="Per-turn time limit" value={value.turnTimeSeconds} min={15} max={300} step={15} suffix="s" onChange={n => update({ turnTimeSeconds: n })} disabled={readOnly} /></SettingCard>
    <Toggle label="Rounds" value={value.roundsEnabled} onChange={() => update({ roundsEnabled: !value.roundsEnabled })} disabled={readOnly} />
    {value.roundsEnabled && <SettingCard><Stepper label="Number of rounds" value={value.roundCount} min={1} max={20} onChange={n => update({ roundCount: n })} disabled={readOnly} /></SettingCard>}
    <Toggle label="Pauses allowed" value={value.pausesEnabled} onChange={() => update({ pausesEnabled: !value.pausesEnabled })} disabled={readOnly} />
    {value.pausesEnabled && <SettingCard><span className="wt-field-label">Pause model</span><div className="wt-pause-model">{(['count', 'pool'] as const).map(model => <button key={model} type="button" disabled={readOnly} aria-pressed={value.pauseModel === model} onClick={() => update({ pauseModel: model })}>{model === 'count' ? 'Count' : 'Time pool'}</button>)}</div></SettingCard>}
    {value.pausesEnabled && <SettingCard>{value.pauseModel === 'count' ? <Stepper label="Pauses per player" value={value.pauseCountPerPlayer} min={1} max={10} onChange={n => update({ pauseCountPerPlayer: n })} disabled={readOnly} /> : <Stepper label="Pause time per player" value={value.pausePoolSecondsPerPlayer} min={15} max={300} step={15} suffix="s" onChange={n => update({ pausePoolSecondsPerPlayer: n })} disabled={readOnly} />}</SettingCard>}
  </div>;
}
