import { Link } from 'react-router-dom'

import TagEstado from '../../../components/ui/TagEstado'
import { formatearFecha } from '../../../config/preferencias'
import { useAdmin } from '../hooks/useAdmin'

const textos = { granted: 'Vigente', denied: 'Denegado', revoked: 'Revocado' } as const

// Figma "Revisión de consentimientos": RGPD state of each student, separate from the student's own area (D).
function TarjetaConsentimientos({ limite }: { limite?: number }) {
    const { datos, finalidad, busqueda, ahora } = useAdmin()
    if (!datos) return null
    const texto = busqueda.trim().toLowerCase()
    const filas = datos.students
        .filter((alumno) => !texto || `${alumno.firstName} ${alumno.lastName} ${alumno.email}`.toLowerCase().includes(texto))
        .map((alumno) => {
            const consentimiento = datos.consents
                .filter((item) => item.studentId === alumno.id && item.purpose === finalidad)
                .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0]
            const solicitud = datos.consentRequests.filter((item) => item.studentId === alumno.id).sort((a, b) => b.sentAt.localeCompare(a.sentAt))[0]
            return { alumno, consentimiento, solicitud }
        })
        // Pending ones first: they are the ones to follow up.
        .sort((a, b) => Number(Boolean(a.consentimiento)) - Number(Boolean(b.consentimiento)))

    return (
        <section className="flex min-w-0 flex-1 flex-col gap-3 rounded-[20px] bg-[linear-gradient(165deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-5">
            <div className="flex flex-col gap-[3px]">
                <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-white">Revisión de consentimientos</h2>
                <p className="text-xs font-medium text-white/70">Revisión autorizada, separada del consentimiento propio del alumno.</p>
            </div>
            <ul className="flex flex-col gap-3">
                {(limite ? filas.slice(0, limite) : filas).map(({ alumno, consentimiento, solicitud }) => (
                    <li key={alumno.id} className="flex items-center gap-4">
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <p className="text-sm text-white">{alumno.firstName} {alumno.lastName}</p>
                            <p className="text-xs font-medium text-white/70">
                                {consentimiento
                                    ? `Registrado · ${formatearFecha(consentimiento.recordedAt)}`
                                    : solicitud
                                      ? `Solicitud enviada · ${formatearFecha(solicitud.sentAt)}${solicitud.usedAt ? '' : Date.parse(solicitud.expiresAt) < ahora ? ' · caducada' : ''}`
                                      : 'Sin solicitud enviada'}
                            </p>
                        </div>
                        <TagEstado estado={consentimiento?.status === 'granted' ? 'ok' : consentimiento ? 'neutro' : 'pendiente'}>
                            {consentimiento ? textos[consentimiento.status] : 'Pendiente'}
                        </TagEstado>
                        <Link to={`/alumnado/${alumno.id}`} className="flex h-8 items-center rounded-lg border border-verde-borde bg-white px-[18px] text-sm font-semibold text-verde-oscuro">
                            Revisar
                        </Link>
                    </li>
                ))}
            </ul>
            {limite && filas.length > limite && <p className="text-xs font-medium text-white/70">Y {filas.length - limite} más en la pestaña Consentimientos.</p>}
        </section>
    )
}

export default TarjetaConsentimientos
