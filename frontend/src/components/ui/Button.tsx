import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'onDark' | 'ghostOnDark'
}

// Variants of the Figma "Button" component. OnDark and GhostOnDark go on dark cards or the header.
const variants = {
    primary: 'bg-verde text-white',
    secondary: 'border border-verde-borde bg-white text-verde-oscuro',
    danger: 'border border-peligro-borde bg-white text-peligro',
    onDark: 'bg-verde-lima text-verde-oscuro',
    ghostOnDark: 'border border-white/50 text-white',
}

const base = 'flex h-11 items-center justify-center rounded-lg px-[18px] text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60'

function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
    const combined = `${base} ${variants[variant] || ''} ${className}`.trim()

    return (
        <button className={combined} {...props}>
            {children}
        </button>
    )
}

export default Button
