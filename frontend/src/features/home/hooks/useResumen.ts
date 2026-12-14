import { useEffect, useMemo, useState } from 'react'

import type { Session } from '../../../services/session'
import { academicYearService } from '../../academic/services/academicYearService'
import { trainingProgramService } from '../../academic/services/trainingProgramService'
import { tutorAssignmentService } from '../../academic/services/tutorAssignmentService'
import type { AcademicYear } from '../../academic/types/academicYear'
import type { TrainingProgram } from '../../academic/types/trainingProgram'
import type { TutorAssignment } from '../../academic/types/tutorAssignment'
import { companyService } from '../../companies/services/companyService'
import { internshipService } from '../../companies/services/internshipService'
import type { Company } from '../../companies/types/company'
import type { Internship } from '../../companies/types/internship'
import { consentRequestService } from '../../consents/services/consentRequestService'
import { consentService } from '../../consents/services/consentService'
import type { Consent } from '../../consents/types/consent'
import type { ConsentRequest } from '../../consents/types/consentRequest'
import { employmentRecordService } from '../../employment/services/employmentRecordService'
import type { EmploymentRecord } from '../../employment/types/employmentRecord'
import { studentEnrollmentService } from '../../students/services/studentEnrollmentService'
import { studentService } from '../../students/services/studentService'
import type { Student } from '../../students/types/student'
import type { StudentEnrollment } from '../../students/types/studentEnrollment'

interface Datos {
    students: Student[]
    consents: Consent[]
    consentRequests: ConsentRequest[]
    internships: Internship[]
    companies: Company[]
    employmentRecords: EmploymentRecord[]
    academicYears: AcademicYear[]
    programs: TrainingProgram[]
    tutorAssignments: TutorAssignment[]
    // null when /student-enrollments fails: without enrollments we cannot know the cycle of each student.
    enrollments: StudentEnrollment[]
}

export interface FilaAtencion {
    clave: string
    studentId: number
    nombre: string
    iniciales: string
    ciclo: string
    motivo: string
    fecha: string | null
    estado: 'ok' | 'pendiente' | 'neutro'
    tag: string
}

export interface Aviso {
    clave: string
    icono: 'empresa' | 'privacidad' | 'alumno'
    titulo: string
    detalle: string
    fecha: string | null
}

export interface Filtros {
    cursoId: string
    cicloId: string
    busqueda: string
}

const DIA = 24 * 60 * 60 * 1000

// Optional calls: if one fails the summary still shows what it can.
function opcional<T>(promesa: Promise<T>) {
    return promesa.catch(() => null)
}

// An internship is active on a date if it has started and has not finished yet.
function activaEn(practica: Internship, fecha: number) {
    const inicio = Date.parse(practica.startDate)
    const fin = practica.endDate ? Date.parse(practica.endDate) : Infinity
    return inicio <= fecha && fecha <= fin
}

// A student record is "complete" when the optional contact data are filled in.
function fichaCompleta(alumno: Student) {
    return Boolean(alumno.phone && alumno.birthDate && alumno.nationalId)
}

function nombreDe(alumno: Student) {
    return `${alumno.firstName} ${alumno.lastName}`
}

function inicialesDe(alumno: Student) {
    return `${alumno.firstName[0] ?? ''}${alumno.lastName[0] ?? ''}`.toUpperCase()
}

