import { createGame, currentPlayer, formatClock, gameReducer, upcomingPlayers } from './game'
import type { Player } from './players'

const players: Player[] = ['Ana', 'Beto', 'Carla'].map((name, i) => ({
  id: name,
  name,
  colorIndex: i,
}))

describe('createGame', () => {
  it('starts on the first player with a full clock', () => {
    const g = createGame(players, 60)
    expect(currentPlayer(g).name).toBe('Ana')
    expect(g.turn).toBe(1)
    expect(g.remainingMs).toBe(60_000)
    expect(g.paused).toBe(false)
  })

  it('requires at least two players', () => {
    expect(() => createGame(players.slice(0, 1), 60)).toThrow()
  })
})

describe('gameReducer', () => {
  it('advances to the next player and wraps around', () => {
    let g = createGame(players, 60)
    g = gameReducer(g, { type: 'next' })
    expect(currentPlayer(g).name).toBe('Beto')
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    expect(currentPlayer(g).name).toBe('Ana')
    expect(g.turn).toBe(4)
  })

  it('resets the clock and unpauses on next', () => {
    let g = createGame(players, 60)
    g = gameReducer(g, { type: 'sync', remainingMs: 12_000 })
    g = gameReducer(g, { type: 'pause' })
    g = gameReducer(g, { type: 'next' })
    expect(g.remainingMs).toBe(60_000)
    expect(g.paused).toBe(false)
  })

  it('undo returns to the previous player with a fresh clock', () => {
    let g = createGame(players, 60)
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'sync', remainingMs: 5_000 })
    g = gameReducer(g, { type: 'undo' })
    expect(currentPlayer(g).name).toBe('Ana')
    expect(g.turn).toBe(1)
    expect(g.remainingMs).toBe(60_000)
  })

  it('undo wraps back past the first player', () => {
    let g = createGame(players, 60)
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'undo' })
    expect(currentPlayer(g).name).toBe('Carla')
  })

  it('undo is a no-op on the first turn', () => {
    const g = createGame(players, 60)
    expect(gameReducer(g, { type: 'undo' })).toBe(g)
  })

  it('pause freezes sync; resume re-enables it', () => {
    let g = createGame(players, 60)
    g = gameReducer(g, { type: 'pause' })
    g = gameReducer(g, { type: 'sync', remainingMs: 1_000 })
    expect(g.remainingMs).toBe(60_000)
    g = gameReducer(g, { type: 'resume' })
    g = gameReducer(g, { type: 'sync', remainingMs: 1_000 })
    expect(g.remainingMs).toBe(1_000)
  })

  it('clamps sync between 0 and the turn length', () => {
    let g = createGame(players, 60)
    g = gameReducer(g, { type: 'sync', remainingMs: -50 })
    expect(g.remainingMs).toBe(0)
    g = gameReducer(g, { type: 'sync', remainingMs: 999_999 })
    expect(g.remainingMs).toBe(60_000)
  })
})

describe('helpers', () => {
  it('lists upcoming players in turn order', () => {
    let g = createGame(players, 60)
    expect(upcomingPlayers(g).map((p) => p.name)).toEqual(['Beto', 'Carla'])
    g = gameReducer(g, { type: 'next' })
    g = gameReducer(g, { type: 'next' })
    expect(upcomingPlayers(g).map((p) => p.name)).toEqual(['Ana', 'Beto'])
  })

  it('formats the clock rounding up partial seconds', () => {
    expect(formatClock(60_000)).toBe('01:00')
    expect(formatClock(42_100)).toBe('00:43')
    expect(formatClock(0)).toBe('00:00')
  })
})
