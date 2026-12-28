const SEGMENTS = 20

interface Props {
  fraction: number
  tone: 'ok' | 'warn' | 'danger'
}

const toneColor = { ok: 'var(--ink)', warn: 'var(--color-warn)', danger: 'var(--color-danger)' } as const

/** A row of mini tiles that empties from the right as the turn runs out. */
export function TileProgress({ fraction, tone }: Props) {
  const filled = Math.ceil(Math.max(0, Math.min(1, fraction)) * SEGMENTS)
  return (
    <div
      role="progressbar"
      aria-label="Tiempo restante del turno"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fraction * 100)}
      className="flex h-6 gap-[3px]"
    >
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span
          key={i}
          className="flex-1 rounded-[3px] transition-colors duration-200"
          style={{ background: i < filled ? toneColor[tone] : 'var(--line)' }}
        />
      ))}
    </div>
  )
}
