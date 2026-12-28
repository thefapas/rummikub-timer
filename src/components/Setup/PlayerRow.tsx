import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, X } from 'lucide-react'
import type { Player } from '../../domain/players'
import { PlayerTile } from '../ui/PlayerTile'

interface Props {
  player: Player
  onRemove: (id: string) => void
}

export function PlayerRow({ player, onRemove }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: player.id })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-2 rounded-2xl border border-line bg-field py-2 pr-2 pl-1 ${isDragging ? 'relative z-10 shadow-xl' : ''}`}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label={`Mover a ${player.name}`}
        className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={22} />
      </button>
      <PlayerTile player={player} size="sm" />
      <span className="min-w-0 flex-1 truncate pl-1 font-display text-lg font-semibold">{player.name}</span>
      <button
        type="button"
        aria-label={`Quitar a ${player.name}`}
        onClick={() => onRemove(player.id)}
        className="grid size-11 shrink-0 place-items-center rounded-lg text-danger"
      >
        <X size={22} />
      </button>
    </li>
  )
}
