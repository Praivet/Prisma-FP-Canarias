import { useLocation } from 'react-router-dom'

import { useSession } from '../../hooks/useSession'
import type { Session } from '../../services/session'
import BarraSuperior from '../cabecera/BarraSuperior'
import Cabecera from '../cabecera/Cabecera'
import EstadoVacio from '../ui/EstadoVacio'

interface PaginaPendienteProps {
    titulo: string
}

// Temporary screen for the routes whose Figma screen is not built yet, so the navigation already works.
function PaginaPendiente({ titulo }: PaginaPendienteProps) {
    const session = useSession() as Session
    const { pathname } = useLocation()

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <Cabecera>
                <BarraSuperior session={session} />
                <h1 className="font-display text-[52px] leading-[1.1] tracking-[-0.52px] text-white">{titulo}</h1>
                <div />
            </Cabecera>
            <main className="flex flex-1 p-4 lg:p-12">
                <EstadoVacio titulo="Pantalla en desarrollo" texto={`La pantalla ${pathname} todavía no está implementada.`} />
            </main>
        </div>
    )
}

export default PaginaPendiente
