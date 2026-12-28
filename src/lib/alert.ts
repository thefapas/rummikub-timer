let ctx: AudioContext | null = null

/** Call from a user gesture (e.g. tapping "Iniciar juego") so audio can play later. */
export function unlockAudio(): void {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

function tone(freq: number, startOffset: number, duration: number, volume = 0.25): void {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const t0 = ctx.currentTime + startOffset
  osc.type = 'square'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.02)
}

/** Short tick for the last seconds. */
export function playTick(): void {
  tone(880, 0, 0.08, 0.15)
}

/** Time is up: three-tone alarm plus vibration. */
export function playTimeUp(): void {
  tone(660, 0, 0.18)
  tone(660, 0.24, 0.18)
  tone(990, 0.48, 0.4)
  vibrate([200, 100, 200, 100, 400])
}

export function vibrate(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(pattern)
  }
}
