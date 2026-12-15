import { useState } from 'react'

import { CampoFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import type { Student } from '../../students/types/student'
import { surveyInvitationService } from '../services/surveyInvitationService'
import type { Survey } from '../types/survey'

interface ModalInvitacionesProps {
    encuesta: Survey
    alumnos: Student[]
    // Students that already have an invitation to this survey (they are not offered again).
    yaInvitados: Set<number>
    onCerrar: () => void
    onGuardado: () => void
}

// SHA-256 of a random token, in hex: the API stores only the hash of the link token.
async function hashAleatorio() {
    const datos = new TextEncoder().encode(crypto.randomUUID())
    const hash = await crypto.subtle.digest('SHA-256', datos)
    return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

// "Enviar invitaciones": creates one invitation per chosen student.
function ModalInvitaciones({ encuesta, alumnos, yaInvitados, onCerrar, onGuardado }: ModalInvitacionesProps) {
    const disponibles = alumnos.filter((alumno) => !yaInvitados.has(alumno.id))
    const [elegidos, setElegidos] = useState<Set<number>>(new Set())
    const [caduca, setCaduca] = useState('')

    function alternar(id: number) {
        const copia = new Set(elegidos)
        if (copia.has(id)) copia.delete(id)
        else copia.add(id)
        setElegidos(copia)
    }

    async function guardar() {
        if (elegidos.size === 0) throw new Error('Elige al menos un alumno')
        for (const studentId of elegidos) {
            await surveyInvitationService.create({
                surveyId: encuesta.id,
                studentId,
                tokenHash: await hashAleatorio(),
                expiresAt: caduca,
            })
        }
        onGuardado()
    }

    return (
        <Formulario abierto titulo="Enviar invitaciones" accion={`Invitar (${elegidos.size})`} onCerrar={onCerrar} onGuardar={guardar}>
            <p className="text-sm text-neutro-700">Encuesta: {encuesta.title}</p>
            {disponibles.length === 0 ? (
                <p className="text-sm text-neutro-500">Todo el alumnado ya está invitado a esta encuesta.</p>
            ) : (
                <fieldset className="flex max-h-64 flex-col gap-1 overflow-y-auto rounded-lg border border-verde-borde p-2">
                    <legend className="sr-only">Alumnado</legend>
                    {disponibles.map((alumno) => (
                        <label key={alumno.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-verde-oscuro hover:bg-fondo">
                            <input type="checkbox" className="size-4 accent-verde" checked={elegidos.has(alumno.id)} onChange={() => alternar(alumno.id)} />
                            {alumno.firstName} {alumno.lastName}
                            <span className="text-neutro-500">· {alumno.email}</span>
                        </label>
                    ))}
                </fieldset>
            )}
            <CampoFormulario id="invitacion-caduca" etiqueta="Cierra el" type="date" required value={caduca} onChange={(event) => setCaduca(event.target.value)} />
        </Formulario>
    )
}

export default ModalInvitaciones
