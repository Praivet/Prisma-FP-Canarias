import { useState, type ReactNode } from 'react'

import { useSession } from '../../hooks/useSession'
import type { Session } from '../../services/session'
import BarraSuperior from './BarraSuperior'
import Cabecera from './Cabecera'
import CabeceraPestana from './CabeceraPestana'

export interface Pestana {
    to: string
    label: string
    end?: boolean
}

function saludoDe(hora: number) {
    if (hora < 14) return 'Buenos días,'
    if (hora < 21) return 'Buenas tardes,'
    return 'Buenas noches,'
}

interface CabeceraPaginaProps {
    pestanas: Pestana[]
    // Quick tags under the name (CabeceraEtiqueta).
    etiquetas?: ReactNode
    // Right side of the tab row (filters and search).
    acciones?: ReactNode
    // Fixed greeting (the student area says "Hola,"); by default it depends on the hour.
    saludo?: string
    // Big name under the greeting; by default the user's (the student file shows the student's).
    nombre?: string
}

// The header shared by every screen of the Figma: top bar, date, greeting, name, tags and the tabs of the area.
function CabeceraPagina({ pestanas, etiquetas, acciones, saludo, nombre }: CabeceraPaginaProps) {
    const session = useSession() as Session
    // Taken once, when the screen is shown.
    const [ahora] = useState(() => new Date())
    const fecha = ahora.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

    return (
        <Cabecera>
            <BarraSuperior session={session} />

            <div className="flex flex-col items-start gap-1.5">
                <p className="text-sm leading-5 text-white/70 first-letter:uppercase">{fecha}</p>
                <p className="font-titulo text-[32px] leading-[1.1] lg:text-[44px] font-medium tracking-[-0.44px] text-white">
                    {saludo ?? saludoDe(ahora.getHours())}
                </p>
                <h1 className="font-display text-[36px] leading-[1.1] lg:text-[52px] tracking-[-0.52px] text-white">
                    {nombre ?? (session.firstName || session.email)}
                </h1>
                <div className="flex min-h-[38px] flex-wrap gap-2 pt-2.5">{etiquetas}</div>
            </div>

            <div className="flex flex-col-reverse gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* On mobile the tabs scroll sideways and the filters go above them (Figma "Móvil"). */}
                <nav aria-label="Secciones" className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
                    {pestanas.map((pestana) => (
                        <CabeceraPestana key={pestana.to} to={pestana.to} end={pestana.end}>
                            {pestana.label}
                        </CabeceraPestana>
                    ))}
                </nav>
                <div className="flex flex-wrap items-center gap-2.5 [&>*]:max-lg:min-w-0 [&>*]:max-lg:grow">{acciones}</div>
            </div>
        </Cabecera>
    )
}

export default CabeceraPagina
