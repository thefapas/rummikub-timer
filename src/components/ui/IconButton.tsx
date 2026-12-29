import type { ButtonHTMLAttributes, ReactNode } from 'react'

const sizes = { md: 'size-12', sm: 'size-11', free: '' } as const

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  danger?: boolean
  /** 'free' leaves sizing to className. */
  size?: 'md' | 'sm' | 'free'
}

export function IconButton({ label, children, danger, size = 'md', className = '', type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`tile tile-btn grid ${sizes[size]} shrink-0 place-items-center rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-pc-blue ${danger ? 'text-danger' : 'text-ink'} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
