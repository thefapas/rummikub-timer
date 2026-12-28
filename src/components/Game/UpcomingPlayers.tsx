import type { Player } from '../../domain/players'
import { PlayerTile } from '../ui/PlayerTile'

export function UpcomingPlayers({ players }: { players: Player[] }) {
  return (
    <section className="tile p-5" aria-label="Próximos jugadores">
      <h2 className="mb-4 text-center text-sm font-semibold tracking-wide text-muted uppercase">Próximos jugadores</h2>
      <ol className="flex flex-wrap items-start justify-center gap-x-4 gap-y-3">
        {players.map((p, i) => (
          <li key={p.id} className="flex w-16 flex-col items-center gap-1.5 text-center">
            <PlayerTile player={p} size="md" raised={i === 0} dim={i !== 0} />
            <span className="w-full truncate text-sm font-semibold">{p.name}</span>
            {i === 0 && <span className="-mt-1 text-xs font-bold tracking-wide uppercase">Siguiente</span>}
          </li>
        ))}
      </ol>
    </section>
  )
}
