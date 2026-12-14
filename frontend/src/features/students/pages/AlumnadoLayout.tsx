import { useState } from 'react'
import { Outlet, useParams } from 'react-router-dom'

import iconoAvisos from '../../../assets/home/icono-3.svg'
import iconoAlumnado from '../../../assets/home/icono-4.svg'
import iconoDesplegar from '../../../assets/home/icono-5.svg'
import CabeceraBuscar from '../../../components/cabecera/CabeceraBuscar'
import CabeceraEtiqueta from '../../../components/cabecera/CabeceraEtiqueta'
import CabeceraFiltro from '../../../components/cabecera/CabeceraFiltro'
import CabeceraPagina from '../../../components/cabecera/CabeceraPagina'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import { useSession } from '../../../hooks/useSession'
import type { Session } from '../../../services/session'
import { useDatosAlumnado } from '../hooks/useDatosAlumnado'

// Figma "C · Alumnado": list, file of the chosen student and their experiences.
function AlumnadoLayout() {
    const session = useSession() as Session
    const { id } = useParams()
    const contexto = useDatosAlumnado(session)
    const { datos, resumen, error, filtros, setFiltros } = contexto
    // Student chosen in the list; the file tabs open this one (the first of the list by default).
    const [elegido, setElegido] = useState<number | null>(null)
    const seleccionado = Number(id) || elegido || resumen?.fichas[0]?.alumno.id || null
    const ficha = id ? resumen?.fichaPorId.get(Number(id)) : undefined

    const pestanas = [
        { to: '/alumnado', label: 'Listado', end: true },
        ...(seleccionado
            ? [
                  { to: `/alumnado/${seleccionado}`, label: 'Ficha del alumno', end: true },
                  { to: `/alumnado/${seleccionado}/experiencias`, label: 'Experiencias' },
              ]
            : []),
    ]

    let contenido
    if (error) contenido = <EstadoVacio titulo="No se ha podido cargar el alumnado" texto={error} error />
    else if (!datos || !resumen) contenido = <p role="status" className="m-auto text-sm text-neutro-500">Cargando…</p>
    else contenido = <Outlet context={{ ...contexto, seleccionado, seleccionar: setElegido }} />

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraPagina
                pestanas={pestanas}
                saludo={id ? 'Ficha de' : 'Tu alumnado,'}
                nombre={ficha?.nombre}
                etiquetas={
                    resumen &&
                    (ficha ? (
                        <>
                            <CabeceraEtiqueta icono={iconoAlumnado} texto="Ficha completada" valor={`${ficha.completado} %`} />
                            <CabeceraEtiqueta icono={iconoAvisos} texto="Situación" valor={ficha.situacion} />
                        </>
                    ) : (
                        <>
                            <CabeceraEtiqueta icono={iconoAlumnado} texto="Alumnado" valor={String(resumen.fichas.length)} />
                            <CabeceraEtiqueta icono={iconoAvisos} texto="Fichas incompletas" valor={String(resumen.fichas.filter((item) => item.pendientes.length > 0).length)} />
                        </>
                    ))
                }
                acciones={
                    resumen && (
                        <>
                            <CabeceraFiltro icono={iconoDesplegar} etiqueta="Curso" opciones={resumen.opcionesCurso} value={filtros.cursoId} onChange={(event) => setFiltros({ ...filtros, cursoId: event.target.value })} />
                            <CabeceraFiltro icono={iconoDesplegar} etiqueta="Ciclo" opciones={resumen.opcionesCiclo} value={filtros.cicloId} onChange={(event) => setFiltros({ ...filtros, cicloId: event.target.value })} />
                            <CabeceraBuscar value={filtros.busqueda} onChange={(event) => setFiltros({ ...filtros, busqueda: event.target.value })} />
                        </>
                    )
                }
            />
            <main className="flex flex-1 flex-col gap-2 px-4 py-5 lg:px-12 lg:py-8">
                {contenido}
            </main>
        </div>
    )
}

export default AlumnadoLayout
