import { Radio, RadioGroup } from '@headlessui/react'
import { useState } from 'react'

import Button from '../../../components/ui/Button'
import { CampoFormulario, SelectorFormulario } from '../../../components/ui/CampoFormulario'
import CabeceraSeccion from '../../../components/ui/CabeceraSeccion'
import ModalConfirmar from '../../../components/ui/ModalConfirmar'
import type { Company } from '../../companies/types/company'
import type { Internship } from '../../companies/types/internship'
import { internshipService } from '../../companies/services/internshipService'
import { employmentRecordService } from '../../employment/services/employmentRecordService'
import type { EmploymentRecord } from '../../employment/types/employmentRecord'
import type { FichaAlumno } from '../hooks/useDatosAlumnado'

export type Experiencia = { tipo: 'practica'; registro: Internship } | { tipo: 'empleo'; registro: EmploymentRecord }

interface FormExperienciaProps {
    ficha: FichaAlumno
    empresas: Company[]
    nombreCurso: (academicYearId: number) => string
    // The experience being edited; without it the form registers a new one.
    editando: Experiencia | null
    onTerminar: () => void
    onGuardado: () => void
}

const tipos = [
    { valor: 'practica', texto: 'Prácticas' },
    { valor: 'empleo', texto: 'Empleo' },
    { valor: 'proyecto', texto: 'Proyecto' },
] as const

function valoresDe(editando: Experiencia | null, ficha: FichaAlumno) {
    const practica = editando?.tipo === 'practica' ? editando.registro : null
    const empleo = editando?.tipo === 'empleo' ? editando.registro : null
    return {
        tipo: (editando?.tipo ?? 'empleo') as 'practica' | 'empleo',
        companyId: String(editando?.registro.companyId ?? ''),
        enrollmentId: String(practica?.enrollmentId ?? ficha.matricula?.id ?? ''),
        position: empleo?.position ?? '',
        startDate: editando?.registro.startDate.slice(0, 10) ?? '',
        endDate: editando?.registro.endDate?.slice(0, 10) ?? '',
        // Job that comes from the internship: linked to it and the internship marked as hired.
        contratacion: Boolean(empleo?.internshipId),
    }
}

