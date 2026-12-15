import TarjetaAuditoria from '../components/TarjetaAuditoria'
import TarjetaCentros from '../components/TarjetaCentros'
import TarjetaConfiguracion from '../components/TarjetaConfiguracion'
import TarjetaConsentimientos from '../components/TarjetaConsentimientos'
import TarjetaRoles from '../components/TarjetaRoles'
import TarjetaUsuarios from '../components/TarjetaUsuarios'
import { useAdmin } from '../hooks/useAdmin'

// First tab: the whole Figma screen (users, roles, centres, configuration, consents and audit).
export function AdminResumenPage() {
    const { creando, setCreando } = useAdmin()
    return (
        <>
            <div className="flex items-stretch flex-col gap-4 lg:flex-row">
                <TarjetaUsuarios creando={creando} onCerrarCreacion={() => setCreando(false)} />
                <TarjetaRoles />
            </div>
            <div className="flex items-stretch flex-col gap-4 lg:flex-row">
                <TarjetaCentros />
                <TarjetaConfiguracion />
                <TarjetaConsentimientos limite={3} />
            </div>
            <TarjetaAuditoria limite={5} />
        </>
    )
}

export function AdminRolesPage() {
    const { creando, setCreando } = useAdmin()
    return (
        <div className="flex items-stretch flex-col gap-4 lg:flex-row">
            <TarjetaRoles />
            {/* The header button still works on this tab. */}
            {creando && <TarjetaUsuarios creando onCerrarCreacion={() => setCreando(false)} />}
        </div>
    )
}

export function AdminCentrosPage() {
    return (
        <div className="flex items-stretch flex-col gap-4 lg:flex-row">
            <TarjetaCentros ancho="flex-1" />
            <TarjetaConfiguracion ancho="w-full lg:w-[480px]" />
        </div>
    )
}

export function AdminConsentimientosPage() {
    return <TarjetaConsentimientos />
}

export function AdminAuditoriaPage() {
    return <TarjetaAuditoria />
}
