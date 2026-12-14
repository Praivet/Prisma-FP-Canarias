import { useCallback, useEffect, useMemo, useState } from 'react'

import type { Session } from '../../../services/session'
import { studentService } from '../../students/services/studentService'
import type { Student } from '../../students/types/student'
import { surveyInvitationService } from '../../surveys/services/surveyInvitationService'
import { surveyService } from '../../surveys/services/surveyService'
import type { Survey } from '../../surveys/types/survey'
import type { SurveyInvitation } from '../../surveys/types/surveyInvitation'
import { consentService } from '../services/consentService'
import type { Consent, ConsentStatus } from '../types/consent'

// The purpose the student area shows ("Consulta de inserción laboral"); same value as in the seeders.
export const FINALIDAD = 'employment_tracking'

export const textoEstado: Record<ConsentStatus, string> = {
    granted: 'Otorgado',
    denied: 'Denegado',
    revoked: 'Revocado',
}

interface Datos {
    alumno: Student | null
    consents: Consent[]
    surveys: Survey[]
    // null when the role cannot read invitations (STUDENT has no survey-invitation:read).
    invitations: SurveyInvitation[] | null
}

// Data of the logged-in student: their record, their consents and their pending survey.
export function useMiArea(session: Session) {
    const [datos, setDatos] = useState<Datos | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)
    // Reference time to know if an invitation has expired, taken once.
    const [ahora] = useState(() => Date.now())
    const recargar = useCallback(() => setVersion((valor) => valor + 1), [])

    useEffect(() => {
        let activo = true
        Promise.all([
            studentService.getAll(),
            consentService.getAll(),
            surveyService.getAll(),
            surveyInvitationService.getAll().catch(() => null),
        ])
            .then(([students, consents, surveys, invitations]) => {
                if (!activo) return
                // The student record is the one linked to the user of the session.
                const alumno = students.find((item) => item.userId === session.userId) ?? null
                setDatos({
                    alumno,
                    // The API returns every consent: keep only this student's ones.
                    consents: consents.filter((consent) => consent.studentId === alumno?.id),
                    surveys,
                    invitations: invitations && invitations.filter((invitacion) => invitacion.studentId === alumno?.id),
                })
            })
            .catch((err: unknown) => {
                if (activo) setError(err instanceof Error ? err.message : 'No se han podido cargar tus datos')
            })
        return () => {
            activo = false
        }
    }, [session.userId, version])

    const resumen = useMemo(() => {
        if (!datos) return null
        // Consent history of the purpose, newest first: the first one is the current decision.
        const historial = datos.consents
            .filter((consent) => consent.purpose === FINALIDAD)
            .sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))
        const invitacion = datos.invitations?.find((item) => !item.completedAt && Date.parse(item.expiresAt) > ahora) ?? null
        return {
            historial,
            actual: historial[0] ?? null,
            invitacion,
            encuesta: invitacion
                ? datos.surveys.find((survey) => survey.id === invitacion.surveyId) ?? null
                : datos.surveys.find((survey) => survey.isActive) ?? null,
        }
    }, [datos, ahora])

    return { datos, resumen, error, recargar }
}
