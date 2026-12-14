import type { SelectHTMLAttributes } from 'react'

interface Opcion {
    value: string
    label: string
}

interface CabeceraFiltroProps extends SelectHTMLAttributes<HTMLSelectElement> {
    icono: string
    etiqueta: string
    opciones: Opcion[]
}

// Figma "Cabecera/Filtro" as a real <select>: the native list keeps it usable with keyboard and screen readers.
function CabeceraFiltro({ icono, etiqueta, opciones, ...props }: CabeceraFiltroProps) {
    return (
        <label className="relative flex items-center rounded-full border border-white/22 bg-white/14 text-sm leading-5 text-white">
            <span className="sr-only">{etiqueta}</span>
            <select
                className="w-full min-w-0 cursor-pointer appearance-none bg-transparent py-2.5 pr-10 pl-4 outline-none [&>option]:text-verde-oscuro"
                {...props}
            >
                {opciones.map((opcion) => (
                    <option key={opcion.value} value={opcion.value}>
                        {opcion.label}
                    </option>
                ))}
            </select>
            <img src={icono} alt="" className="pointer-events-none absolute right-4 size-4" />
        </label>
    )
}

export default CabeceraFiltro
