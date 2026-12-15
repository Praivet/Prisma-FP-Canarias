import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react'

const caja = 'h-11 w-full rounded-lg border border-verde-borde bg-white px-3 text-sm text-verde-oscuro outline-none focus:border-verde disabled:bg-neutro-100'

interface CampoProps {
    etiqueta: string
    id: string
}

// Labelled field for the forms inside the app (the login uses CampoTexto, with its own look).
export function CampoFormulario({ etiqueta, id, ...props }: CampoProps & InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div className="flex w-full flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium text-neutro-700">{etiqueta}</label>
            <input id={id} className={caja} {...props} />
        </div>
    )
}

type SelectorProps = CampoProps & SelectHTMLAttributes<HTMLSelectElement> & {
    opciones: { value: string; label: string }[]
}

export function SelectorFormulario({ etiqueta, id, opciones, ...props }: SelectorProps) {
    return (
        <div className="flex w-full flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium text-neutro-700">{etiqueta}</label>
            <select id={id} className={caja} {...props}>
                {opciones.map((opcion) => (
                    <option key={opcion.value} value={opcion.value}>{opcion.label}</option>
                ))}
            </select>
        </div>
    )
}
