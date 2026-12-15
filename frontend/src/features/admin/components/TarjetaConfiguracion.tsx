import { useState } from 'react'

import Button from '../../../components/ui/Button'
import { SelectorFormulario } from '../../../components/ui/CampoFormulario'
import { academicYearService } from '../../academic/services/academicYearService'
import { useAdmin } from '../hooks/useAdmin'

// Figma "Configuración global": the active academic year (the one every screen filters by default).
function TarjetaConfiguracion({ ancho = 'w-full lg:w-[420px]' }: { ancho?: string }) {
    const { datos, recargar } = useAdmin()
    const actual = datos?.academicYears.find((curso) => curso.isActive)
    const [elegido, setElegido] = useState(String(actual?.id ?? ''))
    const [estado, setEstado] = useState<'libre' | 'guardando' | 'hecho' | string>('libre')
    if (!datos) return null

    async function establecer() {
        setEstado('guardando')
        try {
            // Only one active year: the chosen one is activated and the rest deactivated.
            for (const curso of datos?.academicYears ?? []) {
                const activo = String(curso.id) === elegido
                if (curso.isActive !== activo) {
                    await academicYearService.update(curso.id, { name: curso.name, startDate: curso.startDate, endDate: curso.endDate, isActive: activo })
                }
            }
            setEstado('hecho')
            recargar()
        } catch (err) {
            setEstado(err instanceof Error ? err.message : 'No se ha podido guardar')
        }
    }

    return (
        <section className={`flex shrink-0 flex-col gap-3 rounded-[20px] bg-white p-5 ${ancho}`}>
            <div className="flex flex-col gap-[3px]">
                <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Configuración global</h2>
                <p className="text-xs font-medium text-neutro-700">EXCLUSIVO ADM · Curso activo de la plataforma.</p>
            </div>
            <SelectorFormulario
                id="config-curso"
                etiqueta="Año académico activo"
                value={elegido}
                onChange={(event) => {
                    setElegido(event.target.value)
                    setEstado('libre')
                }}
                opciones={datos.academicYears.map((curso) => ({ value: String(curso.id), label: `${curso.name}${curso.isActive ? ' (activo)' : ''}` }))}
            />
            <p className="text-xs font-medium text-neutro-700">Inicio, Alumnado y Empresas filtran por este curso al abrirse.</p>
            {estado === 'hecho' && <p role="status" className="text-xs font-medium text-verde">Curso activo guardado.</p>}
            {!['libre', 'guardando', 'hecho'].includes(estado) && <p role="alert" className="text-xs text-error">{estado}</p>}
            <Button variant="secondary" className="mt-auto h-8 w-full" disabled={!elegido || elegido === String(actual?.id) || estado === 'guardando'} onClick={establecer}>
                {estado === 'guardando' ? 'Guardando…' : 'Establecer curso activo'}
            </Button>
        </section>
    )
}

export default TarjetaConfiguracion
