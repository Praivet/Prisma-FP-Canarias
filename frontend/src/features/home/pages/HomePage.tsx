import { Link, useNavigate } from 'react-router-dom'

import iconoDesplegar from '../../../assets/home/icono-5.svg'
import iconoKpiAlumnado from '../../../assets/home/icono-6.svg'
import iconoKpiFichas from '../../../assets/home/icono-7.svg'
import iconoKpiPracticas from '../../../assets/home/icono-8.svg'
import CabeceraBuscar from '../../../components/cabecera/CabeceraBuscar'
import CabeceraFiltro from '../../../components/cabecera/CabeceraFiltro'
import Avatar from '../../../components/ui/Avatar'
import Button from '../../../components/ui/Button'
import CabeceraSeccion from '../../../components/ui/CabeceraSeccion'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import Icono from '../../../components/ui/Icono'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaKpi from '../../../components/ui/TarjetaKpi'
import { useSession } from '../../../hooks/useSession'
import type { Session } from '../../../services/session'
import CabeceraInicio from '../components/CabeceraInicio'
import { useResumen } from '../hooks/useResumen'
import { formatearFecha } from '../../../config/preferencias'

function formatoFecha(fecha: string | null) {
    return formatearFecha(fecha)
}

function conSigno(valor: number) {
    return valor > 0 ? `+${valor}` : String(valor)
}

