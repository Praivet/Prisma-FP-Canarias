import { useCallback, useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'

import { apiFetch } from '../../../services/api'
import { academicYearService } from '../../academic/services/academicYearService'
import { educationalCenterService } from '../../academic/services/educationalCenterService'
import type { AcademicYear } from '../../academic/types/academicYear'
import type { EducationalCenter } from '../../academic/types/educationalCenter'
import { permissionService } from '../../auth/services/permissionService'
import { rolePermissionService } from '../../auth/services/rolePermissionService'
import { roleService } from '../../auth/services/roleService'
import { userRoleService } from '../../auth/services/userRoleService'
import { userService } from '../../auth/services/userService'
import type { Permission } from '../../auth/types/permission'
import type { Role } from '../../auth/types/role'
import type { RolePermission } from '../../auth/types/rolePermission'
import type { User } from '../../auth/types/user'
import type { UserRole } from '../../auth/types/userRole'
import { FINALIDAD } from '../../consents/hooks/useMiArea'
import { consentRequestService } from '../../consents/services/consentRequestService'
import { consentService } from '../../consents/services/consentService'
import type { Consent } from '../../consents/types/consent'
import type { ConsentRequest } from '../../consents/types/consentRequest'
import { studentService } from '../../students/services/studentService'
import type { Student } from '../../students/types/student'
import { auditLogService } from '../services/auditLogService'
import type { AuditLog } from '../types/auditLog'

// The user without passwordHash: the API sends it, but the screen never keeps it.
export type Usuario = Omit<User, 'passwordHash'>

interface Datos {
    users: Usuario[]
    roles: Role[]
    userRoles: UserRole[]
    permissions: Permission[]
    rolePermissions: RolePermission[]
    centers: EducationalCenter[]
    academicYears: AcademicYear[]
    auditLogs: AuditLog[]
    students: Student[]
    consents: Consent[]
    consentRequests: ConsentRequest[]
}

// Spanish names of the roles of the seeders (Figma: Administrador, Directivo, Tutor, Alumno).
const nombres: Record<string, string> = {
    ADMIN: 'Administrador',
    AUDITOR: 'Auditor',
    COORDINATOR: 'Directivo',
    TEACHER: 'Tutor',
    STUDENT: 'Alumno',
    EXAMINER: 'Examinador',
}
export const nombreRol = (rol: string) => nombres[rol] ?? rol

export type EstadoCuenta = 'Activo' | 'Bloqueado' | 'Inactivo'

// Data of the Figma "Administración y control" (ADMIN only).
export function useDatosAdmin() {
    const [datos, setDatos] = useState<Datos | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)
    const [busqueda, setBusqueda] = useState('')
    const [ahora] = useState(() => Date.now())
    const recargar = useCallback(() => setVersion((valor) => valor + 1), [])

    useEffect(() => {
        let activo = true
        Promise.all([
            userService.getAll(),
            roleService.getAll(),
            userRoleService.getAll(),
            permissionService.getAll(),
            rolePermissionService.getAll(),
            educationalCenterService.getAll(),
            academicYearService.getAll(),
            auditLogService.getAll(),
            studentService.getAll(),
            consentService.getAll(),
            consentRequestService.getAll(),
        ])
            .then(([users, roles, userRoles, permissions, rolePermissions, centers, academicYears, auditLogs, students, consents, consentRequests]) => {
                if (!activo) return
                // passwordHash is dropped here, as soon as it arrives.
                const seguros = users.map(({ passwordHash: _hash, ...usuario }) => usuario)
                setDatos({ users: seguros, roles, userRoles, permissions, rolePermissions, centers, academicYears, auditLogs, students, consents, consentRequests })
            })
            .catch((err: unknown) => {
                if (activo) setError(err instanceof Error ? err.message : 'No se han podido cargar los datos de administración')
            })
        return () => {
            activo = false
        }
    }, [version])

    const resumen = useMemo(() => {
        if (!datos) return null
        const rolPorId = new Map(datos.roles.map((rol) => [rol.id, rol]))
        const rolesDe = (userId: number) => datos.userRoles.filter((enlace) => enlace.userId === userId).map((enlace) => rolPorId.get(enlace.roleId)).filter((rol): rol is Role => Boolean(rol))
        const estadoDe = (usuario: Usuario): EstadoCuenta => {
            if (!usuario.isActive) return 'Inactivo'
            if (usuario.lockedUntil && Date.parse(usuario.lockedUntil) > ahora) return 'Bloqueado'
            return 'Activo'
        }
        const usuarioPorId = new Map(datos.users.map((usuario) => [usuario.id, usuario]))
        return { rolPorId, rolesDe, estadoDe, usuarioPorId }
    }, [datos, ahora])


    return { datos, resumen, error, recargar, busqueda, setBusqueda, ahora, finalidad: FINALIDAD }
}

// Account created with /auth/register (the backend hashes the password there), without touching the admin's session.
export function registrarCuenta(email: string, password: string, firstName: string, lastName: string) {
    const bytes = new TextEncoder().encode(`${email.trim()}:${password}`)
    const basic = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
    return apiFetch<{ user: { id: number } }>('/auth/register', {
        method: 'POST',
        headers: { Authorization: `Basic ${basic}` },
        body: JSON.stringify({ firstName, lastName }),
    })
}

// PUT /users/:id only with the fields that change: the backend keeps the rest (and the password) as they are.
export function actualizarCuenta(id: number, cambios: Partial<Pick<Usuario, 'email' | 'firstName' | 'lastName' | 'isActive' | 'failedLoginAttempts' | 'lockedUntil'>>) {
    return apiFetch<User>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(cambios) })
}

export function useAdmin() {
    return useOutletContext<ReturnType<typeof useDatosAdmin> & { creando: boolean; setCreando: (valor: boolean) => void }>()
}
