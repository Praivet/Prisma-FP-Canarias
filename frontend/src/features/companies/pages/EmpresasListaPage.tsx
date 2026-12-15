import { useState } from 'react'

import AccionesFila from '../../../components/ui/AccionesFila'
import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import ModalConfirmar from '../../../components/ui/ModalConfirmar'
import Tabla from '../../../components/ui/Tabla'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import ModalEmpresa from '../components/ModalEmpresa'
import { companyService } from '../services/companyService'
import type { Company } from '../types/company'
import { useEmpresas } from '../hooks/useEmpresas'

// Tab "Empresas": list of companies with create, edit and delete.
function EmpresasListaPage() {
    const { ayudas, recargar } = useEmpresas()
    // undefined = closed, null = new company, Company = editing that one.
    const [editando, setEditando] = useState<Company | null | undefined>(undefined)
    const [borrando, setBorrando] = useState<Company | null>(null)

    if (!ayudas) return null

    return (
        <TarjetaLista titulo="Empresas colaboradoras" icono="empresa" acciones={<Button onClick={() => setEditando(null)}>Nueva empresa</Button>}>
            {ayudas.empresas.length === 0 ? (
                <EstadoVacio titulo="Sin empresas" texto="No hay empresas que coincidan con la búsqueda." />
            ) : (
                <Tabla<Company>
                    filas={ayudas.empresas}
                    clave={(empresa) => empresa.id}
                    columnas={[
                        { titulo: 'Empresa', celda: (empresa) => <span className="font-medium">{empresa.name}</span> },
                        { titulo: 'CIF', celda: (empresa) => empresa.taxId },
                        { titulo: 'Sector', celda: (empresa) => empresa.sector ?? '—' },
                        { titulo: 'Localidad', celda: (empresa) => empresa.city ?? '—' },
                        { titulo: 'Contacto', celda: (empresa) => empresa.contactEmail ?? empresa.contactPhone ?? '—' },
                        { titulo: 'Acciones', celda: (empresa) => <AccionesFila onEditar={() => setEditando(empresa)} onEliminar={() => setBorrando(empresa)} /> },
                    ]}
                />
            )}

            {editando !== undefined && <ModalEmpresa empresa={editando ?? undefined} onCerrar={() => setEditando(undefined)} onGuardado={recargar} />}
            <ModalConfirmar
                abierto={borrando !== null}
                titulo="¿Eliminar empresa?"
                texto={`Se eliminará ${borrando?.name ?? ''}. Si tiene prácticas o contrataciones, el servidor no dejará borrarla.`}
                accion="Eliminar"
                onCerrar={() => setBorrando(null)}
                onConfirmar={async () => {
                    if (borrando) await companyService.remove(borrando.id)
                    recargar()
                }}
            />
        </TarjetaLista>
    )
}

export default EmpresasListaPage
