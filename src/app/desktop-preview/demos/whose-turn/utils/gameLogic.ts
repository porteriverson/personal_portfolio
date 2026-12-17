// Reused from porteriverson/whose-turn, source revision cb5e40a601b58deb0b63c7fa1ce590f2b3e40706.
// Only unused type/argument declarations were removed for the portfolio build.
import { DEFAULT_SETTINGS } from '../constants/defaults';
import type { GameState, PlayerPresence, PlayerStats, TurnRecord } from '../types/game';

export function createInitialGameState(hostPlayerId: string): GameState {
  const settings = { ...DEFAULT_SETTINGS };

  return {
    phase: 'lobby',
    settings,
    playerOrder: [hostPlayerId],
    currentTurnIndex: 0,
    currentRound: 1,
    turnRemainingMs: settings.turnTimeSeconds * 1000,
    turnStartedAt: null,
    isPaused: false,
    pausedAt: null,
    pauseInitiatedBy: null,
    playerPauseCounts: {},
    playerPausePoolRemainingMs: {},
    turnHistory: [],
    hostPlayerId,
    firstPlayerIndex: 0,
  };
}

export function createJoinerPlaceholderState(): GameState {
  const settings = { ...DEFAULT_SETTINGS };

  return {
    phase: 'lobby',
    settings,
    playerOrder: [],
    currentTurnIndex: 0,
    currentRound: 1,
    turnRemainingMs: settings.turnTimeSeconds * 1000,
    turnStartedAt: null,
    isPaused: false,
    pausedAt: null,
    pauseInitiatedBy: null,
    playerPauseCounts: {},
    playerPausePoolRemainingMs: {},
    turnHistory: [],
    hostPlayerId: '',
    firstPlayerIndex: 0,
  };
}

export function initializePauseBudgets(
  state: GameState,
  playerIds: string[],
): GameState {
  const counts: Record<string, number> = {};
  const pools: Record<string, number> = {};

  for (const id of playerIds) {
    counts[id] = state.settings.pauseCountPerPlayer;
    pools[id] = state.settings.pausePoolSecondsPerPlayer * 1000;
  }

  return {
    ...state,
    playerPauseCounts: counts,
    playerPausePoolRemainingMs: pools,
  };
}

export function getActivePlayerId(state: GameState): string | null {
  if (state.playerOrder.length === 0) {
    return null;
  }

  return state.playerOrder[state.currentTurnIndex] ?? null;
}

export function getPausedByPlayerId(state: GameState): string | null {
  if (!state.isPaused || !state.pauseInitiatedBy) {
    return null;
  }

  if (state.pauseInitiatedBy === 'host') {
    return state.hostPlayerId;
  }

  return getActivePlayerId(state);
}

export function getRemainingMs(state: GameState, now = Date.now()): number {
  if (state.isPaused || state.turnStartedAt === null) {
    return state.turnRemainingMs;
  }

  const elapsed = now - state.turnStartedAt;
  return Math.max(0, state.turnRemainingMs - elapsed);
}

export function startTurn(state: GameState, now = Date.now()): GameState {
  const settings = state.settings;

  return {
    ...state,
    turnRemainingMs: settings.turnTimeSeconds * 1000,
    turnStartedAt: now,
    isPaused: false,
    pausedAt: null,
    pauseInitiatedBy: null,
  };
}

export function resetGameToLobby(state: GameState): GameState {
  const settings = state.settings;

  return {
    ...state,
    phase: 'lobby',
    currentTurnIndex: state.firstPlayerIndex,
    currentRound: 1,
    turnRemainingMs: settings.turnTimeSeconds * 1000,
    turnStartedAt: null,
    isPaused: false,
    pausedAt: null,
    pauseInitiatedBy: null,
    playerPauseCounts: {},
    playerPausePoolRemainingMs: {},
    turnHistory: [],
  };
}

export function advanceTurn(
  state: GameState,
  durationMs: number,
  now = Date.now(),
  autoSkipped = false,
): GameState {
  const activePlayerId = getActivePlayerId(state);
  const history: TurnRecord[] = activePlayerId
    ? [...state.turnHistory, { playerId: activePlayerId, durationMs, autoSkipped }]
    : state.turnHistory;

  let nextIndex = state.currentTurnIndex + 1;
  let nextRound = state.currentRound;

  if (nextIndex >= state.playerOrder.length) {
    nextIndex = 0;
    nextRound += 1;
  }

  const roundsComplete =
    state.settings.roundsEnabled && nextRound > state.settings.roundCount;

  if (roundsComplete) {
    return {
      ...state,
      phase: 'ended',
      turnHistory: history,
      turnStartedAt: null,
      isPaused: false,
      pausedAt: null,
      pauseInitiatedBy: null,
    };
  }

  return startTurn(
    {
      ...state,
      currentTurnIndex: nextIndex,
      currentRound: nextRound,
      turnHistory: history,
    },
    now,
  );
}

export function endTurnNow(state: GameState, now = Date.now()): GameState {
  const activePlayerId = getActivePlayerId(state);
  if (!activePlayerId) {
    return state;
  }

  const usedMs = state.settings.turnTimeSeconds * 1000 - getRemainingMs(state, now);
  return advanceTurn(state, Math.max(0, usedMs), now);
}

