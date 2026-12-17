export type PauseModel = 'count' | 'pool';

export type GamePhase = 'lobby' | 'playing' | 'ended';

export type GameSettings = {
  turnTimeSeconds: number;
  roundsEnabled: boolean;
  roundCount: number;
  pausesEnabled: boolean;
  pauseModel: PauseModel;
  pauseCountPerPlayer: number;
  pausePoolSecondsPerPlayer: number;
  lowTimeWarningSeconds: number;
};

export type TurnRecord = {
  playerId: string;
  durationMs: number;
  autoSkipped?: boolean;
};

export type GameState = {
  phase: GamePhase;
  settings: GameSettings;
  playerOrder: string[];
  currentTurnIndex: number;
  currentRound: number;
  turnRemainingMs: number;
  turnStartedAt: number | null;
  isPaused: boolean;
  pausedAt: number | null;
  pauseInitiatedBy: 'host' | 'player' | null;
  playerPauseCounts: Record<string, number>;
  playerPausePoolRemainingMs: Record<string, number>;
  turnHistory: TurnRecord[];
  hostPlayerId: string;
  firstPlayerIndex: number;
};

export type PlayerPresence = {
  playerId: string;
  name: string;
  joinedAt: number;
};

export type BroadcastEvent =
  | { type: 'state'; payload: GameState }
  | { type: 'request_end_turn'; payload: { playerId: string } }
  | { type: 'request_pause'; payload: { playerId: string; initiatedBy: 'host' | 'player' } }
  | { type: 'request_resume'; payload: { playerId: string } }
  | { type: 'request_start'; payload: { playerId: string } }
  | { type: 'request_game_over'; payload: { playerId: string } }
  | { type: 'request_settings'; payload: { playerId: string; settings: GameSettings } }
  | { type: 'request_reorder'; payload: { playerId: string; playerOrder: string[]; firstPlayerIndex: number } }
  | { type: 'request_play_again'; payload: { playerId: string } };

export type PlayerStats = {
  playerId: string;
  name: string;
  averageTurnMs: number;
  fastestTurnMs: number | null;
  slowestTurnMs: number | null;
  totalTimeMs: number;
  turnCount: number;
  autoSkipCount: number;
};
