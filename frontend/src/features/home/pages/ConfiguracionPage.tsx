import { Radio, RadioGroup } from '@headlessui/react'
import { useState } from 'react'

import Button from '../../../components/ui/Button'
import CabeceraSeccion from '../../../components/ui/CabeceraSeccion'
import Desplegable from '../../../components/ui/Desplegable'
import Dialogo from '../../../components/ui/Dialogo'
import FilaAjuste from '../../../components/ui/FilaAjuste'
import Interruptor from '../../../components/ui/Interruptor'
import TagEstado from '../../../components/ui/TagEstado'
import { areasDe } from '../../../config/areas'
import { guardarPreferencias, leerPreferencias, preferenciasPorDefecto, type Preferencias, type TamanoTexto } from '../../../config/preferencias'
import { useSession } from '../../../hooks/useSession'
import type { Session } from '../../../services/session'
import { userService } from '../../auth/services/userService'
import InfoDatos from '../../consents/components/InfoDatos'
import CabeceraInicio from '../components/CabeceraInicio'

const tamanos: { valor: TamanoTexto; etiqueta: string; clase: string }[] = [
    { valor: 'pequeno', etiqueta: 'Texto pequeño', clase: 'text-[12px]' },
    { valor: 'normal', etiqueta: 'Texto normal', clase: 'text-[15px]' },
    { valor: 'grande', etiqueta: 'Texto grande', clase: 'text-[18px]' },
]

