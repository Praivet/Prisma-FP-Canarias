import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

interface CabeceraPestanaProps {
    to: string
    children: ReactNode
    // "area" is the main menu (Inicio, Alumnado...) and "pestana" the tabs under the greeting.
    tipo?: 'area' | 'pestana'
    // Only active on this exact URL (for "/inicio", so it is not active on "/inicio/perfil").
    end?: boolean
}

// Covers the Figma components "Cabecera/Área" and "Cabecera/Pestaña": same look, different padding.
// NavLink marks the link of the current URL as active.
function CabeceraPestana({ to, children, tipo = 'pestana', end = false }: CabeceraPestanaProps) {
    const padding = tipo === 'area' ? 'px-3.5' : 'px-4'

    return (
        <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
                `flex items-center rounded-[10px] border py-2.5 text-base leading-6 whitespace-nowrap ${padding} ${
                    isActive
                        ? 'border-white/22 bg-white/16 font-semibold text-white'
                        : 'border-transparent font-normal text-white/78 hover:text-white'
                }`
            }
        >
            {children}
        </NavLink>
    )
}

export default CabeceraPestana
