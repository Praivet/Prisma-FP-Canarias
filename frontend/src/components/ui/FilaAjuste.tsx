import { Description, Field, Label } from '@headlessui/react'
import type { ReactNode } from 'react'

interface FilaAjusteProps {
    titulo: string
    descripcion?: string
    // The control of the row (Interruptor, Desplegable…); Field links it to the title.
    children: ReactNode
}

// Row of the settings cards (Figma "Fila"): title, optional help text and its control.
function FilaAjuste({ titulo, descripcion, children }: FilaAjusteProps) {
    return (
        <Field className="flex items-center gap-3.5 border-b border-verde-borde py-3.5 last:border-0">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <Label className="text-[15px] font-semibold text-verde-oscuro">{titulo}</Label>
                {descripcion && <Description className="text-[13px] text-neutro-500">{descripcion}</Description>}
            </div>
            {children}
        </Field>
    )
}

export default FilaAjuste
