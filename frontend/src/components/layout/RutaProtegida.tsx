import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { inicioDe } from '../../config/areas'
import { useSession } from '../../hooks/useSession'

interface RutaProtegidaProps {
    children: ReactNode
    // When given, only these roles can open the page; the rest go to their own first page.
    roles?: string[]
}

function RutaProtegida({ children, roles }: RutaProtegidaProps) {
    const session = useSession()
    const location = useLocation()

    if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
    if (roles && !roles.some((role) => session.roles.includes(role))) return <Navigate to={inicioDe(session.roles)} replace />
    return children
}

export default RutaProtegida
