import { useState } from 'react'

import iconoEnviar from '../../../assets/encuestas/enviar.svg'
import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import ModalInvitaciones from '../components/ModalInvitaciones'
import ModalPlantilla from '../components/ModalPlantilla'
import TarjetaPregunta from '../components/TarjetaPregunta'
import { useEncuestas } from '../hooks/useEncuestas'
import { formatearFecha } from '../../../config/preferencias'

// Ring with the answer rate (Figma "Tasa de respuesta"), drawn from the real figure.
function Anillo({ porcentaje }: { porcentaje: number }) {
    const radio = 61
    const perimetro = 2 * Math.PI * radio
    return (
        <div className="relative size-[140px] shrink-0">
            <svg viewBox="0 0 140 140" className="size-full -rotate-90" aria-hidden="true">
                <circle cx="70" cy="70" r={radio} fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="18" />
                <circle cx="70" cy="70" r={radio} fill="none" stroke="var(--color-verde-lima)" strokeWidth="18" strokeLinecap="round" strokeDasharray={`${(porcentaje / 100) * perimetro} ${perimetro}`} />
            </svg>
            <p className="absolute inset-0 flex items-center justify-center font-titulo text-[28px] font-bold tracking-[-0.28px] text-white">{porcentaje} %</p>
        </div>
    )
}

// Figma "F · Encuestas a egresados", tab Resumen.
function EncuestasResumenPage() {
    const { datos, resumen, recargar } = useEncuestas()
    const [modal, setModal] = useState<'invitar' | 'plantilla' | 'nueva' | null>(null)
    if (!datos || !resumen) return null

    if (!resumen.encuesta) {
        return (
            <div className="flex flex-1 flex-col items-center gap-4">
                <EstadoVacio titulo="Todavía no hay encuestas" texto="Crea la primera encuesta para poder invitar al alumnado egresado." />
                <Button onClick={() => setModal('nueva')}>Nueva encuesta</Button>
                {modal === 'nueva' && <ModalPlantilla preguntas={[]} onCerrar={() => setModal(null)} onGuardado={recargar} />}
            </div>
        )
    }

    const maximo = Math.max(...resumen.grafica, 1)

    return (
        <div className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row">
            <section className="flex w-full shrink-0 lg:w-[520px] flex-col gap-5 rounded-[20px] bg-[linear-gradient(117deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-7">
                <p className="self-start rounded-md bg-white/12 px-2.5 py-1 text-xs font-medium text-white/85">
                    {resumen.encuesta.isActive ? 'Activa' : 'Inactiva'}
                </p>
                <h2 className="font-titulo text-[32px] leading-[1.1] font-bold tracking-[-0.32px] text-white">{resumen.encuesta.title}</h2>
                <p className="text-white/75">{resumen.encuesta.description ?? 'Sin descripción.'}</p>
                <div className="flex items-center gap-6">
                    <Anillo porcentaje={resumen.tasa} />
                    <div className="flex flex-col gap-1">
                        <p className="font-semibold text-white">Tasa de respuesta</p>
                        <p className="text-sm text-white/70">
                            {resumen.respondidas} respuestas de {resumen.totalInvitaciones} invitaciones enviadas.
                        </p>
                    </div>
                </div>
                <div className="flex gap-3 pt-5">
                    <Button variant="onDark" onClick={() => setModal('invitar')}>Enviar invitaciones</Button>
                    <Button variant="ghostOnDark" onClick={() => setModal('plantilla')}>Ver plantilla</Button>
                </div>
                <button type="button" className="mt-auto self-start text-sm font-semibold text-white/80 underline-offset-2 hover:underline" onClick={() => setModal('nueva')}>
                    Crear otra encuesta
                </button>
            </section>

            <div className="flex min-w-0 flex-1 flex-col gap-6">
                <section className="flex flex-col gap-4 rounded-[20px] bg-white p-6">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-8 items-center justify-center rounded-full bg-verde-claro">
                            <img src={iconoEnviar} alt="" className="size-4" />
                        </div>
                        <h2 className="flex-1 font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Respuestas recibidas desde el envío</h2>
                        <p className="rounded-md bg-fondo px-2 py-0.5 text-xs font-medium text-neutro-500">Acumulado</p>
                    </div>
                    {/* Cumulative answers: each bar is a time step from the first sending to today. */}
                    <div className="flex h-[150px] items-end gap-2.5" role="img" aria-label={`${resumen.respondidas} invitaciones con respuesta hasta hoy`}>
                        {resumen.grafica.map((valor, indice) => (
                            <div
                                key={indice}
                                title={`${valor} respuestas`}
                                className={`flex-1 rounded-t-md ${indice >= resumen.grafica.length - 4 ? 'bg-linear-to-b from-verde-seleccion to-verde' : 'bg-verde-borde'}`}
                                style={{ height: `${Math.max((valor / maximo) * 100, 4)}%` }}
                            />
                        ))}
                    </div>
                    <div className="flex justify-between text-xs font-medium text-neutro-500">
                        <p>{formatearFecha(resumen.inicio)}</p>
                        <p>Hoy</p>
                    </div>
                </section>

                {resumen.resultados.length === 0 ? (
                    <EstadoVacio titulo="Sin preguntas" texto="Añade preguntas a la encuesta desde «Ver plantilla»." />
                ) : (
                    <div className="flex flex-1 flex-col gap-6 lg:flex-row">
                        {resumen.resultados.slice(0, 3).map((resultado, indice) => (
                            <TarjetaPregunta key={resultado.pregunta.id} numero={indice + 1} resultado={resultado} />
                        ))}
                    </div>
                )}
            </div>

            {modal === 'invitar' && (
                <ModalInvitaciones
                    encuesta={resumen.encuesta}
                    alumnos={datos.students}
                    yaInvitados={new Set(datos.invitations.filter((invitacion) => invitacion.surveyId === resumen.encuesta?.id).map((invitacion) => invitacion.studentId))}
                    onCerrar={() => setModal(null)}
                    onGuardado={recargar}
                />
            )}
            {modal === 'plantilla' && <ModalPlantilla encuesta={resumen.encuesta} preguntas={resumen.preguntas} onCerrar={() => setModal(null)} onGuardado={recargar} />}
            {modal === 'nueva' && <ModalPlantilla preguntas={[]} onCerrar={() => setModal(null)} onGuardado={recargar} />}
        </div>
    )
}

export default EncuestasResumenPage
