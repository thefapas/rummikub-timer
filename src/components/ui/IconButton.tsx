import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  danger?: boolean
}

export function IconButton({ label, children, danger, className = '', type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`tile tile-btn grid size-12 shrink-0 place-items-center rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-pc-blue ${danger ? 'text-danger' : 'text-ink'} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
