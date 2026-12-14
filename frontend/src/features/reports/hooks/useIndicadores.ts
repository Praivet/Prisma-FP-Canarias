import { useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'

import { academicYearService } from '../../academic/services/academicYearService'
import { trainingProgramService } from '../../academic/services/trainingProgramService'
import type { AcademicYear } from '../../academic/types/academicYear'
import type { TrainingProgram } from '../../academic/types/trainingProgram'
import { companyService } from '../../companies/services/companyService'
import { internshipService } from '../../companies/services/internshipService'
import type { Company } from '../../companies/types/company'
import type { Internship } from '../../companies/types/internship'
import { employmentRecordService } from '../../employment/services/employmentRecordService'
import type { EmploymentRecord } from '../../employment/types/employmentRecord'
import { studentEnrollmentService } from '../../students/services/studentEnrollmentService'
import type { StudentEnrollment } from '../../students/types/studentEnrollment'
import { surveyAnswerService } from '../../surveys/services/surveyAnswerService'
import { surveyQuestionService } from '../../surveys/services/surveyQuestionService'
import { surveyService } from '../../surveys/services/surveyService'
import type { Survey } from '../../surveys/types/survey'
import type { SurveyAnswer } from '../../surveys/types/surveyAnswer'
import type { SurveyQuestion } from '../../surveys/types/surveyQuestion'

interface Datos {
    academicYears: AcademicYear[]
    programs: TrainingProgram[]
    enrollments: StudentEnrollment[]
    employmentRecords: EmploymentRecord[]
    internships: Internship[]
    companies: Company[]
    surveys: Survey[]
    questions: SurveyQuestion[]
    answers: SurveyAnswer[]
}

export interface Informe {
    clave: string
    titulo: string
    descripcion: string
    tipo: 'Empleabilidad' | 'Prácticas' | 'Encuestas'
    columnas: string[]
    filas: (string | number)[][]
}

const porcentaje = (parte: number, total: number) => (total ? Math.round((parte / total) * 100) : null)

// Aggregated figures of the Figma "Indicadores e informes": only counts and averages, no names.
export function useDatosIndicadores() {
    const [datos, setDatos] = useState<Datos | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [filtros, setFiltros] = useState({ cursoId: '', cicloId: '' })
    // Today as YYYY-MM-DD, taken once, to compare with the dates of the API.
    const [hoy] = useState(() => new Date().toISOString().slice(0, 10))

    useEffect(() => {
        let activo = true
        Promise.all([
            academicYearService.getAll(),
            trainingProgramService.getAll(),
            studentEnrollmentService.getAll(),
            employmentRecordService.getAll(),
            internshipService.getAll(),
            companyService.getAll(),
            surveyService.getAll(),
            surveyQuestionService.getAll(),
            surveyAnswerService.getAll(),
        ])
            .then(([academicYears, programs, enrollments, employmentRecords, internships, companies, surveys, questions, answers]) => {
                if (activo) setDatos({ academicYears, programs, enrollments, employmentRecords, internships, companies, surveys, questions, answers })
            })
            .catch((err: unknown) => {
                if (activo) setError(err instanceof Error ? err.message : 'No se han podido cargar los indicadores')
            })
        return () => {
            activo = false
        }
    }, [])

    const resumen = useMemo(() => {
        if (!datos) return null
        const cursoId = Number(filtros.cursoId) || null
        const cicloId = Number(filtros.cicloId) || null
        const cursos = [...datos.academicYears].sort((a, b) => a.startDate.localeCompare(b.startDate))
        const empleosDe = (studentId: number) => datos.employmentRecords.filter((registro) => registro.studentId === studentId)

        // Graduates = enrollments with status "graduated" (one per student and year).
        const egresadosDe = (curso: number | null) =>
            datos.enrollments.filter(
                (matricula) => matricula.status === 'graduated' && (!curso || matricula.academicYearId === curso) && (!cicloId || matricula.programId === cicloId),
            )

        // Insertion rate per year: graduates with at least one job registered.
        const evolucion = cursos
            .map((curso) => {
                const egresados = egresadosDe(curso.id)
                const conEmpleo = egresados.filter((matricula) => empleosDe(matricula.studentId).length > 0).length
                return { curso: curso.name, egresados: egresados.length, conEmpleo, tasa: porcentaje(conEmpleo, egresados.length) }
            })
            .filter((punto) => punto.egresados > 0)

        // Situation today of the graduates of the chosen period.
        const alumnos = [...new Set(egresadosDe(cursoId).map((matricula) => matricula.studentId))]
        const ocupados = alumnos.filter((id) => empleosDe(id).some((registro) => !registro.endDate || registro.endDate >= hoy)).length
        const anterior = alumnos.filter((id) => empleosDe(id).length > 0).length - ocupados
        const situacion = [
            { nombre: 'Ocupados', valor: ocupados, color: 'var(--color-verde)' },
            { nombre: 'Con empleo anterior', valor: anterior, color: 'var(--color-dorado)' },
            { nombre: 'Sin empleo registrado', valor: alumnos.length - ocupados - anterior, color: 'var(--color-verde-borde)' },
        ]

        const empleosEgresados = alumnos.flatMap(empleosDe)
        const afines = porcentaje(empleosEgresados.filter((registro) => registro.isRelatedToStudies).length, empleosEgresados.length)

        // Finished internships of the enrollments in scope, and how many ended in a contract.
        const idsMatricula = new Set(
            datos.enrollments.filter((matricula) => (!cursoId || matricula.academicYearId === cursoId) && (!cicloId || matricula.programId === cicloId)).map((matricula) => matricula.id),
        )
        const finalizadas = datos.internships.filter((practica) => idsMatricula.has(practica.enrollmentId) && practica.endDate && practica.endDate < hoy)
        const contratadas = finalizadas.filter((practica) => practica.wasHired)

        // Average of each 1–5 question of the surveys.
        const escalas = datos.questions
            .filter((pregunta) => pregunta.questionType === 'scale')
            .map((pregunta) => {
                const valores = datos.answers.filter((respuesta) => respuesta.questionId === pregunta.id).map((respuesta) => Number(respuesta.answerValue)).filter((valor) => !Number.isNaN(valor))
                return {
                    pregunta,
                    encuesta: datos.surveys.find((encuesta) => encuesta.id === pregunta.surveyId)?.title ?? '—',
                    respuestas: valores.length,
                    media: valores.length ? valores.reduce((suma, valor) => suma + valor, 0) / valores.length : null,
                }
            })
        const conRespuestas = escalas.filter((escala) => escala.media !== null)
        const mediaEscalas = conRespuestas.length ? conRespuestas.reduce((suma, escala) => suma + (escala.media ?? 0), 0) / conRespuestas.length : null

        const nombreCurso = cursos.find((curso) => curso.id === cursoId)?.name ?? 'Todos los cursos'
        const empresas = datos.companies
            .map((empresa) => {
                const propias = finalizadas.filter((practica) => practica.companyId === empresa.id)
                return [empresa.name, propias.length, propias.filter((practica) => practica.wasHired).length]
            })
            .filter((fila) => Number(fila[1]) > 0)

        const informes: Informe[] = [
            {
                clave: 'insercion',
                titulo: 'Inserción y situación laboral',
                descripcion: 'Tasa de inserción, situación laboral y formación–empleo',
                tipo: 'Empleabilidad',
                columnas: ['Curso', 'Egresados', 'Con empleo', 'Tasa de inserción (%)'],
                filas: evolucion.map((punto) => [punto.curso, punto.egresados, punto.conEmpleo, punto.tasa ?? '—']),
            },
            {
                clave: 'contratacion',
                titulo: 'Contratación tras las prácticas',
                descripcion: 'Contrataciones en empresas de prácticas',
                tipo: 'Prácticas',
                columnas: ['Empresa', 'Prácticas finalizadas', 'Contrataciones'],
                filas: empresas,
            },
            {
                clave: 'satisfaccion',
                titulo: 'Satisfacción y competencias',
                descripcion: 'Valoración agregada de la experiencia formativa',
                tipo: 'Encuestas',
                columnas: ['Encuesta', 'Pregunta', 'Respuestas', 'Media (1–5)'],
                filas: escalas.map((escala) => [escala.encuesta, escala.pregunta.questionText, escala.respuestas, escala.media === null ? '—' : escala.media.toFixed(1).replace('.', ',')]),
            },
        ]

        return {
            evolucion,
            egresados: alumnos.length,
            situacion,
            ocupados: porcentaje(ocupados, alumnos.length),
            afines,
            contratacion: porcentaje(contratadas.length, finalizadas.length),
            finalizadas: finalizadas.length,
            mediaEscalas,
            respuestasEscala: conRespuestas.reduce((suma, escala) => suma + escala.respuestas, 0),
            informes,
            nombreCurso,
            opcionesCurso: [{ value: '', label: 'Todos los cursos' }, ...cursos.map((curso) => ({ value: String(curso.id), label: `Curso ${curso.name}` }))],
            opcionesCiclo: [{ value: '', label: 'Todos los ciclos' }, ...datos.programs.map((programa) => ({ value: String(programa.id), label: programa.code }))],
        }
    }, [datos, filtros, hoy])

    return { resumen, error, filtros, setFiltros }
}

export function useIndicadores() {
    return useOutletContext<ReturnType<typeof useDatosIndicadores>>()
}
