import { useState } from 'react'

import AccionesFila from '../../../components/ui/AccionesFila'
import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import ModalConfirmar from '../../../components/ui/ModalConfirmar'
import Tabla from '../../../components/ui/Tabla'
import TagEstado from '../../../components/ui/TagEstado'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import ModalPractica from '../components/ModalPractica'
import { internshipService } from '../services/internshipService'
import type { Internship } from '../types/internship'
import { useEmpresas } from '../hooks/useEmpresas'
import { formatearFecha } from '../../../config/preferencias'

function formatoFecha(fecha: string | null) {
    return formatearFecha(fecha)
}

// Tab "Prácticas": internships with create, edit and delete.
function PracticasPage() {
    const { datos, ayudas, recargar } = useEmpresas()
    const [editando, setEditando] = useState<Internship | null | undefined>(undefined)
    const [borrando, setBorrando] = useState<Internship | null>(null)

    if (!datos || !ayudas) return null

    return (
        <TarjetaLista titulo="Prácticas en empresa" icono="empresa" acciones={<Button onClick={() => setEditando(null)}>Nueva práctica</Button>}>
            {ayudas.practicas.length === 0 ? (
                <EstadoVacio titulo="Sin prácticas" texto="No hay prácticas con los filtros elegidos." />
            ) : (
                <Tabla<Internship>
                    filas={ayudas.practicas}
                    clave={(practica) => practica.id}
                    columnas={[
                        { titulo: 'Alumno', celda: (practica) => ayudas.nombreAlumno(ayudas.alumnoDePractica(practica)) },
                        { titulo: 'Ciclo', celda: (practica) => ayudas.programaDePractica(practica)?.name ?? '—' },
                        { titulo: 'Empresa', celda: (practica) => ayudas.empresaPorId.get(practica.companyId)?.name ?? '—' },
                        { titulo: 'Inicio', celda: (practica) => formatoFecha(practica.startDate) },
                        { titulo: 'Fin', celda: (practica) => formatoFecha(practica.endDate) },
                        { titulo: 'Contratado', celda: (practica) => <TagEstado estado={practica.wasHired ? 'ok' : 'pendiente'}>{practica.wasHired ? 'Sí' : 'No'}</TagEstado> },
                        { titulo: 'Acciones', celda: (practica) => <AccionesFila onEditar={() => setEditando(practica)} onEliminar={() => setBorrando(practica)} /> },
                    ]}
                />
            )}

            {editando !== undefined && (
                <ModalPractica
                    practica={editando ?? undefined}
                    empresas={datos.companies}
                    matriculas={datos.enrollments}
                    alumnoPorId={ayudas.alumnoPorId}
                    onCerrar={() => setEditando(undefined)}
                    onGuardado={recargar}
                />
            )}
            <ModalConfirmar
                abierto={borrando !== null}
                titulo="¿Eliminar práctica?"
                texto="Se eliminará la práctica y no se podrá recuperar."
                accion="Eliminar"
                onCerrar={() => setBorrando(null)}
                onConfirmar={async () => {
                    if (borrando) await internshipService.remove(borrando.id)
                    recargar()
                }}
            />
        </TarjetaLista>
    )
}

export default PracticasPage
