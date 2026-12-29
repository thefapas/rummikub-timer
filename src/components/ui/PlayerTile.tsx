import { initialOf, PLAYER_COLORS, type Player } from '../../domain/players'

const sizes = {
  sm: 'h-11 w-8 rounded-md text-lg gap-1 [--edge:2px]',
  md: 'h-14 w-11 rounded-lg text-2xl gap-1 [--edge:3px]',
  lg: 'h-20 w-16 rounded-xl text-4xl gap-1.5 [--edge:4px]',
  /** Sized from the --th custom property (set by a parent, usually in container units). */
  fluid:
    'h-[var(--th)] w-[calc(var(--th)*0.75)] rounded-xl text-[length:calc(var(--th)*0.5)] gap-[calc(var(--th)*0.07)] [--edge:calc(var(--th)*0.05)]',
} as const

const dots = { sm: 'size-1.5', md: 'size-2', lg: 'size-3', fluid: 'size-[calc(var(--th)*0.14)]' } as const

interface Props {
  player: Pick<Player, 'name' | 'colorIndex'>
  size?: keyof typeof sizes
  raised?: boolean
  dim?: boolean
  className?: string
}

/** An upright tile: the player's initial as the "number", with a color dot as the mark. */
export function PlayerTile({ player, size = 'md', raised, dim, className = '' }: Props) {
  const color = `var(--pc-${PLAYER_COLORS[player.colorIndex % PLAYER_COLORS.length]})`
  return (
    <span
      aria-hidden="true"
      style={{ color }}
      className={`tile tile-ivory inline-flex shrink-0 flex-col items-center justify-center font-display font-bold leading-none ${sizes[size]} ${raised ? '-translate-y-1' : ''} ${dim ? 'opacity-70' : ''} ${className}`}
    >
      {initialOf(player.name)}
      <span className={`rounded-full ${dots[size]}`} style={{ background: color }} />
    </span>
  )
}
