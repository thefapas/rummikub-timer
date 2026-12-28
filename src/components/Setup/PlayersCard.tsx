import { useRef, useState, type FormEvent } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { Plus } from 'lucide-react'
import {
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  addPlayer,
  movePlayer,
  removePlayer,
  type AddPlayerError,
  type Player,
} from '../../domain/players'
import { Card } from '../ui/Card'
import { PlayerRow } from './PlayerRow'

const ERRORS: Record<AddPlayerError, string> = {
  empty: 'Escribe un nombre.',
  duplicate: 'Ya hay un jugador con ese nombre.',
  full: `Máximo ${MAX_PLAYERS} jugadores.`,
}

const announcements = (players: Player[]): Announcements => {
  const name = (id: string | number) => players.find((p) => p.id === id)?.name ?? ''
  return {
    onDragStart: ({ active }) => `Tomaste a ${name(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${name(active.id)} sobre ${name(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `${name(active.id)} movido a la posición de ${name(over.id)}.` : `${name(active.id)} soltado.`,
    onDragCancel: ({ active }) => `Movimiento de ${name(active.id)} cancelado.`,
  }
}

interface Props {
  players: Player[]
  onChange: (players: Player[]) => void
}

export function PlayersCard({ players, onChange }: Props) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = addPlayer(players, name)
    if (!result.ok) {
      setError(ERRORS[result.error])
      return
    }
    onChange(result.players)
    setName('')
    setError(null)
    inputRef.current?.focus()
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = players.findIndex((p) => p.id === active.id)
    const to = players.findIndex((p) => p.id === over.id)
    onChange(movePlayer(players, from, to))
  }

  return (
    <Card>
      <h2 className="mb-4 flex items-baseline gap-2 font-display text-2xl font-bold">
        Jugadores
        <span className="rounded-md bg-field px-2 py-0.5 text-base font-semibold text-muted">
          {players.length}
        </span>
      </h2>

      <form onSubmit={submit} className="flex gap-2" noValidate>
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError(null)
          }}
          maxLength={MAX_NAME_LENGTH}
          placeholder="Nombre del jugador"
          aria-label="Nombre del jugador"
          aria-invalid={error !== null}
          aria-describedby={error ? 'player-error' : undefined}
          autoComplete="off"
          enterKeyHint="done"
          className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-field px-4 text-base placeholder:text-muted/70 focus:border-ink focus:outline-none"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="tile tile-ink tile-btn inline-flex min-h-12 items-center gap-1.5 rounded-xl px-4 font-display font-semibold"
        >
          <Plus size={20} /> Agregar
        </button>
      </form>
      {error && (
        <p id="player-error" role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {players.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.focus()}
          className="mt-4 flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-line py-8 text-muted"
        >
          <span className="grid size-14 place-items-center rounded-xl bg-field">
            <Plus size={28} />
          </span>
          <span className="font-display text-lg font-semibold">Agrega a los jugadores</span>
          <span className="text-sm">Mínimo 2 para empezar</span>
        </button>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={onDragEnd}
          accessibility={{
            announcements: announcements(players),
            screenReaderInstructions: {
              draggable:
                'Para reordenar, presiona espacio, mueve con las flechas y presiona espacio otra vez para soltar.',
            },
          }}
        >
          <SortableContext items={players.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            <ul className="mt-4 space-y-2">
              {players.map((p) => (
                <PlayerRow key={p.id} player={p} onRemove={(id) => onChange(removePlayer(players, id))} />
              ))}
            </ul>
          </SortableContext>
          {players.length > 1 && (
            <p className="mt-3 text-center text-sm text-muted">Arrastra ⠿ para definir el orden de turnos.</p>
          )}
        </DndContext>
      )}
    </Card>
  )
}
