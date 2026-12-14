import { useState } from 'react'

import { CampoFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import { studentService } from '../services/studentService'
import type { Student } from '../types/student'

interface ModalFichaAlumnoProps {
    alumno: Student
    onCerrar: () => void
    onGuardado: () => void
}

// "Editar ficha": personal data of the student (PUT /students/:id).
function ModalFichaAlumno({ alumno, onCerrar, onGuardado }: ModalFichaAlumnoProps) {
    const [valores, setValores] = useState({
        firstName: alumno.firstName,
        lastName: alumno.lastName,
        nationalId: alumno.nationalId,
        email: alumno.email,
        phone: alumno.phone ?? '',
        birthDate: alumno.birthDate?.slice(0, 10) ?? '',
    })
    const cambiar = (campo: keyof typeof valores) => (event: { target: { value: string } }) => setValores({ ...valores, [campo]: event.target.value })

    async function guardar() {
        await studentService.update(alumno.id, { ...valores, userId: alumno.userId, phone: valores.phone || null, birthDate: valores.birthDate || null })
        onGuardado()
        onCerrar()
    }

    return (
        <Formulario abierto titulo="Editar ficha" onCerrar={onCerrar} onGuardar={guardar}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CampoFormulario id="alumno-nombre" etiqueta="Nombre" required value={valores.firstName} onChange={cambiar('firstName')} />
                <CampoFormulario id="alumno-apellidos" etiqueta="Apellidos" required value={valores.lastName} onChange={cambiar('lastName')} />
                <CampoFormulario id="alumno-dni" etiqueta="DNI/NIE" required value={valores.nationalId} onChange={cambiar('nationalId')} />
                <CampoFormulario id="alumno-correo" etiqueta="Correo" type="email" required value={valores.email} onChange={cambiar('email')} />
                <CampoFormulario id="alumno-telefono" etiqueta="Teléfono" type="tel" value={valores.phone} onChange={cambiar('phone')} />
                <CampoFormulario id="alumno-nacimiento" etiqueta="Fecha de nacimiento" type="date" value={valores.birthDate} onChange={cambiar('birthDate')} />
            </div>
        </Formulario>
    )
}

export default ModalFichaAlumno
