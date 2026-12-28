import { formatClock } from '../../domain/game'

interface Props {
  remainingMs: number
  tone: 'ok' | 'warn' | 'danger'
  paused: boolean
}

const toneColor = { ok: 'var(--ink)', warn: 'var(--color-warn)', danger: 'var(--color-danger)' } as const

/** mm:ss shown as four digit tiles, like a flip clock made of Rummikub tiles. */
export function TileCountdown({ remainingMs, tone, paused }: Props) {
  const clock = formatClock(remainingMs)
  const [m1, m2, , s1, s2] = clock
  const spoken = `${Number(clock.slice(0, 2))} minutos ${Number(clock.slice(3))} segundos`

  return (
    <div
      role="timer"
      aria-label={spoken}
      className={`flex items-center justify-center gap-1.5 ${paused ? 'opacity-60' : ''} ${tone === 'danger' && !paused ? 'pulse-tile' : ''}`}
      style={{ color: toneColor[tone] }}
    >
      {[m1, m2].map((d, i) => (
        <Digit key={`m${i}`} value={d} />
      ))}
      <span aria-hidden="true" className="px-0.5 font-display text-5xl font-bold">
        :
      </span>
      {[s1, s2].map((d, i) => (
        <Digit key={`s${i}`} value={d} />
      ))}
    </div>
  )
}

function Digit({ value }: { value: string }) {
  return (
    <span
      aria-hidden="true"
      className="tile grid aspect-[3/4] w-[min(17vw,4.75rem)] place-items-center font-display text-[min(13vw,3.75rem)] leading-none font-bold tabular-nums"
    >
      {value}
    </span>
  )
}
