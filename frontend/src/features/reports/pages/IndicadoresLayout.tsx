import { Outlet } from 'react-router-dom'

import iconoAvisos from '../../../assets/home/icono-3.svg'
import iconoAlumnado from '../../../assets/home/icono-4.svg'
import iconoDesplegar from '../../../assets/home/icono-5.svg'
import CabeceraEtiqueta from '../../../components/cabecera/CabeceraEtiqueta'
import CabeceraFiltro from '../../../components/cabecera/CabeceraFiltro'
import CabeceraPagina from '../../../components/cabecera/CabeceraPagina'
import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import { useDatosIndicadores } from '../hooks/useIndicadores'

const pestanas = [
    { to: '/indicadores', label: 'Indicadores', end: true },
    { to: '/indicadores/informes', label: 'Informes' },
]

// Figma "Indicadores e informes": header with period and cycle, and the active tab below.
function IndicadoresLayout() {
    const contexto = useDatosIndicadores()
    const { resumen, error, filtros, setFiltros } = contexto

    let contenido
    if (error) contenido = <EstadoVacio titulo="No se han podido cargar los indicadores" texto={error} error />
    else if (!resumen) contenido = <p role="status" className="m-auto text-sm text-neutro-500">Cargando…</p>
    else contenido = <Outlet context={contexto} />

    return (
        <div className="flex min-h-screen flex-col bg-fondo">
            <CabeceraPagina
                pestanas={pestanas}
                saludo="Resultados de la FP,"
                nombre="Indicadores e informes"
                etiquetas={
                    resumen && (
                        <>
                            <CabeceraEtiqueta icono={iconoAlumnado} texto="Egresados" valor={String(resumen.egresados)} />
                            <CabeceraEtiqueta icono={iconoAvisos} texto="Periodo" valor={resumen.nombreCurso} />
                        </>
                    )
                }
                acciones={
                    resumen && (
                        <>
                            <CabeceraFiltro icono={iconoDesplegar} etiqueta="Periodo" opciones={resumen.opcionesCurso} value={filtros.cursoId} onChange={(event) => setFiltros({ ...filtros, cursoId: event.target.value })} />
                            <CabeceraFiltro icono={iconoDesplegar} etiqueta="Ciclo" opciones={resumen.opcionesCiclo} value={filtros.cicloId} onChange={(event) => setFiltros({ ...filtros, cicloId: event.target.value })} />
                            <Button variant="secondary" disabled={!filtros.cursoId && !filtros.cicloId} onClick={() => setFiltros({ cursoId: '', cicloId: '' })}>
                                Restablecer
                            </Button>
                        </>
                    )
                }
            />
            <main className="flex flex-1 flex-col gap-3 px-4 py-5 lg:px-8">{contenido}</main>
        </div>
    )
}

export default IndicadoresLayout
