import { useState } from 'react'
import { Link } from 'react-router-dom'

import Avatar from '../../../components/ui/Avatar'
import BarraProgreso from '../../../components/ui/BarraProgreso'
import Desplegable from '../../../components/ui/Desplegable'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import Tabla from '../../../components/ui/Tabla'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import { formatearFecha } from '../../../config/preferencias'
import { estadoSituacion, textoConsentimiento } from '../components/etiquetasAlumno'
import { useAlumnado } from '../hooks/useAlumnado'
import type { FichaAlumno } from '../hooks/useDatosAlumnado'

const POR_PAGINA = 7

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-white/18 py-2.5 text-white last:border-0">
            <p className="text-sm">{etiqueta}</p>
            <p className="truncate font-semibold">{valor}</p>
        </div>
    )
}

// Figma "C1 · Alumnado · Listado".
function AlumnadoListaPage() {
    const { resumen, filtros, setFiltros, seleccionado, seleccionar } = useAlumnado()
    const [pagina, setPagina] = useState(1)
    if (!resumen) return null

    const paginas = Math.max(Math.ceil(resumen.fichas.length / POR_PAGINA), 1)
    // If a filter leaves fewer pages, stay on the last one that exists.
    const actual = Math.min(pagina, paginas)
    const visibles = resumen.fichas.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA)
    const ficha = resumen.fichaPorId.get(seleccionado ?? -1) ?? null
    const empresaDe = (item: FichaAlumno) => {
        const practica = item.practicaActual ?? item.practicas.at(-1)
        return practica ? (resumen.empresaPorId.get(practica.companyId)?.name ?? '—') : '—'
    }

    return (
        <div className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row">
            <TarjetaLista
                titulo="Alumnado asignado"
                icono="alumno"
                acciones={
                    <>
                        <Desplegable
                            aria-label="Situación"
                            value={filtros.situacion}
                            onChange={(event) => setFiltros({ ...filtros, situacion: event.target.value })}
                            opciones={[{ value: '', label: 'Situación' }, ...Object.keys(estadoSituacion).map((valor) => ({ value: valor, label: valor }))]}
                        />
                        <Desplegable
                            aria-label="Consentimiento"
                            value={filtros.consentimiento}
                            onChange={(event) => setFiltros({ ...filtros, consentimiento: event.target.value })}
                            opciones={[{ value: '', label: 'Consentimiento' }, ...Object.entries(textoConsentimiento).map(([value, label]) => ({ value, label }))]}
                        />
                    </>
                }
            >
                {resumen.fichas.length === 0 ? (
                    <EstadoVacio titulo="Sin alumnado" texto="Ningún alumno coincide con los filtros." />
                ) : (
                    <>
                        <Tabla<FichaAlumno>
                            filas={visibles}
                            clave={(item) => item.alumno.id}
                            seleccionada={seleccionado}
                            onSeleccionar={(item) => seleccionar(item.alumno.id)}
                            columnas={[
                                {
                                    titulo: 'Alumno',
                                    celda: (item) => (
                                        <span className="flex items-center gap-2.5">
                                            <Avatar iniciales={item.iniciales} />
                                            <span className="truncate">{item.nombre}</span>
                                        </span>
                                    ),
                                },
                                { titulo: 'DNI/NIE', celda: (item) => item.alumno.nationalId },
                                { titulo: 'Ciclo', celda: (item) => item.programa?.code ?? '—' },
                                { titulo: 'Empresa de prácticas', celda: empresaDe },
                                { titulo: 'Situación', celda: (item) => <TagEstado estado={estadoSituacion[item.situacion]}>{item.situacion}</TagEstado> },
                                {
                                    titulo: 'Ficha completada',
                                    celda: (item) => (
                                        <span className="flex items-center gap-2.5" title={item.pendientes.length ? `Falta: ${item.pendientes.join(', ')}` : 'Ficha completa'}>
                                            <BarraProgreso valor={item.completado} tono={item.completado === 100 ? 'verde' : 'dorado'} className="w-[110px]" />
                                            <span className="text-[13px] font-normal text-neutro-700">{item.completado} %</span>
                                        </span>
                                    ),
                                },
                            ]}
                        />
                        <div className="mt-auto flex items-center gap-2 pt-1.5">
                            <p className="flex-1 text-[13px] text-neutro-500">
                                Mostrando {(actual - 1) * POR_PAGINA + 1}–{(actual - 1) * POR_PAGINA + visibles.length} de {resumen.fichas.length}
                            </p>
                            <nav aria-label="Páginas" className="flex gap-2">
                                {Array.from({ length: paginas }, (_, indice) => indice + 1).map((numero) => (
                                    <button
                                        key={numero}
                                        type="button"
                                        aria-current={numero === actual ? 'page' : undefined}
                                        onClick={() => setPagina(numero)}
                                        className="size-8 rounded-full bg-fondo text-[13px] font-medium text-verde-oscuro aria-[current=page]:bg-verde-oscuro aria-[current=page]:text-white"
                                    >
                                        {numero}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </>
                )}
            </TarjetaLista>

            <section className="flex w-full shrink-0 lg:w-[500px] flex-col gap-4 rounded-[20px] bg-[linear-gradient(116deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-7">
                {!ficha ? (
                    <p className="text-white/80">Elige un alumno de la lista para ver su resumen.</p>
                ) : (
                    <>
                        <p className="self-start rounded-md bg-white/14 px-2.5 py-1 text-xs font-medium text-white">Alumno seleccionado</p>
                        <div className="flex items-center gap-3.5">
                            <Avatar iniciales={ficha.iniciales} tema="acento" />
                            <div className="flex min-w-0 flex-col gap-0.5 text-white">
                                <h2 className="font-titulo text-2xl leading-[1.1] font-bold tracking-[-0.24px]">{ficha.nombre}</h2>
                                <p className="text-sm">{ficha.programa ? `${ficha.programa.name} · ${ficha.curso?.name ?? ''}` : 'Sin matrícula conocida'}</p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between text-white">
                                <p className="text-sm">Ficha completada</p>
                                <p className="font-semibold">{ficha.completado} %</p>
                            </div>
                            <BarraProgreso valor={ficha.completado} tono="lima" />
                        </div>
                        <div className="flex flex-col">
                            <Dato etiqueta="DNI/NIE" valor={ficha.alumno.nationalId} />
                            <Dato etiqueta="Empresa de prácticas" valor={empresaDe(ficha)} />
                            <Dato etiqueta="Consentimiento RGPD" valor={textoConsentimiento[ficha.consentimiento?.status ?? 'sin-respuesta']} />
                            <Dato etiqueta="Última actualización" valor={formatearFecha(ficha.actualizado)} />
                        </div>
                        <div className="mt-auto flex gap-3">
                            <Link to={`/alumnado/${ficha.alumno.id}`} className="flex h-11 items-center rounded-lg bg-verde-lima px-[18px] text-sm font-semibold text-verde-oscuro">
                                Ver ficha completa
                            </Link>
                            <Link to={`/alumnado/${ficha.alumno.id}/experiencias`} className="flex h-11 items-center rounded-lg border border-white/50 px-[18px] text-sm font-semibold text-white">
                                Experiencias
                            </Link>
                        </div>
                    </>
                )}
            </section>
        </div>
    )
}

export default AlumnadoListaPage
