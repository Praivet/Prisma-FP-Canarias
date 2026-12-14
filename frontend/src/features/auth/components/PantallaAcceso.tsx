import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import flecha from '../../../assets/icons/flecha-izquierda.svg'
import Logo from '../../../components/ui/Logo'
import ArteAcceso from './ArteAcceso'

interface PantallaAccesoProps {
    titulo: string
    texto: ReactNode
    // "Volver al inicio de sesión" above the title (Figma A1 and A2).
    volver?: boolean
    children?: ReactNode
}

// Shared frame of the access screens A1–A6: logo, title, text and the art on the right, as in the login.
function PantallaAcceso({ titulo, texto, volver, children }: PantallaAccesoProps) {
    return (
        <main className="flex min-h-screen flex-col bg-white lg:flex-row">
            <div className="mx-4 mt-4 h-[150px] overflow-hidden rounded lg:hidden" aria-hidden="true">
                <ArteAcceso />
            </div>
            <section className="flex w-full flex-col gap-8 px-4 pt-6 pb-8 lg:ml-16 lg:w-[640px] lg:shrink-0 lg:gap-[122px] lg:px-0 lg:pt-[35px]">
                <div className="hidden items-center pl-3 lg:flex">
                    <Logo variante="acceso" />
                </div>
                <div className="flex w-full flex-col lg:w-[569px] gap-8">
                    {volver && (
                        <Link to="/login" className="flex items-center gap-2 font-acceso text-sm font-semibold text-neutro-600">
                            <img src={flecha} alt="" className="size-[18px]" />
                            Volver al inicio de sesión
                        </Link>
                    )}
                    <div className="flex flex-col gap-3">
                        <h1 className="font-display text-[32px] leading-[1.1] lg:text-4xl tracking-[-0.36px] text-black">{titulo}</h1>
                        <div className="font-acceso text-[15px] leading-[1.5] text-neutro-600">{texto}</div>
                    </div>
                    {children}
                </div>
            </section>
            <div className="my-[31px] mr-[31px] ml-[66px] hidden min-h-[calc(100vh-62px)] flex-1 lg:block">
                <ArteAcceso />
            </div>
        </main>
    )
}

export default PantallaAcceso
