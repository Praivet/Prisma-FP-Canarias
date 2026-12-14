import type { ReactNode } from 'react'

interface TagEstadoProps {
    estado?: 'ok' | 'pendiente' | 'neutro'
    children: ReactNode
}

const estados = {
    ok: 'bg-verde-claro text-verde',
    pendiente: 'bg-dorado-claro text-dorado-texto',
    neutro: 'bg-neutro-100 text-neutro-700',
}

function TagEstado({ estado = 'ok', children }: TagEstadoProps) {
    return (
        <span className={`inline-flex h-6 shrink-0 items-center rounded-md px-2.5 text-xs leading-4 font-semibold whitespace-nowrap ${estados[estado]}`}>
            {children}
        </span>
    )
}

export default TagEstado
