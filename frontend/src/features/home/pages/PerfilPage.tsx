import { useState } from 'react'

import ModalCerrarSesion from '../../../components/cabecera/ModalCerrarSesion'
import Avatar from '../../../components/ui/Avatar'
import Button from '../../../components/ui/Button'
import CabeceraSeccion from '../../../components/ui/CabeceraSeccion'
import Icono from '../../../components/ui/Icono'
import { formatearFecha } from '../../../config/preferencias'
import { useSession } from '../../../hooks/useSession'
import { iniciales, saveSession, type Session } from '../../../services/session'
import { userService } from '../../auth/services/userService'
import CabeceraInicio from '../components/CabeceraInicio'
import { usePerfil } from '../hooks/usePerfil'

const nombresRol: Record<string, string> = { ADMIN: 'Administrador/a', COORDINATOR: 'Coordinación', TEACHER: 'Tutor/a', STUDENT: 'Alumno/a' }

function Dato({ etiqueta, valor, oscuro = false }: { etiqueta: string; valor: string; oscuro?: boolean }) {
    return (
        <div className={`flex items-center justify-between gap-4 border-b py-2.5 last:border-0 ${oscuro ? 'border-white/18 text-white' : 'border-verde-borde'}`}>
            <p className={`text-sm ${oscuro ? '' : 'text-neutro-700'}`}>{etiqueta}</p>
            <p className={`text-right font-semibold ${oscuro ? '' : 'text-verde-oscuro'}`}>{valor}</p>
        </div>
    )
}

// Read-only field (Figma: grey box with a lock): the administration manages it.
function CampoBloqueado({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex flex-1 flex-col gap-1.5">
            <p className="text-sm text-neutro-700">{etiqueta}</p>
            <div className="flex h-[46px] items-center gap-2 rounded-[10px] border border-verde-borde bg-fondo px-3.5 text-[15px] text-neutro-500">
                <span className="min-w-0 flex-1 truncate">{valor}</span>
                <Icono nombre="privacidad" className="size-3.5" />
            </div>
        </div>
    )
}

