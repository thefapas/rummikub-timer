import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const variants: Record<Variant, string> = {
  primary: 'tile tile-ink',
  secondary: 'tile text-ink',
  ghost: 'text-muted hover:text-ink',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  block?: boolean
}

export function Button({ variant = 'secondary', block, className = '', type = 'button', ...props }: Props) {
  const press = variant === 'ghost' ? '' : 'tile-btn'
  return (
    <button
      type={type}
      className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-5 font-display text-lg font-semibold outline-offset-4 focus-visible:outline-2 focus-visible:outline-pc-blue disabled:cursor-not-allowed ${press} ${variants[variant]} ${block ? 'w-full' : ''} ${className}`}
      {...props}
    />
  )
}
