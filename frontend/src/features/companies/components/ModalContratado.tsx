import { useState } from 'react'

import { CampoFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import { internshipService } from '../services/internshipService'
import type { Internship } from '../types/internship'

interface ModalContratadoProps {
    practica: Internship
    onCerrar: () => void
    onGuardado: () => void
}

// "Marcar como contratado": saves wasHired and the hiring date on the internship.
function ModalContratado({ practica, onCerrar, onGuardado }: ModalContratadoProps) {
    const [fecha, setFecha] = useState(practica.hiringDate?.slice(0, 10) ?? '')

    async function guardar() {
        await internshipService.update(practica.id, {
            enrollmentId: practica.enrollmentId,
            companyId: practica.companyId,
            startDate: practica.startDate,
            endDate: practica.endDate,
            wasHired: true,
            hiringDate: fecha,
        })
        onGuardado()
    }

    return (
        <Formulario abierto titulo="Marcar como contratado" accion="Marcar como contratado" onCerrar={onCerrar} onGuardar={guardar}>
            <p className="text-center text-[15px] text-neutro-700">Indica la fecha en la que la empresa de prácticas contrató al alumno.</p>
            <CampoFormulario id="contratado-fecha" etiqueta="Fecha de contratación" type="date" required min={practica.startDate.slice(0, 10)} value={fecha} onChange={(event) => setFecha(event.target.value)} />
        </Formulario>
    )
}

export default ModalContratado
