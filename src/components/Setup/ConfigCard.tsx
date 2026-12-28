import { ChevronDown, Smartphone, Timer } from 'lucide-react'
import { TURN_OPTIONS, type Config } from '../../domain/config'
import { wakeLockSupported } from '../../hooks/useWakeLock'
import { Card } from '../ui/Card'
import { Toggle } from '../ui/Toggle'

interface Props {
  config: Config
  onChange: (config: Config) => void
}

export function ConfigCard({ config, onChange }: Props) {
  return (
    <Card>
      <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold">
        <Timer size={24} /> Configuración
      </h2>

      <label htmlFor="turn-time" className="mb-2 block text-sm font-semibold text-muted">
        Tiempo por turno
      </label>
      <div className="relative">
        <select
          id="turn-time"
          value={config.turnSeconds}
          onChange={(e) => onChange({ ...config, turnSeconds: Number(e.target.value) })}
          className="min-h-12 w-full appearance-none rounded-xl border border-line bg-field px-4 pr-11 text-base focus:border-ink focus:outline-none"
        >
          {TURN_OPTIONS.map((o) => (
            <option key={o.seconds} value={o.seconds}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={20} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted" />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-semibold">
          <Smartphone size={20} /> Mantener pantalla activa
        </span>
        <Toggle
          label="Mantener pantalla activa"
          checked={config.keepAwake && wakeLockSupported}
          disabled={!wakeLockSupported}
          onChange={(keepAwake) => onChange({ ...config, keepAwake })}
        />
      </div>
      <p className="mt-3 rounded-xl bg-field px-4 py-3 text-sm text-muted">
        {wakeLockSupported
          ? 'Evita que el móvil se apague mientras juegan.'
          : 'Tu navegador no permite mantener la pantalla activa; desactiva el bloqueo automático del móvil.'}
      </p>
    </Card>
  )
}
