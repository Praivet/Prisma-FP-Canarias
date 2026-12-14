import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { useState } from 'react'

import iconoFiltrar from '../../../assets/empresas/filtrar.svg'
import iconoCalendario from '../../../assets/empresas/kpi-calendario.svg'
import iconoContratados from '../../../assets/empresas/kpi-contratados.svg'
import iconoEmpresas from '../../../assets/empresas/kpi-empresas.svg'
import Avatar from '../../../components/ui/Avatar'
import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import Tabla from '../../../components/ui/Tabla'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaKpi from '../../../components/ui/TarjetaKpi'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import ModalContratado from '../components/ModalContratado'
import ModalEmpresa from '../components/ModalEmpresa'
import type { Internship } from '../types/internship'
import { useEmpresas } from '../hooks/useEmpresas'
import { formatearFecha } from '../../../config/preferencias'

function formatoFecha(fecha: string | null) {
    return formatearFecha(fecha)
}

const filtrosContratado = {
    todas: 'Todas',
    si: 'Contratados',
    no: 'No contratados',
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex items-center justify-between border-b border-white/12 py-2.5 lg:whitespace-nowrap">
            <p className="text-sm text-white/70">{etiqueta}</p>
            <p className="font-semibold text-white">{valor}</p>
        </div>
    )
}

