import { ArrowRight, Home, Trophy } from 'lucide-react'
import { formatPoints, leaders, totals, type GameState } from '../../domain/game'
import { Button } from '../ui/Button'
import { PlayerTile } from '../ui/PlayerTile'

interface Props {
  state: GameState
  onNextRound: () => void
  onExit: () => void
}

/** Scoreboard shown between rounds and, with the overall winner, at the end of the game. */
export function RoundSummary({ state, onNextRound, onExit }: Props) {
  const finished = state.phase === 'finished'
  const sums = totals(state)
  const best = Math.max(...sums)
  const top = leaders(state)
  const roundWinner = state.players[state.results[state.results.length - 1].winnerIndex]

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <section className="tile min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
        <div className="mb-4 text-center">
          <Trophy size={32} className="mx-auto mb-2" aria-hidden="true" />
          {finished ? (
            <>
              <h2 className="font-display text-2xl font-bold">
                {top.length === 1 ? `¡Ganó ${top[0].name}!` : `Empate entre ${top.map((p) => p.name).join(', ')}`}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {best} {Math.abs(best) === 1 ? 'punto' : 'puntos'} tras {state.rounds}{' '}
                {state.rounds === 1 ? 'partida' : 'partidas'}
              </p>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold">Partida {state.round} terminada</h2>
              <p className="mt-1 text-sm text-muted">Rummi de {roundWinner.name}</p>
            </>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-xs text-muted uppercase">
                <th scope="col" className="sticky left-0 bg-tile py-2 pr-3 text-left font-semibold">
                  Jugador
                </th>
                {state.results.map((_, r) => (
                  <th key={r} scope="col" className="px-2 py-2 text-right font-semibold">
                    P{r + 1}
                  </th>
                ))}
                <th scope="col" className="py-2 pl-3 text-right font-semibold">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {state.players.map((p, i) => (
                <tr key={p.id} className={sums[i] === best ? 'font-bold' : ''}>
                  <th scope="row" className="sticky left-0 border-t border-line bg-tile py-2 pr-3 text-left font-[inherit]">
                    <span className="flex items-center gap-2">
                      <PlayerTile player={p} size="sm" />
                      <span className="max-w-24 truncate">{p.name}</span>
                    </span>
                  </th>
                  {state.results.map((res, r) => (
                    <td
                      key={r}
                      className={`border-t border-line px-2 py-2 text-right tabular-nums ${res.winnerIndex === i ? 'font-bold' : 'text-muted'}`}
                    >
                      {formatPoints(res.points[i])}
                    </td>
                  ))}
                  <td className="border-t border-line py-2 pl-3 text-right text-base tabular-nums">
                    {formatPoints(sums[i])}
                    {finished && sums[i] === best && <span className="sr-only"> (ganador)</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {finished ? (
        <Button variant="primary" block className="shrink-0" onClick={onExit}>
          <Home size={20} /> Volver al inicio
        </Button>
      ) : (
        <Button variant="primary" block className="shrink-0" onClick={onNextRound}>
          Iniciar partida {state.round + 1} <ArrowRight size={20} />
        </Button>
      )}
    </div>
  )
}
