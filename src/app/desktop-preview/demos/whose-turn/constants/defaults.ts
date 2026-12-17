import type { GameSettings } from '../types/game';

export const DEFAULT_SETTINGS: GameSettings = {
  turnTimeSeconds: 60,
  roundsEnabled: false,
  roundCount: 3,
  pausesEnabled: false,
  pauseModel: 'count',
  pauseCountPerPlayer: 2,
  pausePoolSecondsPerPlayer: 60,
  lowTimeWarningSeconds: 10,
};

export const MAX_PLAYERS = 12;
export const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
export const LOW_TIME_WARNING_SECONDS = 10;

export const ADJECTIVES = [
  'brave', 'calm', 'clever', 'cosmic', 'eager', 'gentle', 'happy', 'jolly',
  'lucky', 'merry', 'noble', 'quick', 'sunny', 'witty', 'zesty', 'bold',
  'bright', 'crisp', 'daring', 'fancy', 'golden', 'mighty', 'peppy', 'snappy',
];

export const ANIMALS = [
  'otter', 'panda', 'tiger', 'eagle', 'fox', 'koala', 'llama', 'moose',
  'whale', 'zebra', 'badger', 'beaver', 'falcon', 'gecko', 'heron', 'iguana',
  'jaguar', 'lemur', 'narwhal', 'ocelot', 'quail', 'rabbit', 'salmon', 'toucan',
];