// Figma "Registrar experiencia" (C3): internships and jobs of the student, created or edited here.
function FormExperiencia({ ficha, empresas, nombreCurso, editando, onTerminar, onGuardado }: FormExperienciaProps) {
    const [valores, setValores] = useState(() => valoresDe(editando, ficha))
    const [error, setError] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)
    const [borrando, setBorrando] = useState(false)
    const cambiar = (campo: keyof typeof valores) => (event: { target: { value: string } }) => setValores({ ...valores, [campo]: event.target.value })

    const practicaEnEmpresa = ficha.practicas.find((practica) => String(practica.companyId) === valores.companyId)

    async function guardar(event: React.FormEvent) {
        event.preventDefault()
        setEnviando(true)
        setError(null)
        try {
            const companyId = Number(valores.companyId)
            if (valores.tipo === 'practica') {
                const payload = { enrollmentId: Number(valores.enrollmentId), companyId, startDate: valores.startDate, endDate: valores.endDate || null }
                if (editando?.tipo === 'practica') await internshipService.update(editando.registro.id, { ...payload, wasHired: editando.registro.wasHired, hiringDate: editando.registro.hiringDate })
                else await internshipService.create(payload)
            } else {
                const vinculada = valores.contratacion ? practicaEnEmpresa : undefined
                const payload = {
                    studentId: ficha.alumno.id,
                    companyId,
                    internshipId: vinculada?.id ?? null,
                    position: valores.position,
                    startDate: valores.startDate,
                    endDate: valores.endDate || null,
                }
                if (editando?.tipo === 'empleo') await employmentRecordService.update(editando.registro.id, payload)
                else await employmentRecordService.create(payload)
                if (vinculada && !vinculada.wasHired) {
                    await internshipService.update(vinculada.id, { ...vinculada, wasHired: true, hiringDate: valores.startDate })
                }
            }
            onGuardado()
            onTerminar()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se ha podido guardar la experiencia')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <section className="flex w-full shrink-0 lg:w-[500px] flex-col rounded-[20px] bg-white p-6">
            <div className="flex">
                <CabeceraSeccion icono="enviar" titulo={editando ? 'Editar experiencia' : 'Registrar experiencia'} />
            </div>
            <form onSubmit={guardar} className="flex flex-1 flex-col gap-3.5 pt-3.5">
                <RadioGroup
                    value={valores.tipo}
                    onChange={(tipo) => setValores({ ...valores, tipo })}
                    disabled={editando !== null}
                    aria-label="Tipo de experiencia"
                    className="flex gap-1 rounded-full bg-fondo p-1"
                >
                    {tipos.map((tipo) => (
                        <Radio
                            key={tipo.valor}
                            value={tipo.valor}
                            // The backend has no table for projects yet.
                            disabled={tipo.valor === 'proyecto'}
                            className="flex flex-1 cursor-pointer justify-center rounded-full py-2 text-sm font-medium text-neutro-500 focus-visible:outline-2 focus-visible:outline-verde data-checked:bg-white data-checked:font-semibold data-checked:text-verde-oscuro data-disabled:cursor-not-allowed data-disabled:opacity-50"
                        >
                            {tipo.texto}
                        </Radio>
                    ))}
                </RadioGroup>
                <SelectorFormulario
                    id="experiencia-empresa"
                    etiqueta="Empresa"
                    required
                    value={valores.companyId}
                    onChange={cambiar('companyId')}
                    opciones={[{ value: '', label: 'Selecciona una empresa' }, ...empresas.map((empresa) => ({ value: String(empresa.id), label: empresa.name }))]}
                />
                {valores.tipo === 'practica' ? (
                    ficha.matriculas.length === 0 ? (
                        <p className="text-sm text-dorado-texto">No se conoce ninguna matrícula de este alumno: sin ella no se pueden registrar prácticas.</p>
                    ) : (
                        <SelectorFormulario
                            id="experiencia-matricula"
                            etiqueta="Matrícula"
                            required
                            value={valores.enrollmentId}
                            onChange={cambiar('enrollmentId')}
                            opciones={ficha.matriculas.map((matricula) => ({ value: String(matricula.id), label: `Curso ${nombreCurso(matricula.academicYearId)}` }))}
                        />
                    )
                ) : (
                    <CampoFormulario id="experiencia-puesto" etiqueta="Puesto" required value={valores.position} onChange={cambiar('position')} />
                )}
                <div className="flex gap-3.5">
                    <CampoFormulario id="experiencia-inicio" etiqueta="Fecha de inicio" type="date" required value={valores.startDate} onChange={cambiar('startDate')} />
                    <CampoFormulario id="experiencia-fin" etiqueta="Fecha de fin" type="date" min={valores.startDate} value={valores.endDate} onChange={cambiar('endDate')} />
                </div>
                {valores.tipo === 'empleo' && (
                    <label className={`flex items-center gap-2.5 text-sm ${practicaEnEmpresa ? 'text-verde-oscuro' : 'text-neutro-500'}`}>
                        <input
                            type="checkbox"
                            className="size-[18px] accent-verde"
                            disabled={!practicaEnEmpresa}
                            checked={valores.contratacion && Boolean(practicaEnEmpresa)}
                            onChange={(event) => setValores({ ...valores, contratacion: event.target.checked })}
                        />
                        Contratación posterior en la empresa de prácticas
                    </label>
                )}
                {error && <p role="alert" className="text-sm text-error">{error}</p>}
                <div className="mt-auto flex gap-3">
                    <Button type="button" variant="secondary" onClick={onTerminar}>Cancelar</Button>
                    {editando && <Button type="button" variant="danger" onClick={() => setBorrando(true)}>Eliminar</Button>}
                    <Button type="submit" disabled={enviando || (valores.tipo === 'practica' && ficha.matriculas.length === 0)}>
                        {enviando ? 'Guardando…' : 'Guardar experiencia'}
                    </Button>
                </div>
            </form>
            <ModalConfirmar
                abierto={borrando}
                titulo="¿Eliminar experiencia?"
                texto="Se borrará este registro del alumno."
                accion="Eliminar"
                onCerrar={() => setBorrando(false)}
                onConfirmar={async () => {
                    if (editando?.tipo === 'practica') await internshipService.remove(editando.registro.id)
                    if (editando?.tipo === 'empleo') await employmentRecordService.remove(editando.registro.id)
                    onGuardado()
                    onTerminar()
                }}
            />
        </section>
    )
}

export default FormExperiencia
