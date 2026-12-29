import type { Player } from '../../domain/players'
import { PlayerTile } from '../ui/PlayerTile'

/** Compact strip of the players after the current one; scrolls sideways at big tables. */
export function UpcomingPlayers({ players }: { players: Player[] }) {
  return (
    <section className="tile flex items-center gap-3 px-4 py-3" aria-label="Próximos jugadores">
      <h2 className="w-14 shrink-0 text-xs leading-tight font-semibold tracking-wide text-muted uppercase">
        Próximos
      </h2>
      <ol className="flex min-w-0 flex-1 items-start gap-3 overflow-x-auto px-1 pt-1.5 pb-1 [scrollbar-width:none]">
        {players.map((p, i) => (
          <li key={p.id} className="flex w-12 shrink-0 flex-col items-center gap-1 text-center">
            <PlayerTile player={p} size="sm" raised={i === 0} dim={i !== 0} />
            <span className={`w-full truncate text-xs ${i === 0 ? 'font-bold' : 'font-medium'}`}>
              {p.name}
              {i === 0 && <span className="sr-only"> (siguiente)</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
