import { NavLink } from 'react-router-dom'

import { areasDe } from '../../config/areas'

interface BarraInferiorProps {
    roles: string[]
}

// Figma "Móvil": the areas of the top bar move to a bar fixed at the bottom of the screen.
function BarraInferior({ roles }: BarraInferiorProps) {
    const propias = areasDe(roles)
    // With a single area (the student) there is nothing to switch to.
    if (propias.length < 2) return null
    return (
        <nav aria-label="Áreas" data-barra-inferior className="fixed inset-x-0 bottom-0 z-40 flex gap-1 overflow-x-auto [scrollbar-width:none] border-t border-verde-borde bg-white px-2 py-2 lg:hidden">
            {propias.map((area) => (
                <NavLink
                    key={area.to}
                    to={area.to}
                    className={({ isActive }) =>
                        `flex min-h-11 flex-1 items-center justify-center rounded-[10px] px-3 text-xs whitespace-nowrap ${
                            isActive ? 'bg-verde-claro font-semibold text-verde-oscuro' : 'text-neutro-700'
                        }`
                    }
                >
                    {area.label}
                </NavLink>
            ))}
        </nav>
    )
}

export default BarraInferior