// Figma "B2 · Inicio · Mi perfil".
function PerfilPage() {
    const session = useSession() as Session
    const { datos, recargar } = usePerfil(session)
    // null = nothing typed yet, so the form shows the saved values.
    const [valores, setValores] = useState<{ firstName: string; lastName: string } | null>(null)
    const [estado, setEstado] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)
    const [guardando, setGuardando] = useState(false)
    const [cerrando, setCerrando] = useState(false)

    const usuario = datos?.usuario ?? null
    const guardados = { firstName: usuario?.firstName ?? session.firstName, lastName: usuario?.lastName ?? session.lastName }
    const actuales = valores ?? guardados
    // Only a role with user:update (ADMIN) can save; the API refuses the others.
    const puedeEditar = usuario !== null && session.roles.includes('ADMIN')
    const rol = session.roles.map((nombre) => nombresRol[nombre] ?? nombre).join(', ')

    async function guardar() {
        if (!usuario) return
        setGuardando(true)
        setEstado(null)
        try {
            // PUT /users needs the whole record: the unchanged email and hash go back as they came.
            await userService.update(usuario.id, { email: usuario.email, passwordHash: usuario.passwordHash, ...actuales })
            saveSession({ ...session, ...actuales })
            setValores(null)
            recargar()
            setEstado({ tipo: 'ok', texto: 'Cambios guardados.' })
        } catch (err) {
            setEstado({ tipo: 'error', texto: err instanceof Error ? err.message : 'No se han podido guardar los cambios' })
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraInicio />
            <main className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row px-4 py-5 lg:px-12 lg:py-8">
                <section className="flex w-full shrink-0 lg:w-[440px] flex-col gap-4 rounded-[20px] bg-white p-6">
                    <div className="flex items-center gap-4">
                        <Avatar iniciales={iniciales(session)} />
                        <div className="flex min-w-0 flex-col gap-0.5">
                            <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">
                                {guardados.firstName} {guardados.lastName}
                            </h2>
                            <p className="text-sm text-neutro-700">
                                {rol}
                                {datos?.centro && ` · ${datos.centro.name}`}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <Dato etiqueta="Rol" valor={rol} />
                        {session.roles.includes('TEACHER') && (
                            <Dato etiqueta="Ciclos asignados" valor={datos?.ciclos === null || datos === null ? '—' : datos.ciclos.join(', ') || 'Ninguno'} />
                        )}
                        <Dato etiqueta="Correo del centro" valor={session.email} />
                        <Dato etiqueta="Cuenta creada" valor={formatearFecha(usuario?.createdAt)} />
                    </div>
                </section>

                <section className="flex min-w-0 flex-1 flex-col gap-5 rounded-[20px] bg-white p-6">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <CabeceraSeccion icono="alumno" titulo="Datos de la cuenta" />
                        <p className="text-[13px] text-neutro-500">{puedeEditar ? 'Solo puedes cambiar los campos editables' : 'Solo lectura'}</p>
                    </div>
                    <div className="flex flex-col gap-5 sm:flex-row">
                        {(['firstName', 'lastName'] as const).map((campo) => (
                            <div key={campo} className="flex flex-1 flex-col gap-1.5">
                                <label htmlFor={`perfil-${campo}`} className="text-sm text-neutro-700">{campo === 'firstName' ? 'Nombre' : 'Apellidos'}</label>
                                <input
                                    id={`perfil-${campo}`}
                                    className="h-[46px] rounded-[10px] border border-verde-borde bg-white px-3.5 text-[15px] text-verde-oscuro outline-none focus:border-verde read-only:bg-fondo read-only:text-neutro-500"
                                    value={actuales[campo]}
                                    readOnly={!puedeEditar}
                                    onChange={(event) => setValores({ ...actuales, [campo]: event.target.value })}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col gap-5 sm:flex-row">
                        <CampoBloqueado etiqueta="Correo del centro" valor={session.email} />
                        <CampoBloqueado etiqueta="Centro" valor={datos?.centro?.name ?? '—'} />
                    </div>
                    <p className="text-[13px] text-neutro-500">
                        {puedeEditar
                            ? 'El correo, el centro y el rol los gestiona el personal administrativo.'
                            : 'Tu rol no tiene permiso para cambiar los datos de la cuenta: pídeselo al administrador del centro.'}
                    </p>
                    {estado && (
                        <p role={estado.tipo === 'error' ? 'alert' : 'status'} className={`text-sm ${estado.tipo === 'error' ? 'text-error' : 'text-verde'}`}>
                            {estado.texto}
                        </p>
                    )}
                    {puedeEditar && (
                        <div className="mt-auto flex justify-end gap-3">
                            <Button variant="secondary" disabled={valores === null || guardando} onClick={() => setValores(null)}>Cancelar</Button>
                            <Button disabled={valores === null || guardando || !actuales.firstName.trim() || !actuales.lastName.trim()} onClick={guardar}>
                                {guardando ? 'Guardando…' : 'Guardar cambios'}
                            </Button>
                        </div>
                    )}
                </section>

                <section className="flex w-full shrink-0 lg:w-[500px] flex-col gap-4 rounded-[20px] bg-[linear-gradient(116deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-7">
                    <p className="self-start rounded-md bg-white/14 px-2.5 py-1 text-xs font-medium text-white">Cuenta protegida</p>
                    <h2 className="font-titulo text-2xl leading-[1.1] font-bold tracking-[-0.24px] text-white">Seguridad</h2>
                    <p className="text-sm leading-[1.45] text-white">Tu sesión se guarda solo en esta pestaña y caduca sola.</p>
                    <div className="flex flex-col">
                        <Dato oscuro etiqueta="Estado de la cuenta" valor={usuario && !usuario.isActive ? 'Desactivada' : 'Activa'} />
                        <Dato oscuro etiqueta="La sesión caduca" valor={`Hoy a las ${new Date(session.expiresAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`} />
                        {usuario && <Dato oscuro etiqueta="Intentos fallidos de acceso" valor={String(usuario.failedLoginAttempts)} />}
                    </div>
                    <div className="mt-auto flex flex-col gap-2">
                        <div className="flex gap-3">
                            <Button variant="onDark" disabled title="Falta el endpoint para cambiar la contraseña">Cambiar contraseña</Button>
                            <Button variant="ghostOnDark" onClick={() => setCerrando(true)}>Cerrar sesión</Button>
                        </div>
                        <p className="text-xs text-white/70">Cambiar la contraseña estará disponible cuando el backend tenga su endpoint.</p>
                    </div>
                </section>
            </main>
            <ModalCerrarSesion abierto={cerrando} onCerrar={() => setCerrando(false)} />
        </div>
    )
}

export default PerfilPage
