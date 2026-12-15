import Tabla from '../../../components/ui/Tabla'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import TarjetaConsentimiento from '../components/TarjetaConsentimiento'
import { textoEstado } from '../hooks/useMiArea'
import { useMiAreaContexto } from '../hooks/useMiAreaContexto'
import type { Consent } from '../types/consent'

// Tab "Mi consentimiento": current decision and the whole history.
function MiConsentimientoPage() {
    const { datos, resumen, recargar } = useMiAreaContexto()
    if (!datos?.alumno || !resumen) return null

    return (
        <div className="flex flex-1 flex-col gap-6 lg:flex-row lg:items-start">
            <div className="w-full shrink-0 lg:w-[460px]">
                <TarjetaConsentimiento alumno={datos.alumno} actual={resumen.actual} onCambiado={recargar} />
            </div>
            <TarjetaLista titulo="Historial completo" icono="privacidad">
                {resumen.historial.length === 0 ? (
                    <p className="py-6 text-sm text-neutro-500">Todavía no has respondido a ninguna solicitud.</p>
                ) : (
                    <Tabla<Consent>
                        filas={resumen.historial}
                        clave={(consent) => consent.id}
                        columnas={[
                            { titulo: 'Fecha', celda: (consent) => new Date(consent.recordedAt).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) },
                            { titulo: 'Decisión', celda: (consent) => <TagEstado estado={consent.status === 'granted' ? 'ok' : 'pendiente'}>{textoEstado[consent.status]}</TagEstado> },
                            { titulo: 'Versión de la política', celda: (consent) => consent.policyVersion },
                        ]}
                    />
                )}
            </TarjetaLista>
        </div>
    )
}

export default MiConsentimientoPage
