import { Button } from './Button'
import { Dialog } from './Dialog'

interface Props {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }: Props) {
  return (
    <Dialog open={open} onClose={onCancel} title={title}>
      <p className="mb-5 text-[15px] text-muted">{message}</p>
      <div className="grid grid-cols-2 gap-3">
        <Button onClick={onCancel}>Cancelar</Button>
        <Button variant="primary" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
