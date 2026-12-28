import { useEffect, useRef, type Dispatch } from 'react'
import type { GameAction, GameState } from '../domain/game'

/**
 * Drives `sync` actions from a wall-clock deadline so the countdown stays
 * accurate even if the tab is throttled or the phone sleeps briefly.
 */
export function useTurnTimer(state: GameState, dispatch: Dispatch<GameAction>): void {
  const remaining = useRef(state.remainingMs)
  useEffect(() => {
    remaining.current = state.remainingMs
  })

  const { paused, turn, currentIndex } = state
  useEffect(() => {
    if (paused) return
    const deadline = Date.now() + remaining.current
    const id = setInterval(() => {
      const left = deadline - Date.now()
      dispatch({ type: 'sync', remainingMs: left })
      if (left <= 0) clearInterval(id)
    }, 100)
    return () => clearInterval(id)
  }, [paused, turn, currentIndex, dispatch])
}
