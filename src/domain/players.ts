export interface Player {
  id: string
  name: string
  /** Index into PLAYER_COLORS; stable when players are reordered. */
  colorIndex: number
}

export const MAX_PLAYERS = 8
export const MAX_NAME_LENGTH = 16

/** The four classic tile colors first, then extras for larger tables. */
export const PLAYER_COLORS = [
  'red',
  'blue',
  'ink',
  'amber',
  'green',
  'violet',
  'teal',
  'rose',
] as const

export type PlayerColor = (typeof PLAYER_COLORS)[number]

export type AddPlayerError = 'empty' | 'duplicate' | 'full'

export type AddPlayerResult =
  | { ok: true; players: Player[] }
  | { ok: false; error: AddPlayerError }

export function nextColorIndex(players: Player[]): number {
  const used = new Set(players.map((p) => p.colorIndex))
  for (let i = 0; i < PLAYER_COLORS.length; i++) {
    if (!used.has(i)) return i
  }
  return players.length % PLAYER_COLORS.length
}

export function addPlayer(
  players: Player[],
  rawName: string,
  id: string = crypto.randomUUID(),
): AddPlayerResult {
  const name = rawName.trim().slice(0, MAX_NAME_LENGTH)
  if (!name) return { ok: false, error: 'empty' }
  if (players.length >= MAX_PLAYERS) return { ok: false, error: 'full' }
  const lower = name.toLocaleLowerCase('es')
  if (players.some((p) => p.name.toLocaleLowerCase('es') === lower)) {
    return { ok: false, error: 'duplicate' }
  }
  return {
    ok: true,
    players: [...players, { id, name, colorIndex: nextColorIndex(players) }],
  }
}

export function removePlayer(players: Player[], id: string): Player[] {
  return players.filter((p) => p.id !== id)
}

export function movePlayer(players: Player[], from: number, to: number): Player[] {
  if (from === to || from < 0 || to < 0 || from >= players.length || to >= players.length) {
    return players
  }
  const copy = [...players]
  const [moved] = copy.splice(from, 1)
  copy.splice(to, 0, moved)
  return copy
}

export function initialOf(name: string): string {
  return name.trim().charAt(0).toLocaleUpperCase('es')
}
