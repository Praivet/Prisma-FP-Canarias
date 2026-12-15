import { useState } from 'react'

import AccionesFila from '../../../components/ui/AccionesFila'
import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import ModalConfirmar from '../../../components/ui/ModalConfirmar'
import Tabla from '../../../components/ui/Tabla'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import ModalContratacion from '../../employment/components/ModalContratacion'
import { employmentRecordService } from '../../employment/services/employmentRecordService'
import type { EmploymentRecord } from '../../employment/types/employmentRecord'
import { useEmpresas } from '../hooks/useEmpresas'
import { formatearFecha } from '../../../config/preferencias'

function formatoFecha(fecha: string | null) {
    return formatearFecha(fecha, 'Actualidad')
}

// Tab "Contrataciones": jobs of students and graduates (employment records) with create, edit and delete.
function ContratacionesPage() {
    const { datos, ayudas, recargar } = useEmpresas()
    const [editando, setEditando] = useState<EmploymentRecord | null | undefined>(undefined)
    const [borrando, setBorrando] = useState<EmploymentRecord | null>(null)

    if (!datos || !ayudas) return null

    return (
        <TarjetaLista titulo="Contrataciones" icono="alumno" acciones={<Button onClick={() => setEditando(null)}>Nueva contratación</Button>}>
            {ayudas.contrataciones.length === 0 ? (
                <EstadoVacio titulo="Sin contrataciones" texto="No hay contrataciones que coincidan con la búsqueda." />
            ) : (
                <Tabla<EmploymentRecord>
                    filas={ayudas.contrataciones}
                    clave={(registro) => registro.id}
                    columnas={[
                        { titulo: 'Alumno', celda: (registro) => ayudas.nombreAlumno(ayudas.alumnoPorId.get(registro.studentId)) },
                        { titulo: 'Empresa', celda: (registro) => ayudas.empresaPorId.get(registro.companyId)?.name ?? '—' },
                        { titulo: 'Puesto', celda: (registro) => registro.position },
                        { titulo: 'Periodo', celda: (registro) => `${formatoFecha(registro.startDate)} – ${formatoFecha(registro.endDate)}` },
                        { titulo: 'Relacionado', celda: (registro) => <TagEstado estado={registro.isRelatedToStudies ? 'ok' : 'neutro'}>{registro.isRelatedToStudies ? 'Sí' : 'No'}</TagEstado> },
                        { titulo: 'Acciones', celda: (registro) => <AccionesFila onEditar={() => setEditando(registro)} onEliminar={() => setBorrando(registro)} /> },
                    ]}
                />
            )}

            {editando !== undefined && (
                <ModalContratacion
                    registro={editando ?? undefined}
                    alumnos={datos.students}
                    empresas={datos.companies}
                    onCerrar={() => setEditando(undefined)}
                    onGuardado={recargar}
                />
            )}
            <ModalConfirmar
                abierto={borrando !== null}
                titulo="¿Eliminar contratación?"
                texto="Se eliminará el registro de empleo y no se podrá recuperar."
                accion="Eliminar"
                onCerrar={() => setBorrando(null)}
                onConfirmar={async () => {
                    if (borrando) await employmentRecordService.remove(borrando.id)
                    recargar()
                }}
            />
        </TarjetaLista>
    )
}

export default ContratacionesPage
