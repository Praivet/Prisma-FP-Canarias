import { useCallback, useEffect, useMemo, useState } from 'react'

import type { Session } from '../../../services/session'
import { academicYearService } from '../../academic/services/academicYearService'
import { trainingProgramService } from '../../academic/services/trainingProgramService'
import { tutorAssignmentService } from '../../academic/services/tutorAssignmentService'
import type { AcademicYear } from '../../academic/types/academicYear'
import type { TrainingProgram } from '../../academic/types/trainingProgram'
import type { TutorAssignment } from '../../academic/types/tutorAssignment'
import { userService } from '../../auth/services/userService'
import type { User } from '../../auth/types/user'
import { companyService } from '../../companies/services/companyService'
import { internshipService } from '../../companies/services/internshipService'
import type { Company } from '../../companies/types/company'
import type { Internship } from '../../companies/types/internship'
import { FINALIDAD } from '../../consents/hooks/useMiArea'
import { consentService } from '../../consents/services/consentService'
import type { Consent } from '../../consents/types/consent'
import { employmentRecordService } from '../../employment/services/employmentRecordService'
import type { EmploymentRecord } from '../../employment/types/employmentRecord'
import { skillService } from '../services/skillService'
import { studentEnrollmentService } from '../services/studentEnrollmentService'
import { studentInterestService } from '../services/studentInterestService'
import { studentService } from '../services/studentService'
import { studentSkillService } from '../services/studentSkillService'
import type { Skill } from '../types/skill'
import type { Student } from '../types/student'
import type { StudentEnrollment } from '../types/studentEnrollment'
import type { StudentInterest } from '../types/studentInterest'
import type { StudentSkill } from '../types/studentSkill'

interface Datos {
    students: Student[]
    consents: Consent[]
    internships: Internship[]
    companies: Company[]
    employmentRecords: EmploymentRecord[]
    programs: TrainingProgram[]
    academicYears: AcademicYear[]
    skills: Skill[]
    studentSkills: StudentSkill[]
    interests: StudentInterest[]
    tutorAssignments: TutorAssignment[]
    // Only ADMIN can read the users (names of the tutors); null for the other roles.
    users: User[] | null
    // null when /student-enrollments fails: cycle, year and internships cannot be linked to the student.
    enrollments: StudentEnrollment[]
}

export type Situacion = 'Contratado/a' | 'En prácticas' | 'Ficha incompleta' | 'Sin prácticas'

export interface FichaAlumno {
    alumno: Student
    nombre: string
    iniciales: string
    matriculas: StudentEnrollment[]
    matricula: StudentEnrollment | null
    programa: TrainingProgram | null
    curso: AcademicYear | null
    practicas: Internship[]
    practicaActual: Internship | null
    empleos: EmploymentRecord[]
    consentimiento: Consent | null
    competencias: { skill: Skill; nivel: string | null }[]
    intereses: StudentInterest[]
    completado: number
    pendientes: string[]
    situacion: Situacion
    actualizado: string | null
}

export interface FiltrosAlumnado {
    cursoId: string
    cicloId: string
    busqueda: string
    situacion: string
    consentimiento: string
}

// Fields that make a file "complete"; the missing ones are listed to the tutor.
function camposPendientes(alumno: Student, competencias: number, intereses: number) {
    const pendientes: string[] = []
    if (!alumno.phone) pendientes.push('teléfono')
    if (!alumno.birthDate) pendientes.push('fecha de nacimiento')
    if (!alumno.nationalId) pendientes.push('DNI/NIE')
    if (!alumno.email) pendientes.push('correo')
    if (competencias === 0) pendientes.push('competencias')
    if (intereses === 0) pendientes.push('intereses')
    return pendientes
}

const CAMPOS = 6

