import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import Avatar from '../../../components/ui/Avatar'
import BarraProgreso from '../../../components/ui/BarraProgreso'
import Button from '../../../components/ui/Button'
import CabeceraSeccion from '../../../components/ui/CabeceraSeccion'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import TagEstado from '../../../components/ui/TagEstado'
import { formatearFecha } from '../../../config/preferencias'
import ModalFichaAlumno from '../components/ModalFichaAlumno'
import { useAlumnado } from '../hooks/useAlumnado'

interface Hito {
    clave: string
    fecha: string
    titulo: string
    detalle: string
    estado: 'ok' | 'pendiente' | 'neutro'
    tag: string
    actual: boolean
}

const estadosMatricula: Record<string, string> = { enrolled: 'En curso', graduated: 'Titulado', dropped: 'Baja' }

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-verde-borde py-2.5 last:border-0">
            <p className="text-sm text-neutro-700">{etiqueta}</p>
            <p className="truncate text-right font-semibold text-verde-oscuro">{valor}</p>
        </div>
    )
}

// Figma "C2 · Alumnado · Ficha individual".
function FichaAlumnoPage() {
    const { id } = useParams()
    const { datos, resumen, recargar, hoy } = useAlumnado()
    const [editando, setEditando] = useState(false)
    const ficha = resumen?.fichaPorId.get(Number(id))
    if (!datos || !resumen) return null
    if (!ficha) return <EstadoVacio titulo="Alumno no encontrado" texto="Vuelve al listado y elige otro alumno." />

    const empresa = (companyId: number) => resumen.empresaPorId.get(companyId)?.name ?? '—'
    const tutor = ficha.matricula
        ? datos.tutorAssignments.find((asignacion) => asignacion.programId === ficha.matricula?.programId && asignacion.academicYearId === ficha.matricula?.academicYearId)
        : undefined
    const usuarioTutor = datos.users?.find((usuario) => usuario.id === tutor?.tutorId)

    // Timeline of the Figma "Trayectoria": internships, jobs and enrollments, newest first.
    const hitos: Hito[] = [
        ...ficha.practicas.map((practica) => {
            const actual = practica.startDate <= hoy && (!practica.endDate || practica.endDate >= hoy)
            return {
                clave: `practica-${practica.id}`,
                fecha: practica.startDate,
                titulo: 'Prácticas FCT',
                detalle: `${empresa(practica.companyId)} · ${formatearFecha(practica.startDate)} – ${formatearFecha(practica.endDate, 'actualidad')}`,
                estado: actual ? ('ok' as const) : ('neutro' as const),
                tag: actual ? 'En curso' : practica.startDate > hoy ? 'Próximas' : 'Finalizadas',
                actual,
            }
        }),
        ...ficha.empleos.map((empleo) => {
            const actual = !empleo.endDate || empleo.endDate >= hoy
            return {
                clave: `empleo-${empleo.id}`,
                fecha: empleo.startDate,
                titulo: `Empleo · ${empleo.position}`,
                detalle: `${empresa(empleo.companyId)} · ${formatearFecha(empleo.startDate)} – ${formatearFecha(empleo.endDate, 'actualidad')}`,
                estado: actual ? ('ok' as const) : ('neutro' as const),
                tag: actual ? 'Actual' : 'Finalizado',
                actual,
            }
        }),
        ...ficha.matriculas.map((matricula) => ({
            clave: `matricula-${matricula.id}`,
            fecha: matricula.enrollmentDate,
            titulo: `Curso ${resumen.cursoPorId.get(matricula.academicYearId)?.name ?? ''}`,
            detalle: resumen.programaPorId.get(matricula.programId)?.name ?? '—',
            estado: matricula.status === 'enrolled' ? ('pendiente' as const) : ('ok' as const),
            tag: estadosMatricula[matricula.status] ?? matricula.status,
            actual: matricula.status === 'enrolled',
        })),
    ].sort((a, b) => b.fecha.localeCompare(a.fecha))

    const practica = ficha.practicaActual
    // Share of the internship period already done (the API has dates, not hours).
    const periodo =
        practica?.endDate && practica.endDate > practica.startDate
            ? Math.round(((Date.parse(hoy) - Date.parse(practica.startDate)) / (Date.parse(practica.endDate) - Date.parse(practica.startDate))) * 100)
            : null
    const empleoActual = ficha.empleos.find((empleo) => !empleo.endDate || empleo.endDate >= hoy)

    return (
        <div className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row">
            <section className="flex w-full shrink-0 lg:w-[440px] flex-col gap-4 rounded-[20px] bg-white p-6">
                <div className="flex items-center gap-4">
                    <Avatar iniciales={ficha.iniciales} tema="perfil" />
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">{ficha.nombre}</h2>
                        <p className="truncate text-sm text-neutro-700">{ficha.alumno.nationalId} · {ficha.alumno.email}</p>
                    </div>
                </div>
                <div className="flex flex-col">
                    <Dato etiqueta="Ciclo formativo" valor={ficha.programa?.name ?? '—'} />
                    <Dato etiqueta="Curso" valor={ficha.curso?.name ?? '—'} />
                    <Dato etiqueta="Fecha de matrícula" valor={formatearFecha(ficha.matricula?.enrollmentDate)} />
                    <Dato etiqueta="Teléfono" valor={ficha.alumno.phone ?? '—'} />
                    <Dato etiqueta="Tutor/a" valor={usuarioTutor ? `${usuarioTutor.firstName} ${usuarioTutor.lastName}` : tutor ? 'Asignado' : '—'} />
                </div>
                {ficha.pendientes.length > 0 && <p className="text-[13px] text-dorado-texto">Falta en la ficha: {ficha.pendientes.join(', ')}.</p>}
                <div className="mt-auto flex gap-3">
                    <Button variant="secondary" onClick={() => setEditando(true)}>Editar ficha</Button>
                    <Link to={`/alumnado/${ficha.alumno.id}/experiencias`} className="flex h-11 items-center rounded-lg bg-verde px-[18px] text-sm font-semibold text-white">
                        Registrar experiencia
                    </Link>
                </div>
            </section>

            <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[20px] bg-white p-6">
                <div className="flex flex-wrap items-center gap-2.5">
                    <CabeceraSeccion icono="calendario" titulo="Trayectoria formativa y profesional" />
                    <Link to={`/alumnado/${ficha.alumno.id}/experiencias`} className="text-sm font-medium text-verde hover:underline">Ver experiencias</Link>
                </div>
                <div className="flex items-center gap-2.5">
                    <p className="font-titulo text-[40px] leading-[1.1] font-bold tracking-[-0.4px] text-verde-oscuro">{ficha.completado} %</p>
                    <p className="text-sm text-neutro-700">de la ficha completada</p>
                </div>
                <BarraProgreso valor={ficha.completado} />
                {hitos.length === 0 ? (
                    <EstadoVacio titulo="Sin trayectoria" texto="Todavía no hay matrículas, prácticas ni empleos registrados." />
                ) : (
                    <ol className="flex flex-col gap-4">
                        {hitos.map((hito) => (
                            <li key={hito.clave} className="flex items-start gap-4 pt-1.5">
                                <span className={`mt-2 size-2.5 shrink-0 rounded-full ${hito.actual ? 'bg-dorado' : 'bg-verde'}`} aria-hidden="true" />
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <p className="font-semibold text-verde-oscuro">{hito.titulo}</p>
                                    <p className="text-sm text-neutro-700">{hito.detalle}</p>
                                </div>
                                <TagEstado estado={hito.estado}>{hito.tag}</TagEstado>
                            </li>
                        ))}
                    </ol>
                )}
            </section>

            <div className="flex w-full shrink-0 lg:w-[500px] flex-col gap-6">
                <section className="flex flex-col gap-4 rounded-[20px] bg-[linear-gradient(135deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-7 text-white">
                    <p className="text-sm">Situación profesional</p>
                    <p className="font-titulo text-[28px] leading-[1.1] font-bold tracking-[-0.28px]">{ficha.situacion}</p>
                    {practica && (
                        <>
                            <div className="flex items-center justify-between gap-4">
                                <p className="text-sm">Prácticas en {empresa(practica.companyId)}</p>
                                <p className="font-semibold">{periodo === null ? `Desde ${formatearFecha(practica.startDate)}` : `${Math.min(periodo, 100)} % del periodo`}</p>
                            </div>
                            {periodo !== null && <BarraProgreso valor={periodo} tono="lima" />}
                        </>
                    )}
                    {!practica && empleoActual && (
                        <p className="text-sm">
                            {empleoActual.position} en {empresa(empleoActual.companyId)} desde {formatearFecha(empleoActual.startDate)}
                        </p>
                    )}
                    <Link to={`/alumnado/${ficha.alumno.id}/experiencias`} className="flex h-11 items-center self-start rounded-lg bg-verde-lima px-[18px] text-sm font-semibold text-verde-oscuro">
                        Ver experiencias
                    </Link>
                </section>
                <section className="flex flex-1 flex-col gap-3.5 rounded-[20px] bg-white p-6">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <CabeceraSeccion icono="alumno" titulo="Competencias" />
                        <p className="text-sm text-neutro-500">{ficha.competencias.length} registradas</p>
                    </div>
                    {ficha.competencias.length === 0 ? (
                        <p className="text-sm text-neutro-500">Sin competencias registradas.</p>
                    ) : (
                        <ul className="flex flex-wrap gap-2">
                            {ficha.competencias.map(({ skill, nivel }) => {
                                // Advanced levels in solid green, the rest outlined (Figma).
                                const fuerte = nivel === 'advanced' || nivel === 'expert'
                                return (
                                    <li key={skill.id} title={nivel ?? undefined} className={`rounded-lg px-3 py-1.5 text-sm ${fuerte ? 'bg-verde-claro text-verde' : 'border border-verde-borde text-neutro-700'}`}>
                                        {skill.name}
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                    <p className="text-[13px] text-neutro-500">Intereses profesionales</p>
                    {ficha.intereses.length === 0 ? (
                        <p className="text-sm text-neutro-500">Sin intereses registrados.</p>
                    ) : (
                        <ul className="flex flex-wrap gap-2">
                            {ficha.intereses.map((interes) => (
                                <li key={interes.id} title={interes.description ?? undefined} className="rounded-lg bg-dorado-claro px-3 py-1.5 text-sm text-dorado-texto">
                                    {interes.name}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
            {editando && <ModalFichaAlumno alumno={ficha.alumno} onCerrar={() => setEditando(false)} onGuardado={recargar} />}
        </div>
    )
}

export default FichaAlumnoPage
