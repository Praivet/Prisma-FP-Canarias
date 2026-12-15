import { useState } from 'react'

import Desplegable from '../../../components/ui/Desplegable'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import ModalConfirmar from '../../../components/ui/ModalConfirmar'
import TagEstado from '../../../components/ui/TagEstado'
import { useSession } from '../../../hooks/useSession'
import type { Session } from '../../../services/session'
import { actualizarCuenta, nombreRol, useAdmin, type EstadoCuenta, type Usuario } from '../hooks/useAdmin'
import ModalUsuario from './ModalUsuario'

const tagEstado: Record<EstadoCuenta, 'ok' | 'pendiente' | 'neutro'> = { Activo: 'ok', Bloqueado: 'pendiente', Inactivo: 'neutro' }

// Figma "Gestión de usuarios": accounts with their roles and state; edit, activate or deactivate them.
function TarjetaUsuarios({ creando, onCerrarCreacion }: { creando: boolean; onCerrarCreacion: () => void }) {
    const session = useSession() as Session
    const { datos, resumen, recargar, busqueda } = useAdmin()
    const [rolFiltro, setRolFiltro] = useState('')
    const [estadoFiltro, setEstadoFiltro] = useState('')
    const [editando, setEditando] = useState<Usuario | null>(null)
    const [cambiando, setCambiando] = useState<Usuario | null>(null)
    if (!datos || !resumen) return null

    const texto = busqueda.trim().toLowerCase()
    const visibles = datos.users.filter((usuario) => {
        if (rolFiltro && !resumen.rolesDe(usuario.id).some((rol) => String(rol.id) === rolFiltro)) return false
        if (estadoFiltro && resumen.estadoDe(usuario) !== estadoFiltro) return false
        return !texto || `${usuario.firstName} ${usuario.lastName} ${usuario.email}`.toLowerCase().includes(texto)
    })

    // Activate also unlocks the account (failed attempts back to 0).
    async function cambiarEstado(usuario: Usuario) {
        const activar = resumen?.estadoDe(usuario) !== 'Activo'
        const cambios = activar ? { isActive: true, failedLoginAttempts: 0, lockedUntil: null } : { isActive: false }
        await actualizarCuenta(usuario.id, cambios)
        recargar()
    }

    return (
        <section className="flex min-w-0 flex-1 flex-col gap-2 rounded-[20px] bg-white p-4">
            <div className="flex items-center justify-between gap-4">
                <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Gestión de usuarios</h2>
                <p className="text-xs font-medium text-neutro-700">{visibles.length} de {datos.users.length} cuentas</p>
            </div>
            <div className="flex items-center justify-end gap-2">
                <Desplegable aria-label="Rol" value={rolFiltro} onChange={(event) => setRolFiltro(event.target.value)} opciones={[{ value: '', label: 'Todos los roles' }, ...datos.roles.map((rol) => ({ value: String(rol.id), label: nombreRol(rol.name) }))]} />
                <Desplegable aria-label="Estado" value={estadoFiltro} onChange={(event) => setEstadoFiltro(event.target.value)} opciones={[{ value: '', label: 'Todos los estados' }, ...Object.keys(tagEstado).map((valor) => ({ value: valor, label: valor }))]} />
            </div>
            {visibles.length === 0 ? (
                <EstadoVacio titulo="Sin cuentas" texto="Ninguna cuenta coincide con la búsqueda o los filtros." />
            ) : (
                <table className="w-full text-left">
                    <thead>
                        <tr className="text-xs font-medium text-neutro-700">
                            <th scope="col" className="py-1 font-medium">USUARIO</th>
                            <th scope="col" className="w-[180px] py-1 font-medium">ROL</th>
                            <th scope="col" className="w-[110px] py-1 font-medium">ESTADO</th>
                            <th scope="col" className="w-[160px] py-1 font-medium">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibles.map((usuario) => {
                            const estado = resumen.estadoDe(usuario)
                            const propia = usuario.id === session.userId
                            return (
                                <tr key={usuario.id} className="h-[43px] border-b border-verde-borde">
                                    <td>
                                        <p className="text-sm text-verde-oscuro">{usuario.firstName} {usuario.lastName}</p>
                                        <p className="text-xs font-medium text-neutro-700">{usuario.email}</p>
                                    </td>
                                    <td className="text-sm text-verde-oscuro">{resumen.rolesDe(usuario.id).map((rol) => nombreRol(rol.name)).join(', ') || '—'}</td>
                                    <td><TagEstado estado={tagEstado[estado]}>{estado}</TagEstado></td>
                                    <td className="text-xs font-medium text-verde">
                                        <button type="button" className="mr-3.5 hover:underline" onClick={() => setEditando(usuario)}>Editar</button>
                                        {/* The admin cannot deactivate their own account. */}
                                        {!propia && (
                                            <button type="button" className="hover:underline" onClick={() => setCambiando(usuario)}>
                                                {estado === 'Activo' ? 'Desactivar' : 'Activar'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            )}
            {(editando || creando) && (
                <ModalUsuario
                    usuario={editando ?? undefined}
                    roles={datos.roles}
                    rolesActuales={editando ? resumen.rolesDe(editando.id) : []}
                    onCerrar={() => {
                        setEditando(null)
                        onCerrarCreacion()
                    }}
                    onGuardado={recargar}
                />
            )}
            <ModalConfirmar
                abierto={cambiando !== null}
                titulo={cambiando && resumen.estadoDe(cambiando) === 'Activo' ? '¿Desactivar la cuenta?' : '¿Activar la cuenta?'}
                texto={cambiando && resumen.estadoDe(cambiando) === 'Activo' ? `${cambiando.email} no podrá iniciar sesión hasta que se active de nuevo.` : `${cambiando?.email ?? ''} podrá volver a iniciar sesión.`}
                accion={cambiando && resumen.estadoDe(cambiando) === 'Activo' ? 'Desactivar' : 'Activar'}
                onCerrar={() => setCambiando(null)}
                onConfirmar={async () => {
                    if (cambiando) await cambiarEstado(cambiando)
                    setCambiando(null)
                }}
            />
        </section>
    )
}

export default TarjetaUsuarios
