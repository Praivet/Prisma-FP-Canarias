import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import iconoAvisos from '../../../assets/home/icono-3.svg'
import iconoAlumnado from '../../../assets/home/icono-4.svg'
import CabeceraBuscar from '../../../components/cabecera/CabeceraBuscar'
import CabeceraEtiqueta from '../../../components/cabecera/CabeceraEtiqueta'
import CabeceraPagina from '../../../components/cabecera/CabeceraPagina'
import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import { useDatosAdmin } from '../hooks/useAdmin'

const pestanas = [
    { to: '/administracion', label: 'Gestión de usuarios', end: true },
    { to: '/administracion/roles', label: 'Roles y permisos' },
    { to: '/administracion/centros', label: 'Centros y configuración' },
    { to: '/administracion/consentimientos', label: 'Consentimientos' },
    { to: '/administracion/auditoria', label: 'Auditoría' },
]

// Figma "Administración y control" (ADMIN only).
function AdminLayout() {
    const contexto = useDatosAdmin()
    const { datos, resumen, error, busqueda, setBusqueda } = contexto
    // "Crear / habilitar usuario" of the header opens the form of the users card.
    const [creando, setCreando] = useState(false)

    let contenido
    if (error) contenido = <EstadoVacio titulo="No se han podido cargar los datos" texto={error} error />
    else if (!datos) contenido = <p role="status" className="m-auto text-sm text-neutro-500">Cargando…</p>
    else contenido = <Outlet context={{ ...contexto, creando, setCreando }} />

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraPagina
                pestanas={pestanas}
                saludo="Gestiona cuentas y acceso,"
                nombre="Administración y control"
                etiquetas={
                    datos &&
                    resumen && (
                        <>
                            <CabeceraEtiqueta icono={iconoAlumnado} texto="Cuentas" valor={String(datos.users.length)} />
                            <CabeceraEtiqueta icono={iconoAvisos} texto="Cuentas no activas" valor={String(datos.users.filter((usuario) => resumen.estadoDe(usuario) !== 'Activo').length)} />
                        </>
                    )
                }
                acciones={
                    datos && (
                        <>
                            <CabeceraBuscar value={busqueda} onChange={(event) => setBusqueda(event.target.value)} />
                            <Button variant="onDark" onClick={() => setCreando(true)}>Crear usuario</Button>
                        </>
                    )
                }
            />
            <main className="flex flex-1 flex-col gap-4 px-4 py-5 lg:px-8">{contenido}</main>
        </div>
    )
}

export default AdminLayout
