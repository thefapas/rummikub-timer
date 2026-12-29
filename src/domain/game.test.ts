import {
  createGame,
  currentPlayer,
  formatClock,
  formatPoints,
  gameReducer,
  leaders,
  totals,
  upcomingPlayers,
  type GameAction,
} from './game'
import type { Player } from './players'

const players: Player[] = ['Ana', 'Beto', 'Carla'].map((name, i) => ({
  id: name,
  name,
  colorIndex: i,
}))

describe('createGame', () => {
  it('starts on the first player with a full clock', () => {
    const g = createGame(players, 60, 3)
    expect(currentPlayer(g).name).toBe('Ana')
    expect(g.turn).toBe(1)
    expect(g.remainingMs).toBe(60_000)
    expect(g.paused).toBe(false)
  })

  it('requires at least two players', () => {
    expect(() => createGame(players.slice(0, 1), 60, 3)).toThrow()
  })
})

describe('gameReducer', () => {
  it('advances to the next player and wraps around', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'next' })
    expect(currentPlayer(g).name).toBe('Beto')
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    expect(currentPlayer(g).name).toBe('Ana')
    expect(g.turn).toBe(4)
  })

  it('resets the clock and unpauses on next', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'sync', remainingMs: 12_000 })
    g = gameReducer(g, { type: 'pause' })
    g = gameReducer(g, { type: 'next' })
    expect(g.remainingMs).toBe(60_000)
    expect(g.paused).toBe(false)
  })

  it('undo returns to the previous player with a fresh clock', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'sync', remainingMs: 5_000 })
    g = gameReducer(g, { type: 'undo' })
    expect(currentPlayer(g).name).toBe('Ana')
    expect(g.turn).toBe(1)
    expect(g.remainingMs).toBe(60_000)
  })

  it('undo wraps back past the first player', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'undo' })
    expect(currentPlayer(g).name).toBe('Carla')
  })

  it('undo is a no-op on the first turn', () => {
    const g = createGame(players, 60, 3)
    expect(gameReducer(g, { type: 'undo' })).toBe(g)
  })

  it('pause freezes sync; resume re-enables it', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'pause' })
    g = gameReducer(g, { type: 'sync', remainingMs: 1_000 })
    expect(g.remainingMs).toBe(60_000)
    g = gameReducer(g, { type: 'resume' })
    g = gameReducer(g, { type: 'sync', remainingMs: 1_000 })
    expect(g.remainingMs).toBe(1_000)
  })

  it('clamps sync between 0 and the turn length', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'sync', remainingMs: -50 })
    expect(g.remainingMs).toBe(0)
    g = gameReducer(g, { type: 'sync', remainingMs: 999_999 })
    expect(g.remainingMs).toBe(60_000)
  })
})