export function forfeitTurn(state: GameState, now = Date.now()): GameState {
  const activePlayerId = getActivePlayerId(state);
  if (!activePlayerId) {
    return state;
  }

  const usedMs = state.settings.turnTimeSeconds * 1000;
  return advanceTurn(state, usedMs, now, true);
}

export function pauseTurn(
  state: GameState,
  initiatedBy: 'host' | 'player',
  now = Date.now(),
): GameState {
  if (state.isPaused || state.phase !== 'playing') {
    return state;
  }

  const activePlayerId = getActivePlayerId(state);
  if (!activePlayerId) {
    return state;
  }

  const remaining = getRemainingMs(state, now);
  let nextState: GameState = {
    ...state,
    turnRemainingMs: remaining,
    turnStartedAt: null,
    isPaused: true,
    pausedAt: now,
    pauseInitiatedBy: initiatedBy,
  };

  if (initiatedBy === 'player' && state.settings.pausesEnabled) {
    if (state.settings.pauseModel === 'count') {
      const remainingPauses = state.playerPauseCounts[activePlayerId] ?? 0;
      if (remainingPauses <= 0) {
        return state;
      }

      nextState = {
        ...nextState,
        playerPauseCounts: {
          ...state.playerPauseCounts,
          [activePlayerId]: remainingPauses - 1,
        },
      };
    }
  }

  return nextState;
}

export function resumeTurn(state: GameState, now = Date.now()): GameState {
  if (!state.isPaused || state.phase !== 'playing') {
    return state;
  }

  return {
    ...state,
    turnStartedAt: now,
    isPaused: false,
    pausedAt: null,
    pauseInitiatedBy: null,
  };
}

export function tickPausePool(state: GameState, now = Date.now()): GameState {
  if (!state.isPaused || state.pauseInitiatedBy !== 'player' || state.settings.pauseModel !== 'pool') {
    return state;
  }

  const activePlayerId = getActivePlayerId(state);
  if (!activePlayerId || !state.pausedAt) {
    return state;
  }

  const elapsed = now - state.pausedAt;
  const remainingPool = (state.playerPausePoolRemainingMs[activePlayerId] ?? 0) - elapsed;

  if (remainingPool <= 0) {
    return resumeTurn(
      {
        ...state,
        playerPausePoolRemainingMs: {
          ...state.playerPausePoolRemainingMs,
          [activePlayerId]: 0,
        },
      },
      now,
    );
  }

  return {
    ...state,
    pausedAt: now,
    playerPausePoolRemainingMs: {
      ...state.playerPausePoolRemainingMs,
      [activePlayerId]: remainingPool,
    },
  };
}

export function promoteNextHost(state: GameState, departedHostId: string): GameState {
  const order = state.playerOrder;
  const hostIndex = order.indexOf(departedHostId);
  if (hostIndex === -1 || order.length <= 1) {
    return state;
  }

  const nextHostId = order[(hostIndex + 1) % order.length];
  return {
    ...state,
    hostPlayerId: nextHostId,
  };
}

export function canPlayerPause(state: GameState, playerId: string): boolean {
  if (!state.settings.pausesEnabled || state.phase !== 'playing') {
    return false;
  }

  const activePlayerId = getActivePlayerId(state);
  if (playerId !== activePlayerId) {
    return false;
  }

  if (state.settings.pauseModel === 'count') {
    return (state.playerPauseCounts[playerId] ?? 0) > 0;
  }

  return (state.playerPausePoolRemainingMs[playerId] ?? 0) > 0;
}

export function computePlayerStats(
  state: GameState,
  players: PlayerPresence[],
): PlayerStats[] {
  const byPlayer = new Map<string, TurnRecord[]>();

  for (const record of state.turnHistory) {
    const existing = byPlayer.get(record.playerId) ?? [];
    existing.push(record);
    byPlayer.set(record.playerId, existing);
  }

  return state.playerOrder.map((playerId) => {
    const records = byPlayer.get(playerId) ?? [];
    const durations = records.map((record) => record.durationMs);
    const name = players.find((p) => p.playerId === playerId)?.name ?? 'Player';
    const total = durations.reduce((sum, value) => sum + value, 0);

    return {
      playerId,
      name,
      averageTurnMs: durations.length ? total / durations.length : 0,
      fastestTurnMs: durations.length ? Math.min(...durations) : null,
      slowestTurnMs: durations.length ? Math.max(...durations) : null,
      totalTimeMs: total,
      turnCount: durations.length,
      autoSkipCount: records.filter((record) => record.autoSkipped).length,
    };
  });
}

export function getLastTurnForPlayer(
  turnHistory: TurnRecord[],
  playerId: string,
): TurnRecord | undefined {
  for (let index = turnHistory.length - 1; index >= 0; index -= 1) {
    const record = turnHistory[index];
    if (record.playerId === playerId) {
      return record;
    }
  }

  return undefined;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function mergePresencePlayers(
  players: PlayerPresence[],
  playerId: string,
  name: string,
): PlayerPresence[] {
  const existing = players.find((player) => player.playerId === playerId);
  if (existing) {
    return players.map((player) =>
      player.playerId === playerId ? { ...player, name } : player,
    );
  }

  return [...players, { playerId, name, joinedAt: Date.now() }];
}
