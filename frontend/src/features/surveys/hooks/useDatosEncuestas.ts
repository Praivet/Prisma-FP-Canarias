import { useCallback, useEffect, useMemo, useState } from 'react'

import { studentService } from '../../students/services/studentService'
import type { Student } from '../../students/types/student'
import { surveyAnswerService } from '../services/surveyAnswerService'
import { surveyInvitationService } from '../services/surveyInvitationService'
import { surveyQuestionService } from '../services/surveyQuestionService'
import { surveyService } from '../services/surveyService'
import type { Survey } from '../types/survey'
import type { SurveyAnswer } from '../types/surveyAnswer'
import type { SurveyInvitation } from '../types/surveyInvitation'
import type { SurveyQuestion } from '../types/surveyQuestion'

interface Datos {
    surveys: Survey[]
    questions: SurveyQuestion[]
    invitations: SurveyInvitation[]
    answers: SurveyAnswer[]
    students: Student[]
}

export interface ResultadoPregunta {
    pregunta: SurveyQuestion
    respuestas: SurveyAnswer[]
    // Main figure of the card: % for yes/no and scale, average for numbers, null for free text.
    porcentaje: number | null
    resumen: string
}

// Number of bars of the "Respuestas recibidas desde el envío" chart.
const BARRAS = 14

// What each question type counts as a "good" answer, as in the Figma cards.
function resultadoDe(pregunta: SurveyQuestion, respuestas: SurveyAnswer[]): ResultadoPregunta {
    const total = respuestas.length
    const porcentajeDe = (cumple: (valor: string) => boolean) =>
        total ? Math.round((respuestas.filter((respuesta) => cumple(respuesta.answerValue)).length / total) * 100) : 0

    switch (pregunta.questionType) {
        case 'boolean':
            return { pregunta, respuestas, porcentaje: porcentajeDe((valor) => /^(s[ií]|true|1)$/i.test(valor)), resumen: 'Responde «Sí»' }
        case 'scale':
            return { pregunta, respuestas, porcentaje: porcentajeDe((valor) => Number(valor) >= 4), resumen: 'Puntúa 4 o 5' }
        case 'number': {
            const media = total ? respuestas.reduce((suma, respuesta) => suma + Number(respuesta.answerValue || 0), 0) / total : 0
            return { pregunta, respuestas, porcentaje: null, resumen: `Media: ${media.toLocaleString('es-ES', { maximumFractionDigits: 1 })}` }
        }
        default:
            return { pregunta, respuestas, porcentaje: null, resumen: `${total} ${total === 1 ? 'respuesta' : 'respuestas'} de texto libre` }
    }
}

// Data of the "Encuestas" area, shared by its three tabs.
export function useDatosEncuestas() {
    const [datos, setDatos] = useState<Datos | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [encuestaId, setEncuestaId] = useState('')
    const [busqueda, setBusqueda] = useState('')
    const [version, setVersion] = useState(0)
    const recargar = useCallback(() => setVersion((valor) => valor + 1), [])
    // Reference time for the chart, taken once.
    const [ahora] = useState(() => Date.now())

    useEffect(() => {
        let activo = true
        Promise.all([
            surveyService.getAll(),
            surveyQuestionService.getAll(),
            surveyInvitationService.getAll(),
            surveyAnswerService.getAll(),
            studentService.getAll(),
        ])
            .then(([surveys, questions, invitations, answers, students]) => {
                if (activo) setDatos({ surveys, questions, invitations, answers, students })
            })
            .catch((err: unknown) => {
                if (activo) setError(err instanceof Error ? err.message : 'No se han podido cargar las encuestas')
            })
        return () => {
            activo = false
        }
    }, [version])

    const resumen = useMemo(() => {
        if (!datos) return null
        // The survey chosen in the filter; by default the active one (or the first).
        const encuesta =
            datos.surveys.find((survey) => String(survey.id) === encuestaId) ??
            datos.surveys.find((survey) => survey.isActive) ??
            datos.surveys[0] ??
            null
        if (!encuesta) return { encuesta: null, opcionesEncuesta: [] }

        const preguntas = datos.questions.filter((pregunta) => pregunta.surveyId === encuesta.id).sort((a, b) => a.sortOrder - b.sortOrder)
        const idsPreguntas = new Set(preguntas.map((pregunta) => pregunta.id))
        const invitaciones = datos.invitations.filter((invitacion) => invitacion.surveyId === encuesta.id)
        const respuestas = datos.answers.filter((respuesta) => idsPreguntas.has(respuesta.questionId))

        // An invitation counts as answered if it is completed or has at least one answer.
        const conRespuesta = new Set(respuestas.map((respuesta) => respuesta.invitationId))
        const respondidas = invitaciones.filter((invitacion) => invitacion.completedAt || conRespuesta.has(invitacion.id))
        const tasa = invitaciones.length ? Math.round((respondidas.length / invitaciones.length) * 100) : 0

        // Cumulative answered invitations from the first sending to today, in BARRAS equal steps.
        const inicio = Math.min(...invitaciones.map((invitacion) => Date.parse(invitacion.sentAt)), ahora)
        const primeraRespuesta = new Map<number, number>()
        for (const respuesta of respuestas) {
            const fecha = Date.parse(respuesta.answeredAt)
            primeraRespuesta.set(respuesta.invitationId, Math.min(primeraRespuesta.get(respuesta.invitationId) ?? Infinity, fecha))
        }
        const paso = (ahora - inicio) / BARRAS
        const grafica = Array.from({ length: BARRAS }, (_, indice) => {
            const hasta = inicio + paso * (indice + 1)
            return [...primeraRespuesta.values()].filter((fecha) => fecha <= hasta).length
        })

        const alumnoPorId = new Map(datos.students.map((alumno) => [alumno.id, alumno]))
        const texto = busqueda.trim().toLowerCase()
        const invitacionesFiltradas = invitaciones.filter((invitacion) => {
            if (!texto) return true
            const alumno = alumnoPorId.get(invitacion.studentId)
            return `${alumno?.firstName ?? ''} ${alumno?.lastName ?? ''} ${alumno?.email ?? ''}`.toLowerCase().includes(texto)
        })

        return {
            encuesta,
            preguntas,
            invitaciones: invitacionesFiltradas,
            totalInvitaciones: invitaciones.length,
            respondidas: respondidas.length,
            conRespuesta,
            tasa,
            grafica,
            inicio,
            resultados: preguntas.map((pregunta) => resultadoDe(pregunta, respuestas.filter((respuesta) => respuesta.questionId === pregunta.id))),
            alumnoPorId,
            opcionesEncuesta: datos.surveys.map((survey) => ({ value: String(survey.id), label: survey.title })),
        }
    }, [datos, encuestaId, busqueda, ahora])

    return { datos, resumen, error, encuestaId, setEncuestaId, busqueda, setBusqueda, recargar }
}
