import { useState } from 'react'
import { GameScreen } from './components/Game/GameScreen'
import { SetupScreen } from './components/Setup/SetupScreen'
import { DEFAULT_CONFIG, isConfig, isGameState, isPlayers, withDefaults } from './domain/config'
import { createGame, type GameState } from './domain/game'
import type { Player } from './domain/players'
import { readStorage, useLocalStorage, writeStorage } from './hooks/useLocalStorage'
import { useTheme } from './hooks/useTheme'
import { unlockAudio } from './lib/alert'

const GAME_KEY = 'rt:game'

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const [players, setPlayers] = useLocalStorage<Player[]>('rt:players', [], isPlayers)
  const [savedConfig, setConfig] = useLocalStorage('rt:config', DEFAULT_CONFIG, isConfig)
  const config = withDefaults(savedConfig)
  // A saved game resumes paused, so nobody loses time while reloading.
  const [game, setGame] = useState<GameState | null>(() => {
    const saved = readStorage<GameState | null>(GAME_KEY, null, isGameState)
    return saved ? { ...saved, paused: true } : null
  })

  const start = () => {
    unlockAudio()
    const next = createGame(players, config.turnSeconds, config.rounds)
    writeStorage(GAME_KEY, next)
    setGame(next)
  }

  const exit = () => {
    writeStorage(GAME_KEY, null)
    setGame(null)
  }

  if (game) {
    return (
      <GameScreen
        initial={game}
        keepAwake={config.keepAwake}
        onPersist={(s) => writeStorage(GAME_KEY, s)}
        onExit={exit}
      />
    )
  }

  return (
    <SetupScreen
      players={players}
      onPlayersChange={setPlayers}
      config={config}
      onConfigChange={setConfig}
      theme={theme}
      onToggleTheme={toggleTheme}
      onStart={start}
    />
  )
}