describe('rounds and scoring', () => {
  it('scores a rummi with the official rule (winner gains the losers\' tiles)', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'rummi', penalties: [0, 12, 30] })
    expect(g.results).toEqual([{ winnerIndex: 0, points: [42, -12, -30] }])
    expect(totals(g)).toEqual([42, -12, -30])
    expect(g.phase).toBe('roundOver')
    expect(g.paused).toBe(true)
  })

  it('ignores the winner\'s own entry and sanitizes invalid penalties', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'rummi', penalties: [99, -5, 7.6] })
    expect(g.results[0].points).toEqual([8, 0, -8])
    g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'rummi', penalties: [0, NaN, 10] })
    expect(g.results[0].points).toEqual([10, 0, -10])
  })

  it('the player on turn wins', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'rummi', penalties: [10, 0, 20] })
    expect(g.results[0]).toEqual({ winnerIndex: 1, points: [-10, 30, -20] })
  })

  it('nextRound rotates the starting player and resets the turn state', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'rummi', penalties: [1, 1, 1] })
    g = gameReducer(g, { type: 'nextRound' })
    expect(g.round).toBe(2)
    expect(currentPlayer(g).name).toBe('Beto')
    expect(g.turn).toBe(1)
    expect(g.history).toEqual([])
    expect(g.remainingMs).toBe(60_000)
    expect(g.paused).toBe(false)
    expect(g.phase).toBe('playing')
    g = gameReducer(g, { type: 'rummi', penalties: [1, 1, 1] })
    g = gameReducer(g, { type: 'nextRound' })
    expect(currentPlayer(g).name).toBe('Carla')
    g = gameReducer(g, { type: 'rummi', penalties: [1, 1, 1] })
    expect(g.phase).toBe('finished')
  })

  it('the starting player wraps around after the last seat', () => {
    let g = createGame(players, 60, 4)
    for (let i = 0; i < 3; i++) {
      g = gameReducer(g, { type: 'rummi', penalties: [1, 1, 1] })
      g = gameReducer(g, { type: 'nextRound' })
    }
    expect(g.round).toBe(4)
    expect(currentPlayer(g).name).toBe('Ana')
  })

  it('finishes straight away in a single-round game', () => {
    let g = createGame(players, 60, 1)
    g = gameReducer(g, { type: 'rummi', penalties: [0, 5, 5] })
    expect(g.phase).toBe('finished')
    expect(gameReducer(g, { type: 'nextRound' })).toBe(g)
  })

  it('ignores turn actions once the round is over', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'rummi', penalties: [0, 5, 5] })
    const actions: GameAction[] = [
      { type: 'next' },
      { type: 'undo' },
      { type: 'resume' },
      { type: 'rummi', penalties: [0, 9, 9] },
    ]
    for (const action of actions) {
      expect(gameReducer(g, action)).toBe(g)
    }
  })

  it('nextRound is a no-op while playing', () => {
    const g = createGame(players, 60, 3)
    expect(gameReducer(g, { type: 'nextRound' })).toBe(g)
  })

  it('leaders returns the top scorer, or everyone tied', () => {
    let g = createGame(players, 60, 3)
    g = gameReducer(g, { type: 'rummi', penalties: [0, 10, 10] })
    expect(leaders(g).map((p) => p.name)).toEqual(['Ana'])
    g = gameReducer(g, { type: 'nextRound' })
    g = gameReducer(g, { type: 'rummi', penalties: [20, 0, 0] }) // Beto +20, Ana -20
    expect(totals(g)).toEqual([0, 10, -10])
    expect(leaders(g).map((p) => p.name)).toEqual(['Beto'])
  })

  it('leaders reports a tie', () => {
    let g = createGame(players, 60, 2)
    g = gameReducer(g, { type: 'rummi', penalties: [0, 10, 0] }) // Ana +10, Beto -10
    g = gameReducer(g, { type: 'nextRound' })
    g = gameReducer(g, { type: 'rummi', penalties: [10, 0, 0] }) // Beto +10, Ana -10
    expect(totals(g)).toEqual([0, 0, 0])
    expect(leaders(g).map((p) => p.name)).toEqual(['Ana', 'Beto', 'Carla'])
  })

  it('rejects a game with no rounds', () => {
    expect(() => createGame(players, 60, 0)).toThrow()
  })
})

describe('helpers', () => {
  it('lists upcoming players in turn order', () => {
    let g = createGame(players, 60, 3)
    expect(upcomingPlayers(g).map((p) => p.name)).toEqual(['Beto', 'Carla'])
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    expect(upcomingPlayers(g).map((p) => p.name)).toEqual(['Ana', 'Beto'])
  })

  it('formats signed points', () => {
    expect(formatPoints(42)).toBe('+42')
    expect(formatPoints(-12)).toBe('\u221212')
    expect(formatPoints(0)).toBe('0')
  })

  it('formats the clock rounding up partial seconds', () => {
    expect(formatClock(60_000)).toBe('01:00')
    expect(formatClock(42_100)).toBe('00:43')
    expect(formatClock(0)).toBe('00:00')
  })
})
