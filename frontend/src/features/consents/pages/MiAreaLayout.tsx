import { Outlet } from 'react-router-dom'

import iconoPrivacidad from '../../../assets/alumno/privacidad-blanco.svg'
import iconoAvisos from '../../../assets/home/icono-3.svg'
import CabeceraEtiqueta from '../../../components/cabecera/CabeceraEtiqueta'
import CabeceraPagina from '../../../components/cabecera/CabeceraPagina'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import { useSession } from '../../../hooks/useSession'
import type { Session } from '../../../services/session'
import { textoEstado, useMiArea } from '../hooks/useMiArea'

const pestanas = [
    { to: '/mi-area', label: 'Resumen', end: true },
    { to: '/mi-area/consentimiento', label: 'Mi consentimiento' },
    { to: '/mi-area/encuesta', label: 'Mi encuesta' },
]

// Figma "D · Área del alumno": header and the active tab.
function MiAreaLayout() {
    const session = useSession() as Session
    const contexto = useMiArea(session)
    const { datos, resumen, error } = contexto

    let contenido
    if (error) contenido = <EstadoVacio titulo="No se han podido cargar tus datos" texto={error} error />
    else if (!datos) contenido = <p role="status" className="m-auto text-sm text-neutro-500">Cargando…</p>
    else if (!datos.alumno) contenido = <EstadoVacio titulo="No hay ficha de alumno" texto="Tu usuario no está vinculado a ninguna ficha de alumno. Habla con tu tutor/a." />
    else contenido = <Outlet context={contexto} />

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraPagina
                saludo="Hola,"
                pestanas={pestanas}
                etiquetas={
                    resumen && (
                        <>
                            <CabeceraEtiqueta icono={iconoPrivacidad} texto="Consentimiento" valor={resumen.actual ? textoEstado[resumen.actual.status] : 'Sin respuesta'} />
                            <CabeceraEtiqueta icono={iconoAvisos} texto="Encuestas pendientes" valor={resumen.invitacion ? '1' : '0'} />
                        </>
                    )
                }
            />
            <main className="flex flex-1 px-4 py-5 *:min-w-0 lg:px-12 lg:py-8">{contenido}</main>
        </div>
    )
}

export default MiAreaLayout