// Data of the "Alumnado" area (C1–C3), shared by its three tabs.
export function useDatosAlumnado(session: Session) {
    const [datos, setDatos] = useState<Datos | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [filtros, setFiltros] = useState<FiltrosAlumnado>({ cursoId: '', cicloId: '', busqueda: '', situacion: '', consentimiento: '' })
    const [version, setVersion] = useState(0)
    const recargar = useCallback(() => setVersion((valor) => valor + 1), [])
    const [hoy] = useState(() => new Date().toISOString().slice(0, 10))

    useEffect(() => {
        let activo = true
        Promise.all([
            studentService.getAll(),
            consentService.getAll(),
            internshipService.getAll(),
            companyService.getAll(),
            employmentRecordService.getAll(),
            trainingProgramService.getAll(),
            academicYearService.getAll(),
            skillService.getAll(),
            studentSkillService.getAll(),
            studentInterestService.getAll(),
            tutorAssignmentService.getAll().catch(() => []),
            userService.getAll().catch(() => null),
            studentEnrollmentService.getAll(),
        ])
            .then(([students, consents, internships, companies, employmentRecords, programs, academicYears, skills, studentSkills, interests, tutorAssignments, users, enrollments]) => {
                if (activo) setDatos({ students, consents, internships, companies, employmentRecords, programs, academicYears, skills, studentSkills, interests, tutorAssignments, users, enrollments })
            })
            .catch((err: unknown) => {
                if (activo) setError(err instanceof Error ? err.message : 'No se ha podido cargar el alumnado')
            })
        return () => {
            activo = false
        }
    }, [version])

    const resumen = useMemo(() => {
        if (!datos) return null
        const programaPorId = new Map(datos.programs.map((programa) => [programa.id, programa]))
        const cursoPorId = new Map(datos.academicYears.map((curso) => [curso.id, curso]))
        const skillPorId = new Map(datos.skills.map((skill) => [skill.id, skill]))
        const empresaPorId = new Map(datos.companies.map((empresa) => [empresa.id, empresa]))
        const cursoActivo = datos.academicYears.find((curso) => curso.isActive)

        const fichas: FichaAlumno[] = datos.students.map((alumno) => {
            const matriculas = datos.enrollments
                .filter((matricula) => matricula.studentId === alumno.id)
                .sort((a, b) => Date.parse(b.enrollmentDate) - Date.parse(a.enrollmentDate))
            const matricula = matriculas.find((item) => item.academicYearId === cursoActivo?.id) ?? matriculas[0] ?? null
            const idsMatricula = new Set(matriculas.map((item) => item.id))
            const practicas = datos.internships.filter((practica) => idsMatricula.has(practica.enrollmentId))
            const practicaActual = practicas.find((practica) => practica.startDate <= hoy && (!practica.endDate || practica.endDate >= hoy)) ?? null
            const empleos = datos.employmentRecords
                .filter((registro) => registro.studentId === alumno.id)
                .sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate))
            const consentimiento =
                datos.consents
                    .filter((consent) => consent.studentId === alumno.id && consent.purpose === FINALIDAD)
                    .sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))[0] ?? null
            const competencias = datos.studentSkills
                .filter((item) => item.studentId === alumno.id && skillPorId.has(item.skillId))
                .map((item) => ({ skill: skillPorId.get(item.skillId) as Skill, nivel: item.proficiencyLevel }))
            const intereses = datos.interests.filter((interes) => interes.studentId === alumno.id)
            const pendientes = camposPendientes(alumno, competencias.length, intereses.length)

            // Order of priority of the "Situación" tag of the Figma.
            let situacion: Situacion = 'Sin prácticas'
            if (empleos.some((empleo) => !empleo.endDate || empleo.endDate >= hoy)) situacion = 'Contratado/a'
            else if (practicaActual) situacion = 'En prácticas'
            else if (pendientes.length > 0) situacion = 'Ficha incompleta'

            const fechas = [alumno.updatedAt, ...empleos.map((empleo) => empleo.updatedAt), ...practicas.map((practica) => practica.updatedAt)].filter(Boolean) as string[]
            return {
                alumno,
                nombre: `${alumno.firstName} ${alumno.lastName}`,
                iniciales: `${alumno.firstName[0] ?? ''}${alumno.lastName[0] ?? ''}`.toUpperCase(),
                matriculas,
                matricula,
                programa: programaPorId.get(matricula?.programId ?? -1) ?? null,
                curso: cursoPorId.get(matricula?.academicYearId ?? -1) ?? null,
                practicas,
                practicaActual,
                empleos,
                consentimiento,
                competencias,
                intereses,
                completado: Math.round(((CAMPOS - pendientes.length) / CAMPOS) * 100),
                pendientes,
                situacion,
                actualizado: fechas.sort().at(-1) ?? null,
            }
        })

        // A teacher only sees the students of the cycles they tutor (needs enrollments).
        const soloTutor = session.roles.includes('TEACHER') && !session.roles.some((rol) => rol === 'ADMIN' || rol === 'COORDINATOR')
        const ciclosTutor = new Set(datos.tutorAssignments.filter((asignacion) => asignacion.tutorId === session.userId).map((asignacion) => asignacion.programId))

        const cursoId = Number(filtros.cursoId) || null
        const cicloId = Number(filtros.cicloId) || null
        const texto = filtros.busqueda.trim().toLowerCase()
        const filtradas = fichas.filter((ficha) => {
            if (soloTutor && !ficha.matriculas.some((matricula) => ciclosTutor.has(matricula.programId))) return false
            if (cursoId && !ficha.matriculas.some((matricula) => matricula.academicYearId === cursoId)) return false
            if (cicloId && !ficha.matriculas.some((matricula) => matricula.programId === cicloId)) return false
            if (filtros.situacion && ficha.situacion !== filtros.situacion) return false
            if (filtros.consentimiento && (ficha.consentimiento?.status ?? 'sin-respuesta') !== filtros.consentimiento) return false
            return !texto || `${ficha.nombre} ${ficha.alumno.nationalId} ${ficha.alumno.email} ${ficha.programa?.name ?? ''}`.toLowerCase().includes(texto)
        })

        return {
            fichas: filtradas,
            fichaPorId: new Map(fichas.map((ficha) => [ficha.alumno.id, ficha])),
            empresaPorId,
            programaPorId,
            cursoPorId,
            opcionesCurso: [
                { value: '', label: 'Todos los cursos' },
                ...datos.academicYears.map((curso) => ({ value: String(curso.id), label: `Curso ${curso.name}` })),
            ],
            opcionesCiclo: [
                { value: '', label: 'Todos los ciclos' },
                ...datos.programs
                    .filter((programa) => !soloTutor || ciclosTutor.has(programa.id))
                    .map((programa) => ({ value: String(programa.id), label: programa.name })),
            ],
        }
    }, [datos, filtros, session, hoy])

    return { datos, resumen, error, filtros, setFiltros, recargar, hoy }
}