// Figma "E · Empresas y prácticas", tab Resumen.
function EmpresasResumenPage() {
    const { datos, ayudas, recargar } = useEmpresas()
    const [seleccionadaId, setSeleccionadaId] = useState<number | null>(null)
    const [contratado, setContratado] = useState<keyof typeof filtrosContratado>('todas')
    const [modal, setModal] = useState<'contratado' | 'empresa' | null>(null)
    // Reference date for "this month", taken once.
    const [hoy] = useState(() => new Date())

    if (!datos || !ayudas) return null

    const practicas = ayudas.practicas.filter((practica) =>
        contratado === 'todas' ? true : contratado === 'si' ? practica.wasHired : !practica.wasHired,
    )
    // The chosen row, or the first one when nothing is chosen yet.
    const seleccionada = practicas.find((practica) => practica.id === seleccionadaId) ?? practicas[0]
    const empresa = seleccionada && ayudas.empresaPorId.get(seleccionada.companyId)
    const alumno = seleccionada && ayudas.alumnoDePractica(seleccionada)

    const contratados = ayudas.practicas.filter((practica) => practica.wasHired).length
    const porcentaje = ayudas.practicas.length ? Math.round((contratados / ayudas.practicas.length) * 100) : 0
    const mes = hoy.toISOString().slice(0, 7)
    const acabanEsteMes = ayudas.practicas.filter((practica) => practica.endDate?.slice(0, 7) === mes).length

    return (
        <div className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row">
            <div className="flex min-w-0 flex-1 flex-col gap-6">
                <div className="flex flex-col gap-6 sm:flex-row">
                    <TarjetaKpi icono={iconoEmpresas} titulo="Empresas registradas" valor={String(datos.companies.length)} comparacion={`${datos.employmentRecords.length} contrataciones registradas`} />
                    <TarjetaKpi icono={iconoContratados} titulo="Contratados por su empresa de prácticas" valor={`${porcentaje} %`} comparacion={`${contratados} de ${ayudas.practicas.length} prácticas`} />
                    <TarjetaKpi icono={iconoCalendario} titulo="Prácticas que acaban este mes" valor={String(acabanEsteMes)} comparacion={hoy.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })} />
                </div>

                <TarjetaLista
                    titulo="Prácticas del curso"
                    icono="empresa"
                    acciones={
                        <Menu as="div" className="relative">
                            <MenuButton className="flex items-center gap-1.5 rounded-full border border-verde-borde px-3.5 py-2 text-sm text-verde-oscuro">
                                {contratado === 'todas' ? 'Filtrar' : filtrosContratado[contratado]}
                                <img src={iconoFiltrar} alt="" className="size-4" />
                            </MenuButton>
                            <MenuItems anchor="bottom end" className="z-10 mt-1 flex w-44 flex-col rounded-lg border border-verde-borde bg-white p-1 text-sm shadow-lg outline-none">
                                {Object.entries(filtrosContratado).map(([valor, texto]) => (
                                    <MenuItem key={valor}>
                                        <button
                                            type="button"
                                            onClick={() => setContratado(valor as keyof typeof filtrosContratado)}
                                            className="rounded-md px-3 py-2 text-left text-verde-oscuro data-focus:bg-verde-claro"
                                        >
                                            {texto}
                                        </button>
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>
                    }
                >
                    {practicas.length === 0 ? (
                        <EstadoVacio titulo="Sin prácticas" texto="No hay prácticas con los filtros elegidos." />
                    ) : (
                        <Tabla<Internship>
                            filas={practicas}
                            clave={(practica) => practica.id}
                            seleccionada={seleccionada?.id}
                            onSeleccionar={(practica) => setSeleccionadaId(practica.id)}
                            columnas={[
                                { titulo: 'Alumno', celda: (practica) => ayudas.nombreAlumno(ayudas.alumnoDePractica(practica)) },
                                { titulo: 'Empresa', celda: (practica) => ayudas.empresaPorId.get(practica.companyId)?.name ?? '—' },
                                { titulo: 'Sector', celda: (practica) => ayudas.empresaPorId.get(practica.companyId)?.sector ?? '—' },
                                { titulo: 'Contratado', celda: (practica) => <TagEstado estado={practica.wasHired ? 'ok' : 'pendiente'}>{practica.wasHired ? 'Sí' : 'No'}</TagEstado> },
                                { titulo: 'Fin', celda: (practica) => formatoFecha(practica.endDate) },
                            ]}
                        />
                    )}
                </TarjetaLista>
            </div>

            <aside className="flex w-full shrink-0 lg:w-[500px] flex-col gap-4 rounded-[20px] bg-[linear-gradient(116deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-7">
                <p className="self-start rounded-md bg-white/12 px-2.5 py-1 text-xs font-medium text-white/85">Práctica seleccionada</p>
                {!seleccionada ? (
                    <p className="text-sm text-white/75">Elige una práctica de la lista para ver sus datos.</p>
                ) : (
                    <>
                        <div className="flex items-center gap-3.5">
                            <Avatar tema="acento" iniciales={alumno ? `${alumno.firstName[0]}${alumno.lastName[0]}`.toUpperCase() : '—'} />
                            <div className="flex min-w-0 flex-col gap-0.5">
                                <p className="truncate font-titulo text-2xl leading-[1.1] font-bold tracking-[-0.24px] text-white">{ayudas.nombreAlumno(alumno)}</p>
                                <p className="truncate text-sm text-white/75">
                                    {ayudas.programaDePractica(seleccionada)?.name ?? 'Ciclo desconocido'} en {empresa?.name ?? '—'}
                                </p>
                            </div>
                        </div>
                        <div>
                            <Dato etiqueta="CIF de la empresa" valor={empresa?.taxId ?? '—'} />
                            <Dato etiqueta="Sector · Localidad" valor={`${empresa?.sector ?? '—'} · ${empresa?.city ?? '—'}`} />
                            <Dato etiqueta="Inicio" valor={formatoFecha(seleccionada.startDate)} />
                            <Dato etiqueta="Fin" valor={formatoFecha(seleccionada.endDate)} />
                            <Dato
                                etiqueta="Contratado en la empresa de prácticas"
                                valor={seleccionada.wasHired ? `Sí · ${formatoFecha(seleccionada.hiringDate)}` : 'No'}
                            />
                        </div>
                        <div className="flex gap-3 pt-4">
                            {!seleccionada.wasHired && <Button variant="onDark" onClick={() => setModal('contratado')}>Marcar como contratado</Button>}
                            <Button variant="ghostOnDark" disabled={!empresa} onClick={() => setModal('empresa')}>Ver ficha de empresa</Button>
                        </div>
                    </>
                )}
            </aside>

            {modal === 'contratado' && seleccionada && <ModalContratado practica={seleccionada} onCerrar={() => setModal(null)} onGuardado={recargar} />}
            {modal === 'empresa' && empresa && <ModalEmpresa empresa={empresa} onCerrar={() => setModal(null)} onGuardado={recargar} />}
        </div>
    )
}

export default EmpresasResumenPage
