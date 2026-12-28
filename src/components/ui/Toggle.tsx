interface Props {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
}

export function Toggle({ checked, onChange, label, disabled }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-9 w-16 shrink-0 rounded-full border-2 transition-colors outline-offset-4 focus-visible:outline-2 focus-visible:outline-pc-blue disabled:opacity-40 ${checked ? 'border-ink bg-ink' : 'border-line bg-field'}`}
    >
      <span
        className={`absolute top-0.5 size-7 rounded-full bg-tile shadow-[0_2px_0_var(--tile-edge)] transition-all ${checked ? 'left-8' : 'left-0.5'} ${checked ? '' : 'ring-1 ring-line'}`}
      />
    </button>
  )
}
