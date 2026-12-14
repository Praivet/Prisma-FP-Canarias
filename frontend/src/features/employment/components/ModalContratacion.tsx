import { useState } from 'react'

import { CampoFormulario, SelectorFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import type { Company } from '../../companies/types/company'
import type { Student } from '../../students/types/student'
import { employmentRecordService } from '../services/employmentRecordService'
import type { EmploymentRecord } from '../types/employmentRecord'

interface ModalContratacionProps {
    registro?: EmploymentRecord
    alumnos: Student[]
    empresas: Company[]
    onCerrar: () => void
    onGuardado: () => void
}

// Create or edit a job of a student or graduate (employment record).
function ModalContratacion({ registro, alumnos, empresas, onCerrar, onGuardado }: ModalContratacionProps) {
    const [valores, setValores] = useState({
        studentId: registro ? String(registro.studentId) : '',
        companyId: registro ? String(registro.companyId) : '',
        position: registro?.position ?? '',
        sector: registro?.sector ?? '',
        startDate: registro?.startDate.slice(0, 10) ?? '',
        endDate: registro?.endDate?.slice(0, 10) ?? '',
    })
    const [relacionado, setRelacionado] = useState(registro?.isRelatedToStudies ?? true)
    const cambiar = (campo: keyof typeof valores) => (event: { target: { value: string } }) =>
        setValores({ ...valores, [campo]: event.target.value })

    async function guardar() {
        const payload = {
            studentId: Number(valores.studentId),
            companyId: Number(valores.companyId),
            internshipId: registro?.internshipId ?? null,
            position: valores.position,
            sector: valores.sector || null,
            startDate: valores.startDate,
            endDate: valores.endDate || null,
            isRelatedToStudies: relacionado,
        }
        if (registro) await employmentRecordService.update(registro.id, payload)
        else await employmentRecordService.create(payload)
        onGuardado()
    }

    return (
        <Formulario abierto titulo={registro ? 'Editar contratación' : 'Nueva contratación'} onCerrar={onCerrar} onGuardar={guardar}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectorFormulario
                    id="contratacion-alumno"
                    etiqueta="Alumno"
                    required
                    value={valores.studentId}
                    onChange={cambiar('studentId')}
                    opciones={[{ value: '', label: 'Elige un alumno' }, ...alumnos.map((alumno) => ({ value: String(alumno.id), label: `${alumno.firstName} ${alumno.lastName}` }))]}
                />
                <SelectorFormulario
                    id="contratacion-empresa"
                    etiqueta="Empresa"
                    required
                    value={valores.companyId}
                    onChange={cambiar('companyId')}
                    opciones={[{ value: '', label: 'Elige una empresa' }, ...empresas.map((empresa) => ({ value: String(empresa.id), label: empresa.name }))]}
                />
                <CampoFormulario id="contratacion-puesto" etiqueta="Puesto" required value={valores.position} onChange={cambiar('position')} />
                <CampoFormulario id="contratacion-sector" etiqueta="Sector" value={valores.sector} onChange={cambiar('sector')} />
                <CampoFormulario id="contratacion-inicio" etiqueta="Inicio" type="date" required value={valores.startDate} onChange={cambiar('startDate')} />
                <CampoFormulario id="contratacion-fin" etiqueta="Fin" type="date" min={valores.startDate} value={valores.endDate} onChange={cambiar('endDate')} />
            </div>
            <label className="flex items-center gap-2 text-sm text-neutro-700">
                <input type="checkbox" className="size-4 accent-verde" checked={relacionado} onChange={(event) => setRelacionado(event.target.checked)} />
                Relacionado con los estudios
            </label>
        </Formulario>
    )
}

export default ModalContratacion
