import { addPlayer, initialOf, MAX_PLAYERS, movePlayer, removePlayer } from './players'
import type { Player } from './players'

function add(players: Player[], name: string, id = name): Player[] {
  const r = addPlayer(players, name, id)
  if (!r.ok) throw new Error(r.error)
  return r.players
}

describe('addPlayer', () => {
  it('trims names and assigns the first free color', () => {
    const ps = add(add([], '  Ana '), 'Beto')
    expect(ps.map((p) => [p.name, p.colorIndex])).toEqual([
      ['Ana', 0],
      ['Beto', 1],
    ])
  })

  it('rejects empty and duplicate names (case-insensitive)', () => {
    const ps = add([], 'Ana')
    expect(addPlayer(ps, '   ')).toEqual({ ok: false, error: 'empty' })
    expect(addPlayer(ps, 'ana')).toEqual({ ok: false, error: 'duplicate' })
  })

  it('rejects when the table is full', () => {
    let ps: Player[] = []
    for (let i = 0; i < MAX_PLAYERS; i++) ps = add(ps, `P${i}`)
    expect(addPlayer(ps, 'Extra')).toEqual({ ok: false, error: 'full' })
  })

  it('reuses the color of a removed player', () => {
    let ps = add(add(add([], 'A'), 'B'), 'C')
    ps = removePlayer(ps, 'A')
    ps = add(ps, 'D')
    expect(ps.find((p) => p.name === 'D')?.colorIndex).toBe(0)
  })
})

describe('movePlayer', () => {
  it('reorders without mutating', () => {
    const ps = add(add(add([], 'A'), 'B'), 'C')
    const moved = movePlayer(ps, 0, 2)
    expect(moved.map((p) => p.name)).toEqual(['B', 'C', 'A'])
    expect(ps.map((p) => p.name)).toEqual(['A', 'B', 'C'])
  })

  it('ignores out-of-range moves', () => {
    const ps = add(add([], 'A'), 'B')
    expect(movePlayer(ps, 0, 5)).toBe(ps)
  })
})

it('initialOf uppercases the first letter', () => {
  expect(initialOf(' ñandú')).toBe('Ñ')
})
