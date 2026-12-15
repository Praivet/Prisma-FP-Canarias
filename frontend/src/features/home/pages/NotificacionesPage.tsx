import { useState, type ComponentProps } from 'react'
import { Link } from 'react-router-dom'

import iconoPunto from '../../../assets/icons/punto.svg'
import CabeceraSeccion from '../../../components/ui/CabeceraSeccion'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import FilaAjuste from '../../../components/ui/FilaAjuste'
import Icono from '../../../components/ui/Icono'
import Interruptor from '../../../components/ui/Interruptor'
import { formatearFecha, guardarPreferencias, type Preferencias } from '../../../config/preferencias'
import { usePreferencias } from '../../../hooks/usePreferencias'
import { useSession } from '../../../hooks/useSession'
import type { Session } from '../../../services/session'
import CabeceraInicio from '../components/CabeceraInicio'
import { useResumen } from '../hooks/useResumen'

type Tipo = 'novedad' | 'solicitud' | 'centro'

interface Notificacion {
    clave: string
    tipo: Tipo
    icono: ComponentProps<typeof Icono>['nombre']
    titulo: string
    texto: string
    fecha: string | null
    accion?: { texto: string; to: string }
}

const filtros: { valor: Tipo | 'todas' | 'sin-leer'; texto: string }[] = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'sin-leer', texto: 'Sin leer' },
    { valor: 'solicitud', texto: 'Solicitudes' },
    { valor: 'centro', texto: 'Avisos del centro' },
]

// "Hace 5 min", "Hace 3 h" or the date, like the Figma.
function cuando(fecha: string | null, ahora: number) {
    if (!fecha) return ''
    const minutos = Math.floor((ahora - Date.parse(fecha)) / 60000)
    if (minutos < 60) return `Hace ${Math.max(minutos, 1)} min`
    if (minutos < 24 * 60) return `Hace ${Math.floor(minutos / 60)} h`
    return formatearFecha(fecha)
}

// Read notifications are remembered per user in this browser (the backend has no notifications table).
function claveLeidas(userId: number) {
    return `prisma-fp-leidas-${userId}`
}

function leerLeidas(userId: number) {
    try {
        return new Set<string>(JSON.parse(localStorage.getItem(claveLeidas(userId)) ?? '[]'))
    } catch {
        return new Set<string>()
    }
}

