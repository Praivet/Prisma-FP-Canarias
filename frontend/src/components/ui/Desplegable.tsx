import { Select } from '@headlessui/react'
import type { SelectHTMLAttributes } from 'react'

import chevron from '../../assets/icons/chevron-abajo.svg'

type DesplegableProps = SelectHTMLAttributes<HTMLSelectElement> & {
    opciones: { value: string; label: string }[]
}

// Figma "Desplegable", variant Filtro: rounded select used in the settings rows.
function Desplegable({ opciones, ...props }: DesplegableProps) {
    return (
        <div className="relative shrink-0">
            <Select
                className="cursor-pointer appearance-none rounded-[20px] border border-verde-borde bg-white py-2 pr-8 pl-3.5 text-sm font-medium text-verde-oscuro focus-visible:outline-2 focus-visible:outline-verde data-disabled:cursor-not-allowed data-disabled:text-neutro-500"
                {...props}
            >
                {opciones.map((opcion) => (
                    <option key={opcion.value} value={opcion.value}>{opcion.label}</option>
                ))}
            </Select>
            <img src={chevron} alt="" className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2" />
        </div>
    )
}

export default Desplegable
