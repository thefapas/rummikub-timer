import type { Player } from './players'

export interface GameState {
  players: Player[]
  turnMs: number
  currentIndex: number
  /** Global, 1-based turn counter. */
  turn: number
  remainingMs: number
  paused: boolean
  /** Player indexes of previous turns, most recent last (used by undo). */
  history: number[]
}

export type GameAction =
  | { type: 'next' }
  | { type: 'undo' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'sync'; remainingMs: number }

export function createGame(players: Player[], turnSeconds: number): GameState {
  if (players.length < 2) throw new Error('Se necesitan al menos 2 jugadores')
  const turnMs = turnSeconds * 1000
  return {
    players,
    turnMs,
    currentIndex: 0,
    turn: 1,
    remainingMs: turnMs,
    paused: false,
    history: [],
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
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

export function currentPlayer(state: GameState): Player {
  return state.players[state.currentIndex]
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
