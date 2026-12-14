import type { ComponentProps, ReactNode } from 'react'

import CabeceraSeccion from './CabeceraSeccion'

interface TarjetaListaProps {
    titulo: string
    icono: ComponentProps<typeof CabeceraSeccion>['icono']
    acciones?: ReactNode
    children: ReactNode
}

// White card with a section header (icon + title) and its actions on the right.
function TarjetaLista({ titulo, icono, acciones, children }: TarjetaListaProps) {
    return (
        <section className="flex min-w-0 flex-1 flex-col gap-2 rounded-[20px] bg-white p-4 lg:p-6">
            <div className="flex flex-wrap items-center gap-2.5">
                <CabeceraSeccion icono={icono} titulo={titulo} />
                {acciones}
            </div>
            {children}
        </section>
    )
}

export default TarjetaLista