// Figma "B4 · Inicio · Configuración". Nothing changes until "Guardar preferencias".
function ConfiguracionPage() {
    const session = useSession() as Session
    const [borrador, setBorrador] = useState(leerPreferencias)
    const [mensaje, setMensaje] = useState<string | null>(null)
    const [politica, setPolitica] = useState(false)

    function cambiar<K extends keyof Preferencias>(campo: K, valor: Preferencias[K]) {
        setBorrador({ ...borrador, [campo]: valor })
        setMensaje(null)
    }

    // "Descargar mis datos": a JSON file with the account data the API gives to this user.
    async function descargar() {
        const usuario = await userService.getById(session.userId).catch(() => null)
        const cuenta = usuario
            ? { id: usuario.id, email: usuario.email, firstName: usuario.firstName, lastName: usuario.lastName, isActive: usuario.isActive, createdAt: usuario.createdAt }
            : { id: session.userId, email: session.email, firstName: session.firstName, lastName: session.lastName }
        const contenido = JSON.stringify({ cuenta, roles: session.roles, preferencias: leerPreferencias() }, null, 2)
        const enlace = document.createElement('a')
        enlace.href = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }))
        enlace.download = `mis-datos-prisma-${session.userId}.json`
        enlace.click()
        URL.revokeObjectURL(enlace.href)
    }

    const opcionesInicio = areasDe(session.roles).map((area) => ({ value: area.to, label: area.label }))

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraInicio />
            <main className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row px-4 py-5 lg:px-12 lg:py-8">
                <div className="flex min-w-0 flex-1 flex-col gap-6">
                    <div className="flex flex-1 flex-col gap-6 lg:flex-row">
                        <section className="flex min-w-0 flex-1 flex-col rounded-[20px] bg-white p-6">
                            <div className="flex"><CabeceraSeccion icono="ajustes" titulo="Preferencias generales" /></div>
                            <div className="flex flex-col pt-1">
                                <FilaAjuste titulo="Idioma" descripcion="Idioma de la interfaz">
                                    <Desplegable value="es" disabled opciones={[{ value: 'es', label: 'Español' }]} />
                                </FilaAjuste>
                                <FilaAjuste titulo="Página de inicio" descripcion="Lo primero que ves al entrar">
                                    <Desplegable value={borrador.inicio || opcionesInicio[0]?.value} onChange={(event) => cambiar('inicio', event.target.value)} opciones={opcionesInicio} />
                                </FilaAjuste>
                                <FilaAjuste titulo="Formato de fecha" descripcion="Cómo se muestran las fechas">
                                    <Desplegable
                                        value={borrador.formatoFecha}
                                        onChange={(event) => cambiar('formatoFecha', event.target.value as Preferencias['formatoFecha'])}
                                        opciones={[
                                            { value: 'dd/mm/aaaa', label: 'dd/mm/aaaa' },
                                            { value: 'aaaa-mm-dd', label: 'aaaa-mm-dd' },
                                            { value: 'largo', label: '14 de diciembre de 2026' },
                                        ]}
                                    />
                                </FilaAjuste>
                                <FilaAjuste titulo="Tema" descripcion="El tema oscuro aún no está diseñado">
                                    <Desplegable value="claro" disabled opciones={[{ value: 'claro', label: 'Claro' }]} />
                                </FilaAjuste>
                            </div>
                        </section>
                        <section className="flex min-w-0 flex-1 flex-col rounded-[20px] bg-white p-6">
                            <div className="flex"><CabeceraSeccion icono="notificaciones" titulo="Notificaciones" /></div>
                            <div className="flex flex-col pt-1">
                                <FilaAjuste titulo="Avisos en la plataforma" descripcion="Marca las notificaciones nuevas">
                                    <Interruptor activo={borrador.avisosPlataforma} onCambiar={(valor) => cambiar('avisosPlataforma', valor)} />
                                </FilaAjuste>
                                <FilaAjuste titulo="Resumen semanal por correo" descripcion="Cada lunes, tu alumnado asignado">
                                    <Interruptor activo={borrador.resumenSemanal} onCambiar={(valor) => cambiar('resumenSemanal', valor)} />
                                </FilaAjuste>
                                <FilaAjuste titulo="Recordatorios de seguimiento" descripcion="Un día antes de cada visita">
                                    <Interruptor activo={borrador.recordatorios} onCambiar={(valor) => cambiar('recordatorios', valor)} />
                                </FilaAjuste>
                                <FilaAjuste titulo="Sonido de avisos" descripcion="Solo en escritorio">
                                    <Interruptor activo={borrador.sonido} onCambiar={(valor) => cambiar('sonido', valor)} />
                                </FilaAjuste>
                            </div>
                            <p className="mt-auto pt-2 text-xs text-neutro-500">Los correos y el sonido se guardan como preferencia: el backend aún no los envía.</p>
                        </section>
                    </div>
                    <div className="flex items-center justify-end gap-3">
                        {mensaje && <p role="status" className="mr-auto text-sm text-verde">{mensaje}</p>}
                        <Button variant="secondary" onClick={() => { setBorrador(preferenciasPorDefecto()); setMensaje(null) }}>Restablecer</Button>
                        <Button onClick={() => { guardarPreferencias(borrador); setMensaje('Preferencias guardadas en este navegador.') }}>Guardar preferencias</Button>
                    </div>
                </div>

                <div className="flex w-full shrink-0 lg:w-[500px] flex-col gap-6">
                    <section className="flex flex-col rounded-[20px] bg-white p-6">
                        <div className="flex"><CabeceraSeccion icono="alumno" titulo="Accesibilidad" /></div>
                        <div className="flex flex-col pt-1">
                            <div className="flex items-center gap-3.5 border-b border-verde-borde py-3.5">
                                <p id="tamano-texto" className="flex-1 text-[15px] font-semibold text-verde-oscuro">Tamaño del texto</p>
                                <RadioGroup value={borrador.tamanoTexto} onChange={(valor) => cambiar('tamanoTexto', valor)} aria-labelledby="tamano-texto" className="flex items-center gap-1 rounded-full bg-fondo p-1">
                                    {tamanos.map((tamano) => (
                                        <Radio
                                            key={tamano.valor}
                                            value={tamano.valor}
                                            aria-label={tamano.etiqueta}
                                            className={`cursor-pointer rounded-full px-3 py-1 font-semibold text-neutro-500 focus-visible:outline-2 focus-visible:outline-verde data-checked:bg-white data-checked:text-verde-oscuro ${tamano.clase}`}
                                        >
                                            A
                                        </Radio>
                                    ))}
                                </RadioGroup>
                            </div>
                            <FilaAjuste titulo="Alto contraste" descripcion="Refuerza bordes y textos">
                                <Interruptor activo={borrador.altoContraste} onCambiar={(valor) => cambiar('altoContraste', valor)} />
                            </FilaAjuste>
                            <FilaAjuste titulo="Reducir animaciones">
                                <Interruptor activo={borrador.reducirAnimaciones} onCambiar={(valor) => cambiar('reducirAnimaciones', valor)} />
                            </FilaAjuste>
                        </div>
                    </section>
                    <section className="flex flex-1 flex-col gap-3 rounded-[20px] border border-dorado bg-dorado-claro p-6">
                        <TagEstado estado="pendiente">RGPD</TagEstado>
                        <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Privacidad y datos</h2>
                        <p className="text-sm leading-[1.45] text-dorado-texto">Consulta cómo tratamos tus datos y descarga una copia de la información de tu cuenta.</p>
                        <div className="flex flex-wrap gap-3">
                            <Button onClick={() => setPolitica(true)}>Política de privacidad</Button>
                            <Button variant="secondary" onClick={() => void descargar()}>Descargar mis datos</Button>
                        </div>
                    </section>
                </div>
            </main>
            <Dialogo abierto={politica} onCerrar={() => setPolitica(false)} titulo="Política de privacidad" ancho="w-[640px]">
                <InfoDatos />
            </Dialogo>
        </div>
    )
}

export default ConfiguracionPage