// Figma "B3 · Inicio · Notificaciones".
function NotificacionesPage() {
    const session = useSession() as Session
    const { resumen, error } = useResumen(session)
    const preferencias = usePreferencias()
    const [filtro, setFiltro] = useState<(typeof filtros)[number]['valor']>('todas')
    const [leidas, setLeidas] = useState(() => leerLeidas(session.userId))
    const [ahora] = useState(() => Date.now())

    function marcar(claves: string[]) {
        const copia = new Set([...leidas, ...claves])
        localStorage.setItem(claveLeidas(session.userId), JSON.stringify([...copia]))
        setLeidas(copia)
    }

    // Notifications built from the data of the summary: new internships, consents and new jobs.
    const notificaciones: Notificacion[] = []
    if (resumen) {
        for (const aviso of resumen.avisos) {
            if (aviso.icono === 'privacidad') {
                notificaciones.push({ clave: aviso.clave, tipo: 'solicitud', icono: 'privacidad', titulo: aviso.titulo, texto: `${aviso.detalle} a la solicitud de consentimiento.`, fecha: aviso.fecha, accion: { texto: 'Ver alumnado', to: '/alumnado' } })
            } else {
                notificaciones.push({ clave: aviso.clave, tipo: 'novedad', icono: 'empresa', titulo: aviso.titulo, texto: aviso.detalle, fecha: aviso.fecha })
            }
        }
        for (const fila of resumen.filas.filter((item) => item.clave.startsWith('experiencia-'))) {
            notificaciones.push({ clave: fila.clave, tipo: 'novedad', icono: 'empresa', titulo: 'Nueva experiencia laboral', texto: `${fila.nombre} tiene una experiencia nueva por revisar.`, fecha: fila.fecha, accion: { texto: 'Revisar', to: '/empresas/contrataciones' } })
        }
        notificaciones.sort((a, b) => Date.parse(b.fecha ?? '') - Date.parse(a.fecha ?? ''))
    }
    const visibles = notificaciones.filter((item) =>
        filtro === 'todas' ? true : filtro === 'sin-leer' ? !leidas.has(item.clave) : item.tipo === filtro,
    )
    const sinLeer = notificaciones.filter((item) => !leidas.has(item.clave))

    const cambiar = (campo: keyof Preferencias) => (valor: boolean) => guardarPreferencias({ ...preferencias, [campo]: valor })

    let lista
    if (error) lista = <EstadoVacio titulo="No se han podido cargar las notificaciones" texto={error} error />
    else if (!resumen) lista = <p role="status" className="py-6 text-sm text-neutro-500">Cargando…</p>
    else if (visibles.length === 0)
        lista = (
            <EstadoVacio
                titulo="Nada por aquí"
                texto={filtro === 'centro' ? 'El centro todavía no puede publicar avisos: falta esa parte en el backend.' : 'No hay notificaciones en este apartado.'}
            />
        )
    else
        lista = (
            <ul className="flex flex-col">
                {visibles.map((item) => {
                    const nueva = preferencias.avisosPlataforma && !leidas.has(item.clave)
                    return (
                        <li key={item.clave} className="flex items-start gap-3.5 border-b border-verde-borde py-3.5 last:border-0">
                            <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${nueva ? 'bg-verde-claro' : 'bg-fondo'}`}>
                                <Icono nombre={item.icono} className="size-[18px]" />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <p className="flex items-center gap-2 text-[15px] font-semibold text-verde-oscuro">
                                    {item.titulo}
                                    {nueva && <img src={iconoPunto} alt="Sin leer" className="size-2" />}
                                </p>
                                <p className="text-sm text-neutro-700">{item.texto}</p>
                            </div>
                            {item.accion && (
                                <Link
                                    to={item.accion.to}
                                    onClick={() => marcar([item.clave])}
                                    className="flex h-11 shrink-0 items-center rounded-lg border border-verde-borde bg-white px-[18px] text-sm font-semibold text-verde-oscuro"
                                >
                                    {item.accion.texto}
                                </Link>
                            )}
                            <div className="flex shrink-0 flex-col items-end gap-1">
                                <p className="text-[13px] text-neutro-500">{cuando(item.fecha, ahora)}</p>
                                {nueva && (
                                    <button type="button" className="text-[13px] font-semibold text-verde hover:underline" onClick={() => marcar([item.clave])}>
                                        Marcar como leída
                                    </button>
                                )}
                            </div>
                        </li>
                    )
                })}
            </ul>
        )

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraInicio avisos={resumen ? sinLeer.length : undefined} />
            <main className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row px-4 py-5 lg:px-12 lg:py-8">
                <section className="flex min-w-0 flex-1 flex-col gap-1 rounded-[20px] bg-white p-6">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <CabeceraSeccion icono="notificaciones" titulo="Notificaciones" />
                        <div role="group" aria-label="Filtrar notificaciones" className="flex flex-wrap gap-2.5">
                            {filtros.map((item) => (
                                <button
                                    key={item.valor}
                                    type="button"
                                    aria-pressed={filtro === item.valor}
                                    onClick={() => setFiltro(item.valor)}
                                    className="rounded-[20px] border border-verde-borde px-3.5 py-2 text-sm font-medium text-verde-oscuro aria-pressed:border-verde-oscuro aria-pressed:bg-verde-oscuro aria-pressed:text-white"
                                >
                                    {item.texto}
                                </button>
                            ))}
                        </div>
                    </div>
                    {sinLeer.length > 0 && (
                        <button type="button" className="self-end text-[13px] font-semibold text-verde hover:underline" onClick={() => marcar(sinLeer.map((item) => item.clave))}>
                            Marcar todas como leídas
                        </button>
                    )}
                    {lista}
                </section>

                <div className="flex w-full shrink-0 lg:w-[500px] flex-col gap-6">
                    <section className="flex flex-1 flex-col gap-4 rounded-[20px] bg-[linear-gradient(135deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-7">
                        <p className="text-sm text-white">Pendientes de atender</p>
                        <p className="font-titulo text-[32px] leading-[1.1] font-bold tracking-[-0.32px] text-white">
                            {resumen ? `${resumen.pendientes} ${resumen.pendientes === 1 ? 'solicitud' : 'solicitudes'}` : '—'}
                        </p>
                        <p className="text-sm text-verde-lima">
                            {resumen?.solicitud
                                ? `La más antigua lleva ${resumen.solicitud.dias} ${resumen.solicitud.dias === 1 ? 'día' : 'días'} sin respuesta.`
                                : 'No hay solicitudes de consentimiento sin responder.'}
                        </p>
                        <Link to="/alumnado" className="flex h-11 items-center self-start rounded-lg bg-verde-lima px-[18px] text-sm font-semibold text-verde-oscuro">
                            Ver solicitudes
                        </Link>
                    </section>
                    <section className="flex flex-1 flex-col rounded-[20px] bg-white p-6">
                        <div className="flex"><CabeceraSeccion icono="enviar" titulo="Avisos por correo" /></div>
                        <div className="flex flex-col pt-1">
                            <FilaAjuste titulo="Solicitudes del alumnado" descripcion="Te escribimos al momento">
                                <Interruptor activo={preferencias.correoSolicitudes} onCambiar={cambiar('correoSolicitudes')} />
                            </FilaAjuste>
                            <FilaAjuste titulo="Cambios en experiencias" descripcion="Resumen diario">
                                <Interruptor activo={preferencias.correoExperiencias} onCambiar={cambiar('correoExperiencias')} />
                            </FilaAjuste>
                            <FilaAjuste titulo="Avisos del centro" descripcion="Solo en la plataforma">
                                <Interruptor activo={preferencias.correoAvisos} onCambiar={cambiar('correoAvisos')} />
                            </FilaAjuste>
                        </div>
                        <p className="mt-auto pt-2 text-xs text-neutro-500">Se guarda tu preferencia; el envío de correos aún no existe en el backend.</p>
                    </section>
                </div>
            </main>
        </div>
    )
}

export default NotificacionesPage
