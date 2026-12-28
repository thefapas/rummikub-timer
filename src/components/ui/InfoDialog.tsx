import { Dialog } from './Dialog'

export function InfoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Cómo funciona">
      <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-snug text-muted marker:font-semibold marker:text-ink">
        <li>Agrega a los jugadores en el orden en que se sientan; arrastra para reordenar.</li>
        <li>Elige cuánto dura cada turno.</li>
        <li>Pulsa <b className="text-ink">Iniciar juego</b>. Al terminar tu turno toca <b className="text-ink">Siguiente</b>.</li>
        <li>Si el tiempo llega a cero suena una alarma y pasa el turno solo.</li>
        <li>¿Te equivocaste? <b className="text-ink">Deshacer turno</b> vuelve al jugador anterior.</li>
      </ol>
    </Dialog>
  )
}
