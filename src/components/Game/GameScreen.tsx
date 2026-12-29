import { useEffect, useReducer, useRef, useState } from 'react'
import { Pause, Play, SkipForward, Trophy, Undo2, Users, X } from 'lucide-react'
import {
  currentPlayer,
  gameReducer,
  remainingFraction,
  upcomingPlayers,
  type GameState,
} from '../../domain/game'
import { useTurnTimer } from '../../hooks/useTurnTimer'
import { useWakeLock } from '../../hooks/useWakeLock'
import { playTick, playTimeUp, unlockAudio } from '../../lib/alert'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { IconButton } from '../ui/IconButton'
import { PlayerTile } from '../ui/PlayerTile'
import { RoundSummary } from './RoundSummary'
import { RummiDialog } from './RummiDialog'
import { TileCountdown } from './TileCountdown'
import { TileProgress } from './TileProgress'
import { UpcomingPlayers } from './UpcomingPlayers'

interface Props {
  initial: GameState
  keepAwake: boolean
  onPersist: (state: GameState) => void
  onExit: () => void
}

export function GameScreen({ initial, keepAwake, onPersist, onExit }: Props) {
  const [state, dispatch] = useReducer(gameReducer, initial)
  const [confirmExit, setConfirmExit] = useState(false)
  const [rummiOpen, setRummiOpen] = useState(false)
  // Remembers whether opening the Rummi dialog is what paused the clock.
  const pausedByDialog = useRef(false)

  useTurnTimer(state, dispatch)
  useWakeLock(keepAwake && !state.paused)

  const playing = state.phase === 'playing'
  const player = currentPlayer(state)
  const upcoming = upcomingPlayers(state)
  const fraction = remainingFraction(state)
  const tone = fraction < 0.1 ? 'danger' : fraction < 0.25 ? 'warn' : 'ok'
  const secondsLeft = Math.ceil(state.remainingMs / 1000)

  // Persist about once a second (and on every turn/pause change) so a reload can resume.
  useEffect(() => {
    onPersist(state)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally keyed to coarse changes
  }, [secondsLeft, state.paused, state.turn, state.currentIndex, state.phase, state.round])

  // Ticks during the last three seconds.
  const prevSeconds = useRef(secondsLeft)
  useEffect(() => {
    if (!state.paused && secondsLeft < prevSeconds.current && secondsLeft >= 1 && secondsLeft <= 3) {
      playTick()
    }
    prevSeconds.current = secondsLeft
  }, [secondsLeft, state.paused])

  // Time's up: alarm and pass the turn.
  useEffect(() => {
    if (!state.paused && state.remainingMs <= 0) {
      playTimeUp()
      dispatch({ type: 'next' })
    }
  }, [state.paused, state.remainingMs])

  const openRummi = () => {
    pausedByDialog.current = !state.paused
    if (!state.paused) dispatch({ type: 'pause' })
    setRummiOpen(true)
  }

  const cancelRummi = () => {
    setRummiOpen(false)
    if (pausedByDialog.current) dispatch({ type: 'resume' })
    pausedByDialog.current = false
  }

  const confirmRummi = (penalties: number[]) => {
    pausedByDialog.current = false
    setRummiOpen(false)
    dispatch({ type: 'rummi', penalties })
  }

  return (
    <div
      onPointerDown={unlockAudio}
      className="mx-auto flex h-dvh max-w-md flex-col gap-[clamp(0.5rem,1.6dvh,1.25rem)] overflow-hidden px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <header className="flex shrink-0 items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg leading-none font-bold tracking-wide uppercase">Rummikub Timer</h1>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <Users size={14} /> Partida {state.round} de {state.rounds} · {state.players.length} jugadores
          </p>
        </div>
        <div className="flex gap-2">
          {playing && (
            <IconButton label="Rummi: terminar la partida" size="sm" onClick={openRummi}>
              <Trophy size={20} />
            </IconButton>
          )}
          <IconButton label="Salir del juego" danger size="sm" onClick={() => setConfirmExit(true)}>
            <X size={20} />
          </IconButton>
        </div>
      </header>

      {playing ? (
        <>
        {/* The card is a size container: everything inside scales with the space left. */}
        <section className="turn-card tile min-h-0 flex-1 p-3">
          <div className="flex h-full flex-col items-center justify-evenly">
            <span className="turn-label text-xs font-semibold tracking-wide text-muted uppercase">Turno de</span>
            <div
              className="flex max-w-full items-center gap-[calc(var(--th)*0.2)] [--th:min(20cqh,30cqw)]"
              aria-live="polite"
            >
              <PlayerTile player={player} size="fluid" />
              <span
                className="min-w-0 truncate font-display font-bold"
                style={{ fontSize: 'calc(var(--th) * 0.55)' }}
              >
                {player.name}
              </span>
            </div>

            <TileCountdown remainingMs={state.remainingMs} tone={tone} paused={state.paused} />
            <TileProgress fraction={fraction} tone={tone} />

            <p className="text-xs text-muted">
              {state.paused ? 'En pausa' : `Turno ${state.turn}`} · {state.turnMs / 1000} s por turno
            </p>
          </div>
        </section>

        <div className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-2.5">
          <IconButton
            label="Deshacer turno"
            size="free"
            className="min-h-13 w-12"
            disabled={state.history.length === 0}
            onClick={() => dispatch({ type: 'undo' })}
          >
            <Undo2 size={22} />
          </IconButton>
          <Button
            className="min-h-13 gap-1.5 px-2 text-base"
            onClick={() => dispatch({ type: state.paused ? 'resume' : 'pause' })}
          >
            {state.paused ? <Play size={20} fill="currentColor" className="shrink-0 max-[340px]:hidden" /> : <Pause size={20} fill="currentColor" className="shrink-0 max-[340px]:hidden" />}
            {state.paused ? 'Reanudar' : 'Pausar'}
          </Button>
          <Button variant="primary" className="min-h-13 gap-1.5 px-2 text-base" onClick={() => dispatch({ type: 'next' })}>
            <SkipForward size={20} fill="currentColor" className="shrink-0 max-[340px]:hidden" /> Siguiente
          </Button>
        </div>

        <div className="shrink-0">
          <UpcomingPlayers players={upcoming} />
        </div>
        </>
      ) : (
        <RoundSummary state={state} onNextRound={() => dispatch({ type: 'nextRound' })} onExit={onExit} />
      )}

      <RummiDialog
        open={rummiOpen}
        players={state.players}
        winnerIndex={state.currentIndex}
        onCancel={cancelRummi}
        onConfirm={confirmRummi}
      />

      <ConfirmDialog
        open={confirmExit}
        title="¿Salir del juego?"
        message="Se perderá el marcador de este juego. Tus jugadores y ajustes se conservan."
        confirmLabel="Salir"
        onCancel={() => setConfirmExit(false)}
        onConfirm={onExit}
      />
    </div>
  )
}
