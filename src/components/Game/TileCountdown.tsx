import { formatClock } from '../../domain/game'

interface Props {
  remainingMs: number
  tone: 'ok' | 'warn' | 'danger'
  paused: boolean
}

const toneColor = { ok: 'var(--ink)', warn: 'var(--color-warn)', danger: 'var(--color-danger)' } as const

/**
 * mm:ss as four digit tiles, like a flip clock made of Rummikub tiles.
 * Sized in container units (the parent card is a size container) so it
 * shrinks to fit whatever height the screen leaves.
 */
export function TileCountdown({ remainingMs, tone, paused }: Props) {
  const clock = formatClock(remainingMs)
  const [m1, m2, , s1, s2] = clock
  const spoken = `${Number(clock.slice(0, 2))} minutos ${Number(clock.slice(3))} segundos`

  return (
    <div
      role="timer"
      aria-label={spoken}
      className={`flex items-center justify-center gap-[calc(var(--dw)*0.08)] [--dw:min(20cqw,22cqh)] ${paused ? 'opacity-60' : ''} ${tone === 'danger' && !paused ? 'pulse-tile' : ''}`}
      style={{ color: toneColor[tone] }}
    >
      <Digit value={m1} />
      <Digit value={m2} />
      <span aria-hidden="true" className="font-display font-bold" style={{ fontSize: 'calc(var(--dw) * 0.7)' }}>
        :
      </span>
      <Digit value={s1} />
      <Digit value={s2} />
    </div>
  )
}

function Digit({ value }: { value: string }) {
  return (
    <span
      aria-hidden="true"
      className="tile grid aspect-[3/4] w-[var(--dw)] place-items-center font-display leading-none font-bold tabular-nums"
      style={{ fontSize: 'calc(var(--dw) * 0.78)' }}
    >
      {value}
    </span>
  )
}
