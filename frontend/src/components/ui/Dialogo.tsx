import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import type { ReactNode } from 'react'

import Icono from './Icono'

interface DialogoProps {
    abierto: boolean
    onCerrar: () => void
    titulo: string
    children: ReactNode
    // Optional round badge above the title (Figma "Modal").
    insignia?: ReactNode
    ancho?: string
}

// Figma "Fondo modal" + "Modal". Headless UI Dialog handles focus, Escape and clicking outside.
function Dialogo({ abierto, onCerrar, titulo, children, insignia, ancho = 'w-[480px]' }: DialogoProps) {
    return (
        <Dialog open={abierto} onClose={onCerrar} className="relative z-50">
            <div className="fixed inset-0 bg-sombra/55" aria-hidden="true" />
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <DialogPanel className={`relative flex max-h-[90vh] max-w-full flex-col items-center gap-4 overflow-y-auto rounded-[20px] bg-white p-5 sm:p-8 shadow-[0_24px_60px_0_rgba(0,0,0,0.2)] ${ancho}`}>
                    {insignia}
                    <DialogTitle className="font-titulo text-2xl leading-[1.1] font-bold tracking-[-0.24px] text-verde-oscuro">
                        {titulo}
                    </DialogTitle>
                    {children}
                    <button
                        type="button"
                        aria-label="Cerrar"
                        onClick={onCerrar}
                        className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full hover:bg-neutro-100"
                    >
                        <Icono nombre="cerrar" />
                    </button>
                </DialogPanel>
            </div>
        </Dialog>
    )
}

export default Dialogo
