// Preferences of the "Configuración" screen (B4). The backend has no table for them,
// so they are kept in this browser (localStorage) and applied to the whole page.
const KEY = 'prisma-fp-preferencias'
export const PREFERENCIAS_EVENT = 'prisma-fp-preferencias-change'

export type FormatoFecha = 'dd/mm/aaaa' | 'aaaa-mm-dd' | 'largo'
export type TamanoTexto = 'pequeno' | 'normal' | 'grande'

export interface Preferencias {
    inicio: string // first page after login ('' = the first area of the role)
    formatoFecha: FormatoFecha
    tamanoTexto: TamanoTexto
    altoContraste: boolean
    reducirAnimaciones: boolean
    avisosPlataforma: boolean
    resumenSemanal: boolean
    recordatorios: boolean
    sonido: boolean
    correoSolicitudes: boolean
    correoExperiencias: boolean
    correoAvisos: boolean
}

export function preferenciasPorDefecto(): Preferencias {
    return {
        inicio: '',
        formatoFecha: 'dd/mm/aaaa',
        tamanoTexto: 'normal',
        altoContraste: false,
        // Starts as the operating system says.
        reducirAnimaciones: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
        avisosPlataforma: true,
        resumenSemanal: true,
        recordatorios: false,
        sonido: false,
        correoSolicitudes: true,
        correoExperiencias: true,
        correoAvisos: false,
    }
}

export function leerPreferencias(): Preferencias {
    try {
        return { ...preferenciasPorDefecto(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
        return preferenciasPorDefecto()
    }
}

// Text size and accessibility classes go on <html>, so every rem-based size follows them.
export function aplicarPreferencias(preferencias: Preferencias) {
    const html = document.documentElement
    html.style.fontSize = { pequeno: '14px', normal: '', grande: '18px' }[preferencias.tamanoTexto]
    html.classList.toggle('alto-contraste', preferencias.altoContraste)
    html.classList.toggle('sin-animaciones', preferencias.reducirAnimaciones)
}

export function guardarPreferencias(preferencias: Preferencias) {
    localStorage.setItem(KEY, JSON.stringify(preferencias))
    aplicarPreferencias(preferencias)
    window.dispatchEvent(new Event(PREFERENCIAS_EVENT))
}

// Dates of the app in the format chosen in Configuración.
export function formatearFecha(fecha: string | number | Date | null | undefined, vacio = '—') {
    if (fecha === null || fecha === undefined || fecha === '') return vacio
    const valor = new Date(fecha)
    if (Number.isNaN(valor.getTime())) return vacio
    const formato = leerPreferencias().formatoFecha
    if (formato === 'aaaa-mm-dd') {
        return `${valor.getFullYear()}-${String(valor.getMonth() + 1).padStart(2, '0')}-${String(valor.getDate()).padStart(2, '0')}`
    }
    if (formato === 'largo') return valor.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    return valor.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
