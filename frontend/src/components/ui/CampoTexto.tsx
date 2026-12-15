import type { InputHTMLAttributes, ReactNode } from 'react'

interface CampoTextoProps extends InputHTMLAttributes<HTMLInputElement> {
    etiqueta: string
    // Optional element inside the box, after the text (e.g. the show password button).
    accion?: ReactNode
}

function CampoTexto({ etiqueta, accion, id, className = '', ...props }: CampoTextoProps) {
    return (
        <div className="flex w-full flex-col gap-2.5">
            <label htmlFor={id} className="font-display text-base leading-[15px] text-black">
                {etiqueta}
            </label>
            <div className="flex h-12 w-full items-center gap-2.5 rounded border border-neutro-400 p-3 focus-within:border-verde-oscuro">
                <input
                    id={id}
                    className={`min-w-0 flex-1 font-acceso text-base text-black outline-none placeholder:text-neutro-600 ${className}`.trim()}
                    {...props}
                />
                {accion}
            </div>
        </div>
    )
}

export default CampoTexto
