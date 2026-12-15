import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import iconoEmpresas from '../../../assets/empresas/etiqueta-empresas.svg'
import iconoPracticas from '../../../assets/empresas/etiqueta-practicas.svg'
import iconoDesplegar from '../../../assets/home/icono-5.svg'
import CabeceraBuscar from '../../../components/cabecera/CabeceraBuscar'
import CabeceraEtiqueta from '../../../components/cabecera/CabeceraEtiqueta'
import CabeceraFiltro from '../../../components/cabecera/CabeceraFiltro'
import CabeceraPagina from '../../../components/cabecera/CabeceraPagina'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import { useDatosEmpresas } from '../hooks/useDatosEmpresas'

const pestanas = [
    { to: '/empresas', label: 'Resumen', end: true },
    { to: '/empresas/empresas', label: 'Empresas' },
    { to: '/empresas/practicas', label: 'Prácticas' },
    { to: '/empresas/contrataciones', label: 'Contrataciones' },
]

// Figma "E · Empresas y prácticas": header with filters, and the active tab below.
function EmpresasLayout() {
    const contexto = useDatosEmpresas()
    const { datos, ayudas, error, filtros, setFiltros } = contexto
    // Today as YYYY-MM-DD, taken once, to compare with the dates of the API.
    const [hoy] = useState(() => new Date().toISOString().slice(0, 10))
    const activas = datos?.internships.filter((practica) => practica.startDate.slice(0, 10) <= hoy && (!practica.endDate || practica.endDate.slice(0, 10) >= hoy)).length

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraPagina
                pestanas={pestanas}
                etiquetas={
                    datos && (
                        <>
                            <CabeceraEtiqueta icono={iconoEmpresas} texto="Empresas registradas" valor={String(datos.companies.length)} />
                            <CabeceraEtiqueta icono={iconoPracticas} texto="Prácticas activas" valor={String(activas)} />
                        </>
                    )
                }
                acciones={
                    ayudas && (
                        <>
                            <CabeceraFiltro icono={iconoDesplegar} etiqueta="Curso" opciones={ayudas.opcionesCurso} value={filtros.cursoId} onChange={(event) => setFiltros({ ...filtros, cursoId: event.target.value })} />
                            <CabeceraFiltro icono={iconoDesplegar} etiqueta="Familia profesional" opciones={ayudas.opcionesFamilia} value={filtros.familiaId} onChange={(event) => setFiltros({ ...filtros, familiaId: event.target.value })} />
                            <CabeceraBuscar value={filtros.busqueda} onChange={(event) => setFiltros({ ...filtros, busqueda: event.target.value })} />
                        </>
                    )
                }
            />
            {error ? (
                <main className="flex flex-1 p-8">
                    <EstadoVacio titulo="No se han podido cargar los datos" texto={error} error />
                </main>
            ) : !datos ? (
                <main className="flex flex-1 items-center justify-center p-8">
                    <p role="status" className="text-sm text-neutro-500">Cargando…</p>
                </main>
            ) : (
                <main className="flex flex-1 flex-col gap-2 px-4 py-5 lg:px-12 lg:py-8">
                    <Outlet context={contexto} />
                </main>
            )}
        </div>
    )
}

export default EmpresasLayout
