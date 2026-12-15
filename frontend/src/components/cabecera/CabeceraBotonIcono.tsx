import type { ButtonHTMLAttributes } from 'react'

interface CabeceraBotonIconoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icono: string
    etiqueta: string
}

function CabeceraBotonIcono({ icono, etiqueta, ...props }: CabeceraBotonIconoProps) {
    return (
        <button
            aria-label={etiqueta}
            title={etiqueta}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/12"
            {...props}
        >
            <img src={icono} alt="" className="size-5" />
        </button>
    )
}

export default CabeceraBotonIcono
