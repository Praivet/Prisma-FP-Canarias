import { useState } from 'react'
import { useParams } from 'react-router-dom'

import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import Icono from '../../../components/ui/Icono'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import { formatearFecha } from '../../../config/preferencias'
import FormExperiencia, { type Experiencia } from '../components/FormExperiencia'
import { useAlumnado } from '../hooks/useAlumnado'

const filtros = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'practica', texto: 'Prácticas' },
    { valor: 'empleo', texto: 'Empleo' },
    { valor: 'proyecto', texto: 'Proyectos' },
] as const

// Figma "C3 · Alumnado · Experiencias".
function ExperienciasAlumnoPage() {
    const { id } = useParams()
    const { datos, resumen, recargar, hoy } = useAlumnado()
    const [filtro, setFiltro] = useState<(typeof filtros)[number]['valor']>('todas')
    const [editando, setEditando] = useState<Experiencia | null>(null)
    // Changing it mounts the form again, empty or with the experience to edit.
    const [formulario, setFormulario] = useState(0)
    const ficha = resumen?.fichaPorId.get(Number(id))
    if (!datos || !resumen) return null
    if (!ficha) return <EstadoVacio titulo="Alumno no encontrado" texto="Vuelve al listado y elige otro alumno." />

    const experiencias: Experiencia[] = [
        ...ficha.practicas.map((registro) => ({ tipo: 'practica' as const, registro })),
        ...ficha.empleos.map((registro) => ({ tipo: 'empleo' as const, registro })),
    ].sort((a, b) => b.registro.startDate.localeCompare(a.registro.startDate))
    const visibles = experiencias.filter((item) => filtro === 'todas' || item.tipo === filtro)

    function editar(experiencia: Experiencia | null) {
        setEditando(experiencia)
        setFormulario((valor) => valor + 1)
    }

    let lista
    if (filtro === 'proyecto') lista = <EstadoVacio titulo="Sin proyectos" texto="El backend todavía no tiene tabla de proyectos." />
    else if (visibles.length === 0) lista = <EstadoVacio titulo="Sin experiencias" texto="Registra la primera con el formulario de la derecha." />
    else
        lista = (
            <ul className="flex flex-col gap-3">
                {visibles.map((item) => {
                    const actual = !item.registro.endDate || item.registro.endDate >= hoy
                    const activa = editando?.tipo === item.tipo && editando.registro.id === item.registro.id
                    const empresa = resumen.empresaPorId.get(item.registro.companyId)?.name ?? '—'
                    return (
                        <li
                            key={`${item.tipo}-${item.registro.id}`}
                            className={`flex items-center gap-4 rounded-[14px] border px-5 py-[18px] ${activa ? 'border-verde-seleccion bg-verde-claro' : 'border-transparent bg-fondo'}`}
                        >
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white">
                                <Icono nombre={item.tipo === 'practica' ? 'empresa' : 'encuesta'} className="size-5" />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <p className="flex items-center gap-2.5">
                                    <span className={`font-semibold ${activa ? 'text-verde' : 'text-verde-oscuro'}`}>
                                        {item.tipo === 'practica' ? 'Prácticas FCT' : `Empleo · ${item.registro.position}`}
                                    </span>
                                    <TagEstado estado={actual ? 'ok' : 'neutro'}>{actual ? 'En curso' : 'Finalizada'}</TagEstado>
                                </p>
                                <p className="text-sm text-neutro-700">
                                    <span className="font-medium text-verde-oscuro">{empresa}</span> · {formatearFecha(item.registro.startDate)} – {formatearFecha(item.registro.endDate, 'actualidad')}
                                </p>
                                {item.tipo === 'practica' && item.registro.wasHired && (
                                    <p className="text-sm text-neutro-500">Contratado/a por la empresa el {formatearFecha(item.registro.hiringDate)}</p>
                                )}
                                {item.tipo === 'empleo' && item.registro.sector && <p className="text-sm text-neutro-500">Sector: {item.registro.sector}</p>}
                            </div>
                            <Button variant="secondary" onClick={() => editar(item)}>Editar</Button>
                        </li>
                    )
                })}
            </ul>
        )

    return (
        <div className="flex flex-1 items-stretch flex-col gap-6 lg:flex-row">
            <TarjetaLista
                titulo="Experiencias del alumno"
                icono="empresa"
                acciones={
                    <div role="group" aria-label="Filtrar experiencias" className="flex flex-wrap gap-2.5">
                        {filtros.map((item) => (
                            <button
                                key={item.valor}
                                type="button"
                                aria-pressed={filtro === item.valor}
                                onClick={() => setFiltro(item.valor)}
                                className="rounded-[20px] border border-verde-borde px-3.5 py-2 text-sm font-medium text-verde-oscuro aria-pressed:border-verde-oscuro aria-pressed:bg-verde-oscuro aria-pressed:text-white"
                            >
                                {item.texto}
                            </button>
                        ))}
                    </div>
                }
            >
                <div className="flex flex-col gap-3 pt-2">
                    {lista}
                    <p className="flex items-center gap-2 text-[13px] text-neutro-500">
                        <Icono nombre="privacidad" className="size-3.5" />
                        Las prácticas y contrataciones se vinculan con la ficha de la empresa en Empresas y prácticas.
                    </p>
                </div>
            </TarjetaLista>
            <FormExperiencia
                key={formulario}
                ficha={ficha}
                empresas={datos.companies}
                nombreCurso={(cursoId) => resumen.cursoPorId.get(cursoId)?.name ?? '—'}
                editando={editando}
                onTerminar={() => editar(null)}
                onGuardado={recargar}
            />
        </div>
    )
}

export default ExperienciasAlumnoPage
