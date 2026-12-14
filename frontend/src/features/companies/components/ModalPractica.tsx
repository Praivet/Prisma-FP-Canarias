import { useState } from 'react'

import { CampoFormulario, SelectorFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import type { Student } from '../../students/types/student'
import type { StudentEnrollment } from '../../students/types/studentEnrollment'
import { internshipService } from '../services/internshipService'
import type { Company } from '../types/company'
import type { Internship } from '../types/internship'

interface ModalPracticaProps {
    practica?: Internship
    empresas: Company[]
    matriculas: StudentEnrollment[]
    alumnoPorId: Map<number, Student>
    onCerrar: () => void
    onGuardado: () => void
}

// Create or edit an internship (student enrollment + company + dates).
function ModalPractica({ practica, empresas, matriculas, alumnoPorId, onCerrar, onGuardado }: ModalPracticaProps) {
    const [valores, setValores] = useState({
        enrollmentId: practica ? String(practica.enrollmentId) : '',
        companyId: practica ? String(practica.companyId) : '',
        startDate: practica?.startDate.slice(0, 10) ?? '',
        endDate: practica?.endDate?.slice(0, 10) ?? '',
    })
    const cambiar = (campo: keyof typeof valores) => (event: { target: { value: string } }) =>
        setValores({ ...valores, [campo]: event.target.value })

    async function guardar() {
        const payload = {
            enrollmentId: Number(valores.enrollmentId),
            companyId: Number(valores.companyId),
            startDate: valores.startDate,
            endDate: valores.endDate || null,
            // Editing keeps the hiring data as they were.
            wasHired: practica?.wasHired ?? false,
            hiringDate: practica?.hiringDate ?? null,
        }
        if (practica) await internshipService.update(practica.id, payload)
        else await internshipService.create(payload)
        onGuardado()
    }

    const nombre = (matricula: StudentEnrollment) => {
        const alumno = alumnoPorId.get(matricula.studentId)
        return alumno ? `${alumno.firstName} ${alumno.lastName} (matrícula ${matricula.id})` : `Matrícula ${matricula.id}`
    }

    return (
        <Formulario abierto titulo={practica ? 'Editar práctica' : 'Nueva práctica'} onCerrar={onCerrar} onGuardar={guardar}>
            <SelectorFormulario
                id="practica-matricula"
                etiqueta="Alumno"
                required
                value={valores.enrollmentId}
                onChange={cambiar('enrollmentId')}
                opciones={[{ value: '', label: 'Elige un alumno' }, ...matriculas.map((matricula) => ({ value: String(matricula.id), label: nombre(matricula) }))]}
            />
            <SelectorFormulario
                id="practica-empresa"
                etiqueta="Empresa"
                required
                value={valores.companyId}
                onChange={cambiar('companyId')}
                opciones={[{ value: '', label: 'Elige una empresa' }, ...empresas.map((empresa) => ({ value: String(empresa.id), label: empresa.name }))]}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CampoFormulario id="practica-inicio" etiqueta="Inicio" type="date" required value={valores.startDate} onChange={cambiar('startDate')} />
                <CampoFormulario id="practica-fin" etiqueta="Fin" type="date" min={valores.startDate} value={valores.endDate} onChange={cambiar('endDate')} />
            </div>
        </Formulario>
    )
}

export default ModalPractica
