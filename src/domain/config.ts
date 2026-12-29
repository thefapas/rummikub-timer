import type { GameState } from './game'
import type { Player } from './players'

export interface Config {
  turnSeconds: number
  /** Number of games (rounds) played before the overall winner is declared. */
  rounds: number
  keepAwake: boolean
}

export const TURN_OPTIONS: { seconds: number; label: string }[] = [
  { seconds: 30, label: '30 segundos' },
  { seconds: 60, label: '1 minuto' },
  { seconds: 90, label: '1 minuto 30 s' },
  { seconds: 120, label: '2 minutos' },
  { seconds: 180, label: '3 minutos' },
  { seconds: 300, label: '5 minutos' },
]

export const MAX_ROUNDS = 10

export const ROUND_OPTIONS: { rounds: number; label: string }[] = Array.from(
  { length: MAX_ROUNDS },
  (_, i) => ({ rounds: i + 1, label: i === 0 ? '1 partida' : `${i + 1} partidas` }),
)

export const DEFAULT_CONFIG: Config = { turnSeconds: 60, rounds: 3, keepAwake: true }

/** Fills in options missing from configs saved by older versions. */
export function withDefaults(config: Config): Config {
  return { ...DEFAULT_CONFIG, ...config }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

export function isConfig(v: unknown): v is Config {
  return (
    isObject(v) &&
    typeof v.turnSeconds === 'number' &&
    TURN_OPTIONS.some((o) => o.seconds === v.turnSeconds) &&
    // `rounds` is optional so configs saved before it existed still load.
    (v.rounds === undefined ||
      (typeof v.rounds === 'number' && ROUND_OPTIONS.some((o) => o.rounds === v.rounds))) &&
    typeof v.keepAwake === 'boolean'
  )
}

function isPlayer(v: unknown): v is Player {
  return (
    isObject(v) &&
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.colorIndex === 'number'
  )
}

export function isPlayers(v: unknown): v is Player[] {
  return Array.isArray(v) && v.every(isPlayer)
}

function isRoundResult(v: unknown, playerCount: number): boolean {
  return (
    isObject(v) &&
    typeof v.winnerIndex === 'number' &&
    v.winnerIndex >= 0 &&
    v.winnerIndex < playerCount &&
    Array.isArray(v.points) &&
    v.points.length === playerCount &&
    v.points.every((p) => typeof p === 'number')
  )
}

export function isGameState(v: unknown): v is GameState {
  return (
    isObject(v) &&
    isPlayers(v.players) &&
    v.players.length >= 2 &&
    typeof v.turnMs === 'number' &&
    typeof v.currentIndex === 'number' &&
    v.currentIndex >= 0 &&
    v.currentIndex < v.players.length &&
    typeof v.turn === 'number' &&
    typeof v.remainingMs === 'number' &&
    typeof v.paused === 'boolean' &&
    Array.isArray(v.history) &&
    v.history.every((i) => typeof i === 'number') &&
    typeof v.rounds === 'number' &&
    Number.isInteger(v.rounds) &&
    v.rounds >= 1 &&
    typeof v.round === 'number' &&
    Number.isInteger(v.round) &&
    v.round >= 1 &&
    v.round <= v.rounds &&
    (v.phase === 'playing' || v.phase === 'roundOver' || v.phase === 'finished') &&
    Array.isArray(v.results) &&
    v.results.every((r) => isRoundResult(r, (v.players as Player[]).length))
  )
}
