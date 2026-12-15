import type { ButtonHTMLAttributes } from 'react'

interface BotonAccesoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'oscuro' | 'contorno'
}

// Figma "Botón" component: the buttons of the access screens (login, recover password).
const variants = {
    oscuro: 'border-neutro-900 bg-neutro-900 text-white',
    contorno: 'border-neutro-400 bg-white text-neutro-600',
}

function BotonAcceso({ variant = 'oscuro', className = '', children, ...props }: BotonAccesoProps) {
    return (
        <button
            className={`flex h-12 w-full items-center justify-center gap-2.5 rounded border p-3 font-acceso text-base whitespace-nowrap disabled:opacity-60 ${variants[variant]} ${className}`.trim()}
            {...props}
        >
            {children}
        </button>
    )
}

export default BotonAcceso
