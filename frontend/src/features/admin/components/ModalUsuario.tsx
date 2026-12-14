import { useState } from 'react'

import { CampoFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import { userRoleService } from '../../auth/services/userRoleService'
import type { Role } from '../../auth/types/role'
import { actualizarCuenta, nombreRol, registrarCuenta, type Usuario } from '../hooks/useAdmin'

interface ModalUsuarioProps {
    // Without usuario the modal creates a new account.
    usuario?: Usuario
    roles: Role[]
    rolesActuales: Role[]
    onCerrar: () => void
    onGuardado: () => void
}

// "Crear / habilitar usuario" and "Editar": personal data and roles of an account.
function ModalUsuario({ usuario, roles, rolesActuales, onCerrar, onGuardado }: ModalUsuarioProps) {
    const [valores, setValores] = useState({ firstName: usuario?.firstName ?? '', lastName: usuario?.lastName ?? '', email: usuario?.email ?? '', password: '' })
    const [elegidos, setElegidos] = useState(() => new Set(rolesActuales.map((rol) => rol.id)))
    const cambiar = (campo: keyof typeof valores) => (event: { target: { value: string } }) => setValores({ ...valores, [campo]: event.target.value })

    function alternar(rolId: number) {
        const nuevos = new Set(elegidos)
        if (nuevos.has(rolId)) nuevos.delete(rolId)
        else nuevos.add(rolId)
        setElegidos(nuevos)
    }

    async function guardar() {
        if (elegidos.size === 0) throw new Error('Elige al menos un rol')
        let id = usuario?.id
        if (usuario) {
            await actualizarCuenta(usuario.id, { firstName: valores.firstName, lastName: valores.lastName, email: valores.email })
        } else {
            const creado = await registrarCuenta(valores.email, valores.password, valores.firstName, valores.lastName)
            id = creado.user.id
        }
        // Register gives the STUDENT role by default, so the roles are read again from the account.
        const actuales = usuario ? new Set(rolesActuales.map((rol) => rol.id)) : new Set(roles.filter((rol) => rol.name === 'STUDENT').map((rol) => rol.id))
        const cuenta = id as number
        for (const rol of roles) {
            if (elegidos.has(rol.id) && !actuales.has(rol.id)) await userRoleService.create({ userId: cuenta, roleId: rol.id })
            if (!elegidos.has(rol.id) && actuales.has(rol.id)) await userRoleService.remove(cuenta, rol.id)
        }
        onGuardado()
        onCerrar()
    }

    return (
        <Formulario abierto titulo={usuario ? 'Editar usuario' : 'Crear usuario'} onCerrar={onCerrar} onGuardar={guardar} accion={usuario ? 'Guardar' : 'Crear usuario'}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CampoFormulario id="usuario-nombre" etiqueta="Nombre" required value={valores.firstName} onChange={cambiar('firstName')} />
                <CampoFormulario id="usuario-apellidos" etiqueta="Apellidos" required value={valores.lastName} onChange={cambiar('lastName')} />
            </div>
            <CampoFormulario id="usuario-correo" etiqueta="Correo" type="email" required value={valores.email} onChange={cambiar('email')} />
            {!usuario && (
                <CampoFormulario id="usuario-clave" etiqueta="Contraseña temporal (mínimo 6 caracteres)" type="password" required minLength={6} autoComplete="new-password" value={valores.password} onChange={cambiar('password')} />
            )}
            <fieldset className="flex flex-col gap-2">
                <legend className="pb-1 text-sm font-medium text-verde-oscuro">Roles</legend>
                <div className="flex flex-wrap gap-2">
                    {roles.map((rol) => (
                        <label key={rol.id} className="flex items-center gap-2 rounded-lg border border-verde-borde px-3 py-2 text-sm text-verde-oscuro has-checked:border-verde has-checked:bg-verde-claro">
                            <input type="checkbox" className="accent-verde" checked={elegidos.has(rol.id)} onChange={() => alternar(rol.id)} />
                            {nombreRol(rol.name)}
                        </label>
                    ))}
                </div>
            </fieldset>
        </Formulario>
    )
}

export default ModalUsuario
