import type { ReactNode } from 'react'

import iconoAvisos from '../../../assets/home/icono-3.svg'
import iconoAlumnado from '../../../assets/home/icono-4.svg'
import CabeceraEtiqueta from '../../../components/cabecera/CabeceraEtiqueta'
import CabeceraPagina from '../../../components/cabecera/CabeceraPagina'

const pestanas = [
    { to: '/inicio', label: 'Resumen', end: true },
    { to: '/inicio/perfil', label: 'Mi perfil' },
    { to: '/inicio/notificaciones', label: 'Notificaciones' },
    { to: '/inicio/configuracion', label: 'Configuración' },
]

interface CabeceraInicioProps {
    // Values of the quick tags; a tag is hidden while its value is unknown.
    avisos?: number
    alumnado?: number
    acciones?: ReactNode
}

// Header of the "Inicio" screens (B1–B4).
function CabeceraInicio({ avisos, alumnado, acciones }: CabeceraInicioProps) {
    return (
        <CabeceraPagina
            pestanas={pestanas}
            acciones={acciones}
            etiquetas={
                <>
                    {avisos !== undefined && <CabeceraEtiqueta icono={iconoAvisos} texto="Avisos" valor={String(avisos)} />}
                    {alumnado !== undefined && <CabeceraEtiqueta icono={iconoAlumnado} texto="Alumnado asignado" valor={String(alumnado)} />}
                </>
            }
        />
    )
}

export default CabeceraInicio
