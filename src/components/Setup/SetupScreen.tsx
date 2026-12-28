import { useState } from 'react'
import { Info, Moon, Play, Sun } from 'lucide-react'
import type { Config } from '../../domain/config'
import type { Player } from '../../domain/players'
import type { Theme } from '../../hooks/useTheme'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'
import { InfoDialog } from '../ui/InfoDialog'
import { ConfigCard } from './ConfigCard'
import { PlayersCard } from './PlayersCard'

interface Props {
  players: Player[]
  onPlayersChange: (players: Player[]) => void
  config: Config
  onConfigChange: (config: Config) => void
  theme: Theme
  onToggleTheme: () => void
  onStart: () => void
}

export function SetupScreen({ players, onPlayersChange, config, onConfigChange, theme, onToggleTheme, onStart }: Props) {
  const [infoOpen, setInfoOpen] = useState(false)
  const canStart = players.length >= 2

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex gap-1" aria-hidden="true">
            {['red', 'blue', 'ink', 'amber'].map((c) => (
              <span key={c} className="size-3 rounded-sm" style={{ background: `var(--pc-${c})` }} />
            ))}
          </div>
          <h1 className="font-display text-3xl leading-none font-bold tracking-tight uppercase">
            Rummikub <span className="text-muted">Timer</span>
          </h1>
          <p className="mt-2 text-sm text-muted">Configura jugadores y ajustes del juego</p>
        </div>
        <div className="flex gap-2">
          <IconButton label="Cómo funciona" onClick={() => setInfoOpen(true)}>
            <Info size={22} />
          </IconButton>
          <IconButton label={theme === 'dark' ? 'Tema claro' : 'Tema oscuro'} onClick={onToggleTheme}>
            {theme === 'dark' ? <Sun size={22} /> : <Moon size={22} />}
          </IconButton>
        </div>
      </header>

      <main className="flex flex-col gap-6">
        <PlayersCard players={players} onChange={onPlayersChange} />
        <ConfigCard config={config} onChange={onConfigChange} />
      </main>

      <div className="sticky bottom-0 mt-auto -mx-4 px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] [background:linear-gradient(to_top,var(--table)_65%,transparent)]">
        <Button variant="primary" block disabled={!canStart} onClick={onStart}>
          <Play size={20} fill="currentColor" /> Iniciar juego
        </Button>
        {!canStart && <p className="mt-2 text-center text-sm text-muted">Agrega al menos 2 jugadores.</p>}
      </div>

      <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />
    </div>
  )
}
