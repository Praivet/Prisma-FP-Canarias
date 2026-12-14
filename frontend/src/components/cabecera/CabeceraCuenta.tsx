import type { ButtonHTMLAttributes } from 'react'

interface CabeceraCuentaProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    iniciales: string
}

// User initials, never a photo (Figma rule of "Cabecera/Cuenta").
function CabeceraCuenta({ iniciales, ...props }: CabeceraCuentaProps) {
    return (
        <button
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-xs leading-4 font-medium text-verde"
            {...props}
        >
            {iniciales}
        </button>
    )
}

export default CabeceraCuenta
