import { useEffect, useState } from 'react'

import type { Session } from '../../../services/session'
import { educationalCenterService } from '../../academic/services/educationalCenterService'
import { trainingProgramService } from '../../academic/services/trainingProgramService'
import { tutorAssignmentService } from '../../academic/services/tutorAssignmentService'
import type { EducationalCenter } from '../../academic/types/educationalCenter'
import { userService } from '../../auth/services/userService'
import type { User } from '../../auth/types/user'

export interface DatosPerfil {
    // null when the role cannot read it (only ADMIN has user:read).
    usuario: User | null
    centro: EducationalCenter | null
    // Names of the cycles the user tutors; null if they cannot be read.
    ciclos: string[] | null
}

// Data of "Mi perfil" (B2). Every call is optional: what the role cannot read is shown as "—".
export function usePerfil(session: Session) {
    const [datos, setDatos] = useState<DatosPerfil | null>(null)
    const [version, setVersion] = useState(0)

    useEffect(() => {
        let activo = true
        Promise.all([
            userService.getById(session.userId).catch(() => null),
            educationalCenterService.getAll().catch(() => null),
            tutorAssignmentService.getAll().catch(() => null),
            trainingProgramService.getAll().catch(() => null),
        ]).then(([usuario, centros, asignaciones, programas]) => {
            if (!activo) return
            const mias = asignaciones?.filter((asignacion) => asignacion.tutorId === session.userId)
            setDatos({
                usuario,
                centro: centros?.find((centro) => centro.isActive) ?? centros?.[0] ?? null,
                ciclos:
                    mias && programas
                        ? [...new Set(mias.map((asignacion) => programas.find((programa) => programa.id === asignacion.programId)?.name ?? ''))].filter(Boolean)
                        : null,
            })
        })
        return () => {
            activo = false
        }
    }, [session.userId, version])

    return { datos, recargar: () => setVersion((valor) => valor + 1) }
}
