import { leerPreferencias } from './preferencias'

// Main areas of the header and the roles that can see each one (role names of the backend seeders).
export interface Area {
    to: string
    label: string
    roles: string[]
}

const PERSONAL = ['ADMIN', 'COORDINATOR', 'TEACHER']

export const areas: Area[] = [
    { to: '/inicio', label: 'Inicio', roles: PERSONAL },
    { to: '/mi-area', label: 'Mi área', roles: ['STUDENT'] },
    { to: '/alumnado', label: 'Alumnado', roles: PERSONAL },
    { to: '/empresas', label: 'Empresas y prácticas', roles: PERSONAL },
    { to: '/encuestas', label: 'Encuestas', roles: ['ADMIN', 'COORDINATOR'] },
    { to: '/indicadores', label: 'Indicadores', roles: ['ADMIN', 'COORDINATOR'] },
    { to: '/administracion', label: 'Administración', roles: ['ADMIN'] },
]

export function areasDe(roles: string[]) {
    return areas.filter((area) => area.roles.some((role) => roles.includes(role)))
}

// First page of a user: the one chosen in Configuración if their role can see it,
// otherwise the first area of the role (staff: Inicio, student: Mi área).
export function inicioDe(roles: string[]) {
    const propias = areasDe(roles)
    const elegida = leerPreferencias().inicio
    return propias.find((area) => area.to === elegida)?.to ?? propias[0]?.to ?? '/login'
}
