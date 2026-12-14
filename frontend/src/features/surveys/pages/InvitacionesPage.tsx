import { useState } from 'react'

import EstadoVacio from '../../../components/ui/EstadoVacio'
import ModalConfirmar from '../../../components/ui/ModalConfirmar'
import Tabla from '../../../components/ui/Tabla'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import { useEncuestas } from '../hooks/useEncuestas'
import { surveyInvitationService } from '../services/surveyInvitationService'
import type { SurveyInvitation } from '../types/surveyInvitation'
import { formatearFecha } from '../../../config/preferencias'

function formatoFecha(fecha: string | null) {
    return formatearFecha(fecha)
}

// Tab "Invitaciones": who was invited to the chosen survey and whether they answered.
function InvitacionesPage() {
    const { resumen, recargar } = useEncuestas()
    const [borrando, setBorrando] = useState<SurveyInvitation | null>(null)
    if (!resumen?.encuesta) return <EstadoVacio titulo="Sin encuesta" texto="Crea una encuesta desde la pestaña Resumen." />

    const estadoDe = (invitacion: SurveyInvitation) =>
        invitacion.completedAt || resumen.conRespuesta.has(invitacion.id) ? 'respondida' : Date.parse(invitacion.expiresAt) < Date.parse(new Date().toISOString().slice(0, 10)) ? 'caducada' : 'pendiente'

    return (
        <TarjetaLista titulo={`Invitaciones · ${resumen.encuesta.title}`} icono="alumno">
            {resumen.invitaciones.length === 0 ? (
                <EstadoVacio titulo="Sin invitaciones" texto="Envía invitaciones desde la pestaña Resumen." />
            ) : (
                <Tabla<SurveyInvitation>
                    filas={resumen.invitaciones}
                    clave={(invitacion) => invitacion.id}
                    columnas={[
                        {
                            titulo: 'Alumno',
                            celda: (invitacion) => {
                                const alumno = resumen.alumnoPorId.get(invitacion.studentId)
                                return alumno ? `${alumno.firstName} ${alumno.lastName}` : '—'
                            },
                        },
                        { titulo: 'Enviada', celda: (invitacion) => formatoFecha(invitacion.sentAt) },
                        { titulo: 'Cierra', celda: (invitacion) => formatoFecha(invitacion.expiresAt) },
                        {
                            titulo: 'Estado',
                            celda: (invitacion) => {
                                const estado = estadoDe(invitacion)
                                return <TagEstado estado={estado === 'respondida' ? 'ok' : estado === 'pendiente' ? 'pendiente' : 'neutro'}>{estado[0].toUpperCase() + estado.slice(1)}</TagEstado>
                            },
                        },
                        {
                            titulo: 'Acciones',
                            celda: (invitacion) => (
                                <button type="button" className="font-semibold text-peligro hover:underline" onClick={() => setBorrando(invitacion)}>
                                    Anular
                                </button>
                            ),
                        },
                    ]}
                />
            )}
            <ModalConfirmar
                abierto={borrando !== null}
                titulo="¿Anular invitación?"
                texto="Se borrará la invitación y su enlace dejará de funcionar."
                accion="Anular"
                onCerrar={() => setBorrando(null)}
                onConfirmar={async () => {
                    if (borrando) await surveyInvitationService.remove(borrando.id)
                    recargar()
                }}
            />
        </TarjetaLista>
    )
}

export default InvitacionesPage
