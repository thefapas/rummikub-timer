import type { Player } from './players'

export type Phase = 'playing' | 'roundOver' | 'finished'

/** Points scored in one finished round, aligned with `GameState.players`. */
export interface RoundResult {
  winnerIndex: number
  points: number[]
}

export interface GameState {
  players: Player[]
  turnMs: number
  currentIndex: number
  /** 1-based turn counter within the current round. */
  turn: number
  remainingMs: number
  paused: boolean
  /** Player indexes of previous turns in this round, most recent last (used by undo). */
  history: number[]
  /** Total rounds to play. */
  rounds: number
  /** 1-based number of the round in progress (or just finished). */
  round: number
  results: RoundResult[]
  phase: Phase
}

export type GameAction =
  | { type: 'next' }
  | { type: 'undo' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'sync'; remainingMs: number }
  /** The current player went out. `penalties` holds each player's leftover tile sum (winner's entry ignored). */
  | { type: 'rummi'; penalties: number[] }
  | { type: 'nextRound' }

export function createGame(players: Player[], turnSeconds: number, rounds: number): GameState {
  if (players.length < 2) throw new Error('Se necesitan al menos 2 jugadores')
  if (!Number.isInteger(rounds) || rounds < 1) throw new Error('Se necesita al menos 1 partida')
  const turnMs = turnSeconds * 1000
  return {
    players,
    turnMs,
    currentIndex: 0,
    turn: 1,
    remainingMs: turnMs,
    paused: false,
    history: [],
    rounds,
    round: 1,
    results: [],
    phase: 'playing',
  }
}

const sanitizePenalty = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0)

/** Official scoring: losers lose their tile sum, the winner gains the sum of all of them. */
export function scoreRound(winnerIndex: number, penalties: number[], playerCount: number): RoundResult {
  const losses = Array.from({ length: playerCount }, (_, i) =>
    i === winnerIndex ? 0 : sanitizePenalty(penalties[i] ?? 0),
  )
  const gain = losses.reduce((a, b) => a + b, 0)
  return { winnerIndex, points: losses.map((l, i) => (i === winnerIndex ? gain : 0 - l)) }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'nextRound') {
    if (state.phase !== 'roundOver') return state
    return {
      ...state,
      round: state.round + 1,
      currentIndex: state.round % state.players.length,
      turn: 1,
      remainingMs: state.turnMs,
      paused: false,
      history: [],
      phase: 'playing',
    }
  }
  if (state.phase !== 'playing') return state

  switch (action.type) {
    case 'rummi':
      return {
        ...state,
        results: [
          ...state.results,
          scoreRound(state.currentIndex, action.penalties, state.players.length),
        ],
        phase: state.round >= state.rounds ? 'finished' : 'roundOver',
        paused: true,
      }
    case 'next':
      return {
        ...state,
        currentIndex: (state.currentIndex + 1) % state.players.length,
        turn: state.turn + 1,
        remainingMs: state.turnMs,
        paused: false,
        history: [...state.history, state.currentIndex],
      }
    case 'undo': {
      if (state.history.length === 0) return state
      return {
        ...state,
        currentIndex: state.history[state.history.length - 1],
        turn: state.turn - 1,
        remainingMs: state.turnMs,
        paused: false,
        history: state.history.slice(0, -1),
      }
    }
    case 'pause':
      return state.paused ? state : { ...state, paused: true }
    case 'resume':
      return state.paused ? { ...state, paused: false } : state
    case 'sync':
      if (state.paused) return state
      return { ...state, remainingMs: Math.max(0, Math.min(action.remainingMs, state.turnMs)) }
  }
}

/** Players after the current one, in turn order (excludes the current player). */
export function upcomingPlayers(state: GameState): Player[] {
  const { players, currentIndex } = state
  return Array.from(
    { length: players.length - 1 },
    (_, i) => players[(currentIndex + 1 + i) % players.length],
  )
}

/** Running score of every player, aligned with `state.players`. */
export function totals(state: GameState): number[] {
  return state.players.map((_, i) => state.results.reduce((sum, r) => sum + r.points[i], 0))
}

/** Players with the highest total (several when tied). */
export function leaders(state: GameState): Player[] {
  const t = totals(state)
  const best = Math.max(...t)
  return state.players.filter((_, i) => t[i] === best)
}

export function currentPlayer(state: GameState): Player {
  return state.players[state.currentIndex]
}

/** Signed score for display, using a true minus sign: +42, −12, 0. */
export function formatPoints(points: number): string {
  if (points > 0) return `+${points}`
  if (points < 0) return `\u2212${-points}`
  return '0'
}

export function formatClock(ms: number): string {
  const total = Math.ceil(Math.max(0, ms) / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** 0..1 fraction of the turn still remaining. */
export function remainingFraction(state: GameState): number {
  return state.turnMs === 0 ? 0 : state.remainingMs / state.turnMs
}
