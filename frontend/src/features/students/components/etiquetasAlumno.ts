import type { ConsentStatus } from '../../consents/types/consent'
import type { Situacion } from '../hooks/useDatosAlumnado'

// Colour of the "Situación" tag of each student (Figma Tag estado).
export const estadoSituacion: Record<Situacion, 'ok' | 'pendiente' | 'neutro'> = {
    'Contratado/a': 'ok',
    'En prácticas': 'ok',
    'Ficha incompleta': 'pendiente',
    'Sin prácticas': 'neutro',
}

export const textoConsentimiento: Record<ConsentStatus | 'sin-respuesta', string> = {
    granted: 'Vigente',
    denied: 'Denegado',
    revoked: 'Revocado',
    'sin-respuesta': 'Sin respuesta',
}
