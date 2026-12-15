import type { ComponentProps } from 'react'

import Icono from './Icono'

interface CabeceraSeccionProps {
    titulo: string
    icono: ComponentProps<typeof Icono>['nombre']
}

function CabeceraSeccion({ titulo, icono }: CabeceraSeccionProps) {
    return (
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-verde-claro">
                <Icono nombre={icono} className="size-4" />
            </div>
            <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">
                {titulo}
            </h2>
        </div>
    )
}

export default CabeceraSeccion
