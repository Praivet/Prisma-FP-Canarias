import { useState } from 'react'

import Button from '../../../components/ui/Button'
import Desplegable from '../../../components/ui/Desplegable'
import Dialogo from '../../../components/ui/Dialogo'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import Icono from '../../../components/ui/Icono'
import TagEstado from '../../../components/ui/TagEstado'
import type { Informe } from '../hooks/useIndicadores'

interface TarjetaInformesProps {
    informes: Informe[]
    periodo: string
}

// One CSV for Excel: ";" separator and BOM so the accents open well in Spanish Excel.
function descargarCsv(informes: Informe[], periodo: string) {
    const celda = (valor: string | number) => `"${String(valor).replace(/"/g, '""')}"`
    const bloques = informes.map((informe) => [[informe.titulo], informe.columnas, ...informe.filas].map((fila) => fila.map(celda).join(';')).join('\n'))
    const blob = new Blob(['\uFEFF' + bloques.join('\n\n')], { type: 'text/csv;charset=utf-8' })
    const enlace = document.createElement('a')
    enlace.href = URL.createObjectURL(blob)
    enlace.download = `informes-prisma-${periodo.replace(/\s+/g, '-').toLowerCase()}.csv`
    enlace.click()
    URL.revokeObjectURL(enlace.href)
}

function TablaInforme({ informe }: { informe: Informe }) {
    if (informe.filas.length === 0) return <EstadoVacio titulo="Sin datos" texto="No hay registros para este informe con los filtros elegidos." />
    return (
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b border-verde-borde text-xs text-neutro-700">
                    {informe.columnas.map((columna) => <th key={columna} scope="col" className="py-2 pr-4 font-medium">{columna}</th>)}
                </tr>
            </thead>
            <tbody>
                {informe.filas.map((fila, indice) => (
                    <tr key={indice} className="border-b border-verde-borde last:border-0">
                        {fila.map((valor, columna) => <td key={columna} className="py-2 pr-4 text-verde-oscuro">{valor}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

// Figma "Consulta de informes": search, type filter, consult each report and export them.
function TarjetaInformes({ informes, periodo }: TarjetaInformesProps) {
    const [busqueda, setBusqueda] = useState('')
    const [tipo, setTipo] = useState('')
    const [abierto, setAbierto] = useState<Informe | null>(null)
    const texto = busqueda.trim().toLowerCase()
    const visibles = informes.filter((informe) => (!tipo || informe.tipo === tipo) && (!texto || `${informe.titulo} ${informe.descripcion}`.toLowerCase().includes(texto)))

    return (
        <section className="flex flex-col gap-2 rounded-[20px] bg-white px-5 py-4">
            <div className="flex flex-wrap items-center gap-4">
                <h2 className="flex-1 font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Informes</h2>
                <p className="flex-1 text-sm text-neutro-700">Consulta y analiza los informes de tu ámbito autorizado.</p>
                <Button variant="secondary" className="h-8" onClick={() => window.print()}>Exportar PDF</Button>
                <Button className="h-8" disabled={visibles.length === 0} onClick={() => descargarCsv(visibles, periodo)}>Exportar Excel</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <label className="flex h-10 w-full lg:w-[400px] items-center gap-2 rounded-[10px] border border-verde-borde px-3">
                    <span className="sr-only">Buscar informe</span>
                    <input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por nombre de informe…" className="flex-1 bg-transparent text-xs font-medium text-verde-oscuro outline-none placeholder:text-neutro-700" />
                </label>
                <Desplegable
                    aria-label="Tipo de informe"
                    value={tipo}
                    onChange={(event) => setTipo(event.target.value)}
                    opciones={[{ value: '', label: 'Todos los tipos' }, ...['Empleabilidad', 'Prácticas', 'Encuestas'].map((valor) => ({ value: valor, label: valor }))]}
                />
                <p className="flex-1 text-xs font-medium text-neutro-700">Periodo y ciclo: filtros aplicados arriba</p>
            </div>
            {visibles.length === 0 ? (
                <p className="py-3 text-sm text-neutro-500">Ningún informe coincide con la búsqueda.</p>
            ) : (
                <ul>
                    {visibles.map((informe) => (
                        <li key={informe.clave} className="flex min-h-10 items-center gap-6 border-b border-verde-borde py-1.5">
                            <div className="flex min-w-0 flex-1 flex-col">
                                <p className="text-sm text-verde-oscuro">{informe.titulo}</p>
                                <p className="text-xs font-medium text-neutro-700">{informe.descripcion}</p>
                            </div>
                            <p className="w-[150px] text-sm text-neutro-700">{periodo}</p>
                            <div className="w-[130px]"><TagEstado>Agregado</TagEstado></div>
                            <Button variant="secondary" className="h-8" onClick={() => setAbierto(informe)}>Consultar ↗</Button>
                        </li>
                    ))}
                </ul>
            )}
            <p className="rounded-lg bg-dorado-claro px-3 py-1.5 text-xs font-medium text-dorado-texto">
                Exportación limitada a datos agregados: ni el PDF ni el Excel llevan nombres de alumnos.
            </p>
            <Dialogo abierto={abierto !== null} onCerrar={() => setAbierto(null)} titulo={abierto?.titulo ?? ''} ancho="w-[720px]" insignia={<Icono nombre="encuesta" className="size-5" />}>
                {abierto && (
                    <div className="flex flex-col gap-3">
                        <p className="text-sm text-neutro-700">{abierto.descripcion} · {periodo}</p>
                        <TablaInforme informe={abierto} />
                    </div>
                )}
            </Dialogo>
        </section>
    )
}

export default TarjetaInformes