export function useResumen(session: Session) {
    const [datos, setDatos] = useState<Datos | null>(null)
    const [error, setError] = useState<string | null>(null)
    // Reference time for "active internship" and "days ago", taken once when the screen opens.
    const [ahora] = useState(() => Date.now())
    const [filtros, setFiltros] = useState<Filtros>({ cursoId: '', cicloId: '', busqueda: '' })

    useEffect(() => {
        let activo = true
        Promise.all([
            studentService.getAll(),
            consentService.getAll(),
            consentRequestService.getAll(),
            internshipService.getAll(),
            companyService.getAll(),
            employmentRecordService.getAll(),
            academicYearService.getAll(),
            trainingProgramService.getAll(),
            opcional(tutorAssignmentService.getAll()),
            studentEnrollmentService.getAll(),
        ])
            .then(([students, consents, consentRequests, internships, companies, employmentRecords, academicYears, programs, tutorAssignments, enrollments]) => {
                if (!activo) return
                setDatos({
                    students, consents, consentRequests, internships, companies, employmentRecords,
                    academicYears, programs, tutorAssignments: tutorAssignments ?? [], enrollments,
                })
                // By default, the current academic year.
                const actual = academicYears.find((curso) => curso.isActive)
                if (actual) setFiltros((previos) => ({ ...previos, cursoId: String(actual.id) }))
            })
            .catch((err: unknown) => {
                if (activo) setError(err instanceof Error ? err.message : 'No se han podido cargar los datos')
            })
        return () => {
            activo = false
        }
    }, [])

    const resumen = useMemo(() => {
        if (!datos) return null
        const { students, enrollments, programs } = datos
        const cursoId = Number(filtros.cursoId) || null
        const cicloId = Number(filtros.cicloId) || null

        // A teacher only sees the cycles they tutor in the chosen year; admin and coordination see all.
        const soloTutor = !session.roles.some((role) => role === 'ADMIN' || role === 'COORDINATOR')
        const ciclosTutor = new Set(
            datos.tutorAssignments
                .filter((asignacion) => asignacion.tutorId === session.userId && (!cursoId || asignacion.academicYearId === cursoId))
                .map((asignacion) => asignacion.programId),
        )

        // Enrollments of the year and cycle chosen in the filters.
        const matriculasDe = (curso: number | null) =>
            enrollments.filter(
                (matricula) =>
                    (!curso || matricula.academicYearId === curso) &&
                    (!cicloId || matricula.programId === cicloId) &&
                    (!soloTutor || ciclosTutor.has(matricula.programId)),
            )
        const matriculas = matriculasDe(cursoId)

        const alumnado = students.filter((alumno) => matriculas.some((matricula) => matricula.studentId === alumno.id))
        const idsAlumnado = new Set(alumnado.map((alumno) => alumno.id))

        // Previous year = the one that ends right before the chosen one starts.
        const curso = datos.academicYears.find((item) => item.id === cursoId)
        const anterior = curso
            ? [...datos.academicYears]
                .filter((item) => Date.parse(item.endDate) <= Date.parse(curso.startDate))
                .sort((a, b) => Date.parse(b.endDate) - Date.parse(a.endDate))[0]
            : undefined
        const alumnadoAnterior = anterior
            ? new Set(matriculasDe(anterior.id).map((matricula) => matricula.studentId)).size
            : null

        // Internships of the shown students (via their enrollment).
        const matriculaPorId = new Map(enrollments.map((matricula) => [matricula.id, matricula]))
        const alumnoDePractica = (practica: Internship) => matriculaPorId.get(practica.enrollmentId)?.studentId
        const practicas = datos.internships.filter((practica) => idsAlumnado.has(alumnoDePractica(practica) ?? -1))
        const enPracticas = practicas.filter((practica) => activaEn(practica, ahora)).length
        const enPracticasMesAnterior = practicas.filter((practica) => activaEn(practica, ahora - 30 * DIA)).length

        const completas = alumnado.filter(fichaCompleta).length
        const cicloDe = (alumnoId: number) => {
            const matricula = matriculas.find((item) => item.studentId === alumnoId)
            return programs.find((programa) => programa.id === matricula?.programId)?.name ?? '—'
        }

        // Pending consent request: sent, not answered yet and not expired.
        const pendientes = datos.consentRequests.filter(
            (solicitud) => !solicitud.usedAt && Date.parse(solicitud.expiresAt) > ahora && idsAlumnado.has(solicitud.studentId),
        )

        // "Students that need attention": one row for each reason we can detect with real data.
        const filas: FilaAtencion[] = []
        for (const alumno of alumnado) {
            const base = { studentId: alumno.id, nombre: nombreDe(alumno), iniciales: inicialesDe(alumno), ciclo: cicloDe(alumno.id) }
            if (!fichaCompleta(alumno)) {
                filas.push({ ...base, clave: `ficha-${alumno.id}`, motivo: 'Ficha incompleta', fecha: alumno.updatedAt ?? null, estado: 'pendiente', tag: 'Pendiente' })
            }
            if (!practicas.some((practica) => alumnoDePractica(practica) === alumno.id)) {
                filas.push({ ...base, clave: `practicas-${alumno.id}`, motivo: 'Sin empresa de prácticas', fecha: alumno.updatedAt ?? null, estado: 'pendiente', tag: 'Sin prácticas' })
            }
            const solicitud = pendientes.find((item) => item.studentId === alumno.id)
            if (solicitud) {
                filas.push({ ...base, clave: `rgpd-${alumno.id}`, motivo: 'Consentimiento RGPD sin responder', fecha: solicitud.sentAt, estado: 'neutro', tag: 'Sin respuesta' })
            }
            const experiencia = datos.employmentRecords.find(
                (registro) => registro.studentId === alumno.id && registro.createdAt && ahora - Date.parse(registro.createdAt) < 30 * DIA,
            )
            if (experiencia) {
                filas.push({ ...base, clave: `experiencia-${experiencia.id}`, motivo: 'Nueva experiencia por revisar', fecha: experiencia.createdAt ?? null, estado: 'ok', tag: 'Nueva' })
            }
        }
        const texto = filtros.busqueda.trim().toLowerCase()
        const filasFiltradas = texto
            ? filas.filter((fila) => `${fila.nombre} ${fila.ciclo} ${fila.motivo}`.toLowerCase().includes(texto))
            : filas

        // Recent notices built from the data (the backend has no notifications table yet).
        const empresa = (id: number) => datos.companies.find((item) => item.id === id)?.name ?? 'Empresa'
        const alumnoPorId = new Map(students.map((alumno) => [alumno.id, alumno]))
        const avisos: Aviso[] = [...practicas]
            .sort((a, b) => Date.parse(b.createdAt ?? b.startDate) - Date.parse(a.createdAt ?? a.startDate))
            .slice(0, 2)
            .map((practica) => {
                const alumno = alumnoPorId.get(alumnoDePractica(practica) ?? -1)
                return {
                    clave: `practica-${practica.id}`,
                    icono: 'empresa',
                    titulo: 'Nueva práctica registrada',
                    detalle: alumno ? `${nombreDe(alumno)} · ${empresa(practica.companyId)}` : empresa(practica.companyId),
                    fecha: practica.createdAt ?? practica.startDate,
                }
            })
        if (pendientes.length > 0) {
            avisos.push({
                clave: 'consentimientos',
                icono: 'privacidad',
                titulo: 'Consentimientos pendientes',
                detalle: `${pendientes.length} ${pendientes.length === 1 ? 'alumno' : 'alumnos'} sin responder`,
                fecha: [...pendientes].sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt))[0].sentAt,
            })
        }

        // Oldest unanswered request, shown in the "Solicitud" card.
        const masAntigua = [...pendientes].sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt))[0]
        const solicitud = masAntigua
            ? {
                alumno: alumnoPorId.get(masAntigua.studentId),
                dias: Math.floor((ahora - Date.parse(masAntigua.sentAt)) / DIA),
            }
            : null

        return {
            alumnado: alumnado.length,
            diferenciaCurso: alumnadoAnterior === null ? null : alumnado.length - alumnadoAnterior,
            porcentajeFichas: alumnado.length ? Math.round((completas / alumnado.length) * 100) : 0,
            enPracticas,
            variacionPracticas: enPracticasMesAnterior ? Math.round(((enPracticas - enPracticasMesAnterior) / enPracticasMesAnterior) * 100) : null,
            filas: filasFiltradas,
            avisos,
            solicitud,
            pendientes: pendientes.length,
            opcionesCurso: [
                { value: '', label: 'Todos los cursos' },
                ...datos.academicYears.map((item) => ({ value: String(item.id), label: `Curso ${item.name}` })),
            ],
            opcionesCiclo: [
                { value: '', label: 'Todos los ciclos' },
                ...programs
                    .filter((programa) => !soloTutor || ciclosTutor.has(programa.id))
                    .map((programa) => ({ value: String(programa.id), label: programa.name })),
            ],
        }
    }, [datos, filtros, session, ahora])

    return { resumen, error, filtros, setFiltros }
}
