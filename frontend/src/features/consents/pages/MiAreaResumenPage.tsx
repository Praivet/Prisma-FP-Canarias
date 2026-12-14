import { Link, useNavigate } from 'react-router-dom'

import iconoChevron from '../../../assets/alumno/chevron.svg'
import iconoHistorial from '../../../assets/alumno/historial.svg'
import Avatar from '../../../components/ui/Avatar'
import Button from '../../../components/ui/Button'
import TagEstado from '../../../components/ui/TagEstado'
import InfoDatos from '../components/InfoDatos'
import TarjetaConsentimiento from '../components/TarjetaConsentimiento'
import { textoEstado } from '../hooks/useMiArea'
import { useMiAreaContexto } from '../hooks/useMiAreaContexto'
import { formatearFecha } from '../../../config/preferencias'

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-verde-borde py-2.5">
            <p className="text-sm text-neutro-700">{etiqueta}</p>
            <p className="truncate font-semibold text-verde-oscuro">{valor}</p>
        </div>
    )
}

// Figma "D · Área del alumno", tab Resumen.
function MiAreaResumenPage() {
    const { datos, resumen, recargar } = useMiAreaContexto()
    const navigate = useNavigate()
    const alumno = datos?.alumno
    if (!alumno || !resumen) return null

    return (
        <div className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row">
            <div className="flex w-full shrink-0 lg:w-[440px] flex-col gap-6">
                <section className="flex flex-col gap-4 rounded-[20px] bg-white p-6">
                    <div className="flex items-center gap-4">
                        <Avatar tema="perfil" iniciales={`${alumno.firstName[0]}${alumno.lastName[0]}`.toUpperCase()} />
                        <div className="flex min-w-0 flex-col gap-0.5">
                            <p className="truncate font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">
                                {alumno.firstName} {alumno.lastName}
                            </p>
                            <p className="text-sm text-neutro-700">DNI/NIE {alumno.nationalId}</p>
                        </div>
                    </div>
                    <div>
                        <Dato etiqueta="Correo" valor={alumno.email} />
                        <Dato etiqueta="Teléfono" valor={alumno.phone ?? '—'} />
                        <Dato etiqueta="Fecha de nacimiento" valor={formatearFecha(alumno.birthDate)} />
                    </div>
                </section>

                <section className="flex flex-1 flex-col items-start gap-3 rounded-[20px] border border-dorado bg-dorado-claro p-6">
                    <TagEstado estado={resumen.invitacion ? 'pendiente' : 'neutro'}>{resumen.invitacion ? 'Pendiente' : 'Sin invitación'}</TagEstado>
                    <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">
                        {resumen.encuesta?.title ?? 'Encuesta de egresado'}
                    </h2>
                    <p className="text-sm text-dorado-texto">
                        {resumen.invitacion
                            ? `Tu respuesta ayuda al centro a mejorar los ciclos. Cierra el ${formatearFecha(resumen.invitacion.expiresAt)}.`
                            : 'Cuando el centro te invite a una encuesta, aparecerá aquí y recibirás el enlace por correo.'}
                    </p>
                    {resumen.invitacion && <Button className="mt-3" onClick={() => navigate('/mi-area/encuesta')}>Responder encuesta</Button>}
                </section>
            </div>

            <div className="flex min-w-0 flex-1">
                <InfoDatos />
            </div>

            <div className="flex w-full shrink-0 lg:w-[460px] flex-col gap-6">
                <TarjetaConsentimiento alumno={alumno} actual={resumen.actual} onCambiado={recargar} />
                <section className="flex flex-1 flex-col gap-4 rounded-[20px] bg-white p-6">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-8 items-center justify-center rounded-full bg-verde-claro">
                            <img src={iconoHistorial} alt="" className="size-4" />
                        </div>
                        <h2 className="flex-1 font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Historial</h2>
                        <p className="text-sm text-neutro-700">Registro inmutable</p>
                    </div>
                    {resumen.historial.length === 0 ? (
                        <p className="text-sm text-neutro-500">Todavía no has respondido a ninguna solicitud.</p>
                    ) : (
                        <ul className="flex flex-wrap gap-2">
                            {resumen.historial.slice(0, 3).map((consent) => (
                                <li key={consent.id} className="rounded-[10px] bg-verde-claro px-3 py-2 text-sm text-verde">
                                    {textoEstado[consent.status]} · {formatearFecha(consent.recordedAt)}
                                </li>
                            ))}
                        </ul>
                    )}
                    <Link to="/mi-area/consentimiento" className="mt-auto flex items-center gap-1 self-start font-semibold text-verde">
                        Ver historial completo
                        <img src={iconoChevron} alt="" className="size-4" />
                    </Link>
                </section>
            </div>
        </div>
    )
}

export default MiAreaResumenPage
