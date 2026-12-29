import { useState, type FormEvent } from 'react'
import type { Player } from '../../domain/players'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { PlayerTile } from '../ui/PlayerTile'

interface Props {
  open: boolean
  players: Player[]
  winnerIndex: number
  onCancel: () => void
  /** Leftover tile sums aligned with `players` (the winner's entry is 0). */
  onConfirm: (penalties: number[]) => void
}

export function RummiDialog({ open, players, winnerIndex, onCancel, onConfirm }: Props) {
  const winner = players[winnerIndex]
  return (
    <Dialog open={open} onClose={onCancel} title={`¡Rummi de ${winner.name}!`}>
      {/* Mounted only while open so the inputs start empty every time. */}
      {open && (
        <PenaltiesForm players={players} winnerIndex={winnerIndex} onCancel={onCancel} onConfirm={onConfirm} />
      )}
    </Dialog>
  )
}

type FormProps = Omit<Props, 'open'>

function PenaltiesForm({ players, winnerIndex, onCancel, onConfirm }: FormProps) {
  const [values, setValues] = useState<Record<string, string>>({})
  const winner = players[winnerIndex]

  const penalties = players.map((p, i) => (i === winnerIndex ? 0 : Number(values[p.id] || 0)))
  const gain = penalties.reduce((a, b) => a + b, 0)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onConfirm(penalties)
  }

  return (
    <form onSubmit={submit}>
      <p className="mb-4 text-[15px] text-muted">
        Anota la suma de las fichas que le quedan a cada jugador (comodín = 30).
      </p>
      <ul className="mb-4 space-y-3">
        {players.map((p, i) =>
          i === winnerIndex ? null : (
            <li key={p.id} className="flex items-center gap-3">
              <PlayerTile player={p} size="sm" />
              <label htmlFor={`pen-${p.id}`} className="min-w-0 flex-1 truncate font-semibold">
                {p.name}
                <span className="sr-only"> — puntos en mano</span>
              </label>
              <input
                id={`pen-${p.id}`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={3}
                placeholder="0"
                value={values[p.id] ?? ''}
                onChange={(e) => setValues({ ...values, [p.id]: e.target.value.replace(/\D/g, '') })}
                className="min-h-12 w-24 rounded-xl border border-line bg-field px-4 text-right text-base focus:border-ink focus:outline-none"
              />
            </li>
          ),
        )}
      </ul>
      <p className="mb-5 rounded-xl bg-field px-4 py-3 text-sm text-muted">
        {winner.name} suma <b className="text-ink">+{gain}</b>
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Button onClick={onCancel}>Cancelar</Button>
        <Button type="submit" variant="primary">
          Anotar partida
        </Button>
      </div>
    </form>
  )
}
