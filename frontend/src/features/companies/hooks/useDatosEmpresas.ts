import { useCallback, useEffect, useMemo, useState } from 'react'

import { academicYearService } from '../../academic/services/academicYearService'
import { professionalFamilyService } from '../../academic/services/professionalFamilyService'
import { trainingProgramService } from '../../academic/services/trainingProgramService'
import type { AcademicYear } from '../../academic/types/academicYear'
import type { ProfessionalFamily } from '../../academic/types/professionalFamily'
import type { TrainingProgram } from '../../academic/types/trainingProgram'
import { employmentRecordService } from '../../employment/services/employmentRecordService'
import type { EmploymentRecord } from '../../employment/types/employmentRecord'
import { studentEnrollmentService } from '../../students/services/studentEnrollmentService'
import { studentService } from '../../students/services/studentService'
import type { Student } from '../../students/types/student'
import type { StudentEnrollment } from '../../students/types/studentEnrollment'
import { companyService } from '../services/companyService'
import { internshipService } from '../services/internshipService'
import type { Company } from '../types/company'
import type { Internship } from '../types/internship'

interface Datos {
    companies: Company[]
    internships: Internship[]
    employmentRecords: EmploymentRecord[]
    students: Student[]
    programs: TrainingProgram[]
    families: ProfessionalFamily[]
    academicYears: AcademicYear[]
    enrollments: StudentEnrollment[]
}

export interface FiltrosEmpresas {
    cursoId: string
    familiaId: string
    busqueda: string
}

// Data of the "Empresas y prácticas" area, shared by its four tabs.
export function useDatosEmpresas() {
    const [datos, setDatos] = useState<Datos | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [filtros, setFiltros] = useState<FiltrosEmpresas>({ cursoId: '', familiaId: '', busqueda: '' })
    // Changing it asks the effect to load everything again (after creating, editing or deleting).
    const [version, setVersion] = useState(0)
    const recargar = useCallback(() => setVersion((valor) => valor + 1), [])

    useEffect(() => {
        let activo = true
        Promise.all([
            companyService.getAll(),
            internshipService.getAll(),
            employmentRecordService.getAll(),
            studentService.getAll(),
            trainingProgramService.getAll(),
            professionalFamilyService.getAll(),
            academicYearService.getAll(),
            studentEnrollmentService.getAll(),
        ])
            .then(([companies, internships, employmentRecords, students, programs, families, academicYears, enrollments]) => {
                if (activo) setDatos({ companies, internships, employmentRecords, students, programs, families, academicYears, enrollments })
            })
            .catch((err: unknown) => {
                if (activo) setError(err instanceof Error ? err.message : 'No se han podido cargar los datos')
            })
        return () => {
            activo = false
        }
    }, [version])

    const ayudas = useMemo(() => {
        if (!datos) return null
        const matriculaPorId = new Map(datos.enrollments.map((matricula) => [matricula.id, matricula]))
        const alumnoPorId = new Map(datos.students.map((alumno) => [alumno.id, alumno]))
        const empresaPorId = new Map(datos.companies.map((empresa) => [empresa.id, empresa]))
        const programaPorId = new Map(datos.programs.map((programa) => [programa.id, programa]))

        const alumnoDePractica = (practica: Internship) => alumnoPorId.get(matriculaPorId.get(practica.enrollmentId)?.studentId ?? -1)
        const programaDePractica = (practica: Internship) => programaPorId.get(matriculaPorId.get(practica.enrollmentId)?.programId ?? -1)
        const nombreAlumno = (alumno?: Student) => (alumno ? `${alumno.firstName} ${alumno.lastName}` : '—')

        const texto = filtros.busqueda.trim().toLowerCase()
        const cursoId = Number(filtros.cursoId) || null
        const familiaId = Number(filtros.familiaId) || null

        // Year and family filters use the enrollment of the internship.
        const practicas = datos.internships.filter((practica) => {
            const matricula = matriculaPorId.get(practica.enrollmentId)
            if (cursoId && matricula?.academicYearId !== cursoId) return false
            if (familiaId && programaPorId.get(matricula?.programId ?? -1)?.familyId !== familiaId) return false
            if (!texto) return true
            const empresa = empresaPorId.get(practica.companyId)
            return `${nombreAlumno(alumnoDePractica(practica))} ${empresa?.name ?? ''} ${empresa?.sector ?? ''}`.toLowerCase().includes(texto)
        })

        const empresas = datos.companies.filter((empresa) =>
            !texto || `${empresa.name} ${empresa.taxId} ${empresa.sector ?? ''} ${empresa.city ?? ''}`.toLowerCase().includes(texto),
        )

        const contrataciones = datos.employmentRecords.filter((registro) =>
            !texto || `${nombreAlumno(alumnoPorId.get(registro.studentId))} ${empresaPorId.get(registro.companyId)?.name ?? ''} ${registro.position}`.toLowerCase().includes(texto),
        )

        return {
            practicas,
            empresas,
            contrataciones,
            empresaPorId,
            alumnoPorId,
            alumnoDePractica,
            programaDePractica,
            nombreAlumno,
            opcionesCurso: [
                { value: '', label: 'Todos los cursos' },
                ...datos.academicYears.map((curso) => ({ value: String(curso.id), label: `Curso ${curso.name}` })),
            ],
            opcionesFamilia: [
                { value: '', label: 'Todas las familias' },
                ...datos.families.map((familia) => ({ value: String(familia.id), label: familia.name })),
            ],
        }
    }, [datos, filtros])

    return { datos, ayudas, error, filtros, setFiltros, recargar }
}
