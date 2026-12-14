import { useState } from 'react'

import Button from '../../../components/ui/Button'
import Dialogo from '../../../components/ui/Dialogo'
import { rolePermissionService } from '../../auth/services/rolePermissionService'
import type { Role } from '../../auth/types/role'
import { nombreRol, useAdmin } from '../hooks/useAdmin'

// Permissions dialog of one role, grouped by module ("company:read" -> module "company").
function PermisosRol({ rol, onCerrar }: { rol: Role; onCerrar: () => void }) {
    const { datos, recargar } = useAdmin()
    const [guardando, setGuardando] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)
    if (!datos) return null
    const propios = new Set(datos.rolePermissions.filter((enlace) => enlace.roleId === rol.id).map((enlace) => enlace.permissionId))
    // ADMIN keeps every permission: taking one away could lock everybody out of this screen.
    const bloqueado = rol.name === 'ADMIN'
    const modulos = [...new Set(datos.permissions.map((permiso) => permiso.code.split(':')[0]))].sort()

    async function alternar(permisoId: number) {
        setGuardando(permisoId)
        setError(null)
        try {
            if (propios.has(permisoId)) await rolePermissionService.remove(rol.id, permisoId)
            else await rolePermissionService.create({ roleId: rol.id, permissionId: permisoId })
            recargar()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se ha podido cambiar el permiso')
        } finally {
            setGuardando(null)
        }
    }

    return (
        <Dialogo abierto onCerrar={onCerrar} titulo={`Permisos · ${nombreRol(rol.name)}`} ancho="w-[760px]">
            <div className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto pr-1">
                <p className="text-sm text-neutro-700">{rol.description} · {propios.size} permisos</p>
                {bloqueado && <p className="text-xs font-medium text-dorado-texto">Los permisos del administrador no se pueden quitar desde aquí.</p>}
                {error && <p role="alert" className="text-sm text-error">{error}</p>}
                {modulos.map((modulo) => (
                    <fieldset key={modulo} className="flex flex-col gap-1.5 border-b border-verde-borde pb-2">
                        <legend className="text-xs font-semibold text-verde-oscuro">{modulo}</legend>
                        <div className="flex flex-wrap gap-2">
                            {datos.permissions
                                .filter((permiso) => permiso.code.split(':')[0] === modulo)
                                .map((permiso) => (
                                    <label key={permiso.id} title={permiso.description} className="flex items-center gap-1.5 rounded-md border border-verde-borde px-2 py-1 text-xs text-verde-oscuro has-checked:bg-verde-claro">
                                        <input type="checkbox" className="accent-verde" checked={propios.has(permiso.id)} disabled={bloqueado || guardando !== null} onChange={() => alternar(permiso.id)} />
                                        {permiso.code.split(':')[1]}
                                    </label>
                                ))}
                        </div>
                    </fieldset>
                ))}
            </div>
        </Dialogo>
    )
}

// Figma "Roles y permisos": each role with its accounts and permissions.
function TarjetaRoles() {
    const { datos } = useAdmin()
    const [abierto, setAbierto] = useState<Role | null>(null)
    if (!datos) return null
    return (
        <section className="flex w-full shrink-0 lg:w-[430px] flex-col gap-3 rounded-[20px] bg-white p-5">
            <div className="flex flex-col gap-[3px]">
                <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Roles y permisos</h2>
                <p className="text-xs font-medium text-neutro-700">Permisos y ámbitos de acceso.</p>
            </div>
            <ul>
                {datos.roles.map((rol) => {
                    const cuentas = datos.userRoles.filter((enlace) => enlace.roleId === rol.id).length
                    const permisos = datos.rolePermissions.filter((enlace) => enlace.roleId === rol.id).length
                    return (
                        <li key={rol.id} className="flex min-h-[43px] items-center justify-between gap-3 border-b border-verde-borde py-1">
                            <div>
                                <p className="text-sm text-verde-oscuro">{nombreRol(rol.name)}</p>
                                <p className="text-xs font-medium text-neutro-700">{cuentas} {cuentas === 1 ? 'cuenta' : 'cuentas'} · {permisos} permisos</p>
                            </div>
                            <Button variant="secondary" className="h-8" onClick={() => setAbierto(rol)}>Gestionar ›</Button>
                        </li>
                    )
                })}
            </ul>
            {abierto && <PermisosRol rol={abierto} onCerrar={() => setAbierto(null)} />}
        </section>
    )
}

export default TarjetaRoles
