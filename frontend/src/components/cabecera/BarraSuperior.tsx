import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import iconoAjustes from '../../assets/home/icono-1.svg'
import iconoNotificaciones from '../../assets/home/icono-2.svg'
import { areasDe } from '../../config/areas'
import { iniciales, type Session } from '../../services/session'
import Logo from '../ui/Logo'
import CabeceraBotonIcono from './CabeceraBotonIcono'
import CabeceraCuenta from './CabeceraCuenta'
import CabeceraPestana from './CabeceraPestana'
import BarraInferior from './BarraInferior'
import ModalCerrarSesion from './ModalCerrarSesion'

interface BarraSuperiorProps {
    session: Session
}

// Figma "Barra superior", the same on every screen: logo, the areas this role can see,
// settings, notifications and the account button (opens the logout confirmation).
function BarraSuperior({ session }: BarraSuperiorProps) {
    const navigate = useNavigate()
    const [cerrando, setCerrando] = useState(false)

    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
                <div className="py-2">
                    <Logo variante="cabecera" />
                </div>
                <nav aria-label="Áreas" className="hidden items-center gap-1 lg:flex">
                    {areasDe(session.roles).map((area) => (
                        <CabeceraPestana key={area.to} to={area.to} tipo="area">
                            {area.label}
                        </CabeceraPestana>
                    ))}
                </nav>
            </div>
            <div className="flex items-center gap-3">
                {/* Settings and notifications live in Inicio: only for the roles that can open it. */}
                {areasDe(session.roles).some((area) => area.to === '/inicio') && (
                    <>
                        <CabeceraBotonIcono icono={iconoAjustes} etiqueta="Configuración" onClick={() => navigate('/inicio/configuracion')} />
                        <CabeceraBotonIcono icono={iconoNotificaciones} etiqueta="Notificaciones" onClick={() => navigate('/inicio/notificaciones')} />
                    </>
                )}
                <CabeceraCuenta iniciales={iniciales(session)} aria-label="Cerrar sesión" onClick={() => setCerrando(true)} />
            </div>
            <BarraInferior roles={session.roles} />
            <ModalCerrarSesion abierto={cerrando} onCerrar={() => setCerrando(false)} />
        </div>
    )
}

export default BarraSuperior