// Figma: "B1 · Inicio — Resumen (Tutor)", with the data of the API.
function HomePage() {
    const session = useSession() as Session
    const navigate = useNavigate()
    const { resumen, error, filtros, setFiltros } = useResumen(session)

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraInicio
                avisos={resumen?.avisos.length}
                alumnado={resumen?.alumnado}
                acciones={
                    resumen && (
                        <>
                            <CabeceraFiltro
                                icono={iconoDesplegar}
                                etiqueta="Curso"
                                opciones={resumen.opcionesCurso}
                                value={filtros.cursoId}
                                onChange={(event) => setFiltros({ ...filtros, cursoId: event.target.value })}
                            />
                            <CabeceraFiltro
                                icono={iconoDesplegar}
                                etiqueta="Ciclo"
                                opciones={resumen.opcionesCiclo}
                                value={filtros.cicloId}
                                onChange={(event) => setFiltros({ ...filtros, cicloId: event.target.value })}
                            />
                            <CabeceraBuscar
                                value={filtros.busqueda}
                                onChange={(event) => setFiltros({ ...filtros, busqueda: event.target.value })}
                            />
                        </>
                    )
                }
            />

            {error ? (
                <main className="flex flex-1 items-center justify-center p-8">
                    <EstadoVacio titulo="No se ha podido cargar el resumen" texto={error} error />
                </main>
            ) : !resumen ? (
                <main className="flex flex-1 items-center justify-center p-8">
                    <p role="status" className="text-sm text-neutro-500">Cargando resumen…</p>
                </main>
            ) : (
                <main className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row px-4 py-5 lg:px-12 lg:py-8">
                    <div className="flex min-w-0 flex-1 flex-col gap-6">
                        <div className="flex flex-col gap-6 sm:flex-row">
                            <TarjetaKpi
                                icono={iconoKpiAlumnado}
                                titulo="Alumnado asignado"
                                valor={String(resumen.alumnado)}
                                comparacion={resumen.diferenciaCurso === null ? 'Sin datos del curso anterior' : `${conSigno(resumen.diferenciaCurso)} respecto al curso anterior`}
                            />
                            <TarjetaKpi
                                icono={iconoKpiFichas}
                                titulo="Fichas completas"
                                valor={`${resumen.porcentajeFichas} %`}
                                progreso={resumen.porcentajeFichas / 100}
                            />
                            <TarjetaKpi
                                icono={iconoKpiPracticas}
                                titulo="En prácticas"
                                valor={String(resumen.enPracticas)}
                                comparacion={resumen.variacionPracticas === null ? 'Sin datos del mes anterior' : `${conSigno(resumen.variacionPracticas)} % respecto al mes anterior`}
                            />
                        </div>

                        <section className="flex flex-1 flex-col gap-2 rounded-[20px] bg-white p-6">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <CabeceraSeccion icono="alumno" titulo="Alumnado que necesita atención" />
                                <Button variant="secondary" onClick={() => navigate('/alumnado')}>Ver todo el alumnado</Button>
                            </div>
                            {resumen.filas.length === 0 ? (
                                <EstadoVacio titulo="Nada pendiente" texto="Ningún alumno necesita atención con los filtros elegidos." />
                            ) : (
                                <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-5">
                                    <thead className="text-left text-neutro-500">
                                        <tr>
                                            <th className="rounded-l-[10px] bg-fondo py-3 pl-4 font-normal">Alumno</th>
                                            <th className="w-[200px] bg-fondo py-3 font-normal">Ciclo</th>
                                            <th className="w-[320px] bg-fondo py-3 font-normal">Motivo</th>
                                            <th className="w-[220px] bg-fondo py-3 font-normal">Última actualización</th>
                                            <th className="w-[196px] rounded-r-[10px] bg-fondo py-3 pr-4 font-normal">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-verde-oscuro">
                                        {resumen.filas.map((fila) => (
                                            <tr key={fila.clave}>
                                                <td className="py-3 pl-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <Avatar iniciales={fila.iniciales} />
                                                        <span className="truncate font-medium">{fila.nombre}</span>
                                                    </div>
                                                </td>
                                                <td className="truncate py-3 pr-2">{fila.ciclo}</td>
                                                <td className="py-3">{fila.motivo}</td>
                                                <td className="py-3">{formatoFecha(fila.fecha)}</td>
                                                <td className="py-3 pr-4">
                                                    <TagEstado estado={fila.estado}>{fila.tag}</TagEstado>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </section>
                    </div>

                    <aside className="flex w-full shrink-0 lg:w-[500px] flex-col gap-6">
                        {resumen.solicitud && (
                            <section className="flex flex-col items-start gap-3 rounded-[20px] border border-dorado bg-dorado-claro p-6">
                                <TagEstado estado="pendiente">Solicitud</TagEstado>
                                <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">
                                    Consentimiento RGPD pendiente
                                </h2>
                                <p className="text-sm leading-[1.45] text-dorado-texto">
                                    {resumen.solicitud.alumno
                                        ? `${resumen.solicitud.alumno.firstName} ${resumen.solicitud.alumno.lastName}`
                                        : 'Un alumno'}{' '}
                                    aún no ha respondido a la solicitud de consentimiento. Se envió hace {resumen.solicitud.dias} días.
                                </p>
                                <Button onClick={() => navigate('/alumnado')}>Revisar ficha</Button>
                            </section>
                        )}

                        <section className="flex flex-1 flex-col gap-1 rounded-[20px] bg-white p-6">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <CabeceraSeccion icono="notificaciones" titulo="Avisos recientes" />
                                <p className="text-sm leading-5 whitespace-nowrap text-neutro-500">{resumen.avisos.length} avisos</p>
                            </div>
                            {resumen.avisos.length === 0 ? (
                                <EstadoVacio titulo="Sin avisos" texto="No hay novedades recientes." />
                            ) : (
                                <ul>
                                    {resumen.avisos.map((aviso) => (
                                        <li key={aviso.clave} className="flex items-center gap-3 border-b border-verde-borde py-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-fondo">
                                                <Icono nombre={aviso.icono} className="size-[18px]" />
                                            </div>
                                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                                <p className="text-[15px] font-semibold text-verde-oscuro">{aviso.titulo}</p>
                                                <p className="truncate text-[13px] text-neutro-500">{aviso.detalle}</p>
                                            </div>
                                            <Icono nombre="chevron-derecha" className="size-4" />
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <Link to="/inicio/notificaciones" className="flex items-center gap-1.5 self-start pt-3 text-[15px] font-medium text-verde">
                                Ver todas las notificaciones
                                <Icono nombre="chevron-derecha" className="size-3.5" />
                            </Link>
                        </section>
                    </aside>
                </main>
            )}
        </div>
    )
}

export default HomePage
