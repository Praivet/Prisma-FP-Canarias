import { Outlet } from 'react-router-dom'

import iconoInvitaciones from '../../../assets/encuestas/etiqueta-invitaciones.svg'
import iconoTasa from '../../../assets/encuestas/etiqueta-tasa.svg'
import iconoDesplegar from '../../../assets/home/icono-5.svg'
import CabeceraBuscar from '../../../components/cabecera/CabeceraBuscar'
import CabeceraEtiqueta from '../../../components/cabecera/CabeceraEtiqueta'
import CabeceraFiltro from '../../../components/cabecera/CabeceraFiltro'
import CabeceraPagina from '../../../components/cabecera/CabeceraPagina'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import { useDatosEncuestas } from '../hooks/useDatosEncuestas'

const pestanas = [
    { to: '/encuestas', label: 'Resumen', end: true },
    { to: '/encuestas/invitaciones', label: 'Invitaciones' },
    { to: '/encuestas/resultados', label: 'Resultados por pregunta' },
]

// Figma "F · Encuestas a egresados": header with the survey filter and the active tab.
function EncuestasLayout() {
    const contexto = useDatosEncuestas()
    const { datos, resumen, error, encuestaId, setEncuestaId, busqueda, setBusqueda } = contexto

    let contenido
    if (error) contenido = <EstadoVacio titulo="No se han podido cargar las encuestas" texto={error} error />
    else if (!datos || !resumen) contenido = <p role="status" className="m-auto text-sm text-neutro-500">Cargando…</p>
    else contenido = <Outlet context={contexto} />

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraPagina
                pestanas={pestanas}
                etiquetas={
                    resumen?.encuesta && (
                        <>
                            <CabeceraEtiqueta icono={iconoInvitaciones} texto="Invitaciones enviadas" valor={String(resumen.totalInvitaciones)} />
                            <CabeceraEtiqueta icono={iconoTasa} texto="Tasa de respuesta" valor={`${resumen.tasa} %`} />
                        </>
                    )
                }
                acciones={
                    resumen?.encuesta && (
                        <>
                            <CabeceraFiltro
                                icono={iconoDesplegar}
                                etiqueta="Encuesta"
                                opciones={resumen.opcionesEncuesta}
                                value={encuestaId || String(resumen.encuesta.id)}
                                onChange={(event) => setEncuestaId(event.target.value)}
                            />
                            <CabeceraBuscar value={busqueda} onChange={(event) => setBusqueda(event.target.value)} />
                        </>
                    )
                }
            />
            <main className="flex flex-1 px-4 py-5 *:min-w-0 lg:px-12 lg:py-8">{contenido}</main>
        </div>
    )
}

export default EncuestasLayout
