import { useState } from 'react'

import { CampoFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import { companyService } from '../services/companyService'
import type { Company } from '../types/company'

interface ModalEmpresaProps {
    // Without empresa the modal creates a new one.
    empresa?: Company
    onCerrar: () => void
    onGuardado: () => void
}

// Create or edit a company. Mounted only while open, so each opening starts with fresh values.
function ModalEmpresa({ empresa, onCerrar, onGuardado }: ModalEmpresaProps) {
    const [valores, setValores] = useState({
        taxId: empresa?.taxId ?? '',
        name: empresa?.name ?? '',
        sector: empresa?.sector ?? '',
        city: empresa?.city ?? '',
        contactEmail: empresa?.contactEmail ?? '',
        contactPhone: empresa?.contactPhone ?? '',
    })
    const cambiar = (campo: keyof typeof valores) => (event: { target: { value: string } }) =>
        setValores({ ...valores, [campo]: event.target.value })

    async function guardar() {
        // Empty optional fields are sent as null, not as "".
        const payload = {
            ...valores,
            sector: valores.sector || null,
            city: valores.city || null,
            contactEmail: valores.contactEmail || null,
            contactPhone: valores.contactPhone || null,
        }
        if (empresa) await companyService.update(empresa.id, payload)
        else await companyService.create(payload)
        onGuardado()
    }

    return (
        <Formulario abierto titulo={empresa ? 'Editar empresa' : 'Nueva empresa'} onCerrar={onCerrar} onGuardar={guardar}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CampoFormulario id="empresa-nombre" etiqueta="Nombre" required value={valores.name} onChange={cambiar('name')} />
                <CampoFormulario id="empresa-cif" etiqueta="CIF" required value={valores.taxId} onChange={cambiar('taxId')} />
                <CampoFormulario id="empresa-sector" etiqueta="Sector" value={valores.sector} onChange={cambiar('sector')} />
                <CampoFormulario id="empresa-localidad" etiqueta="Localidad" value={valores.city} onChange={cambiar('city')} />
                <CampoFormulario id="empresa-email" etiqueta="Email de contacto" type="email" value={valores.contactEmail} onChange={cambiar('contactEmail')} />
                <CampoFormulario id="empresa-telefono" etiqueta="Teléfono de contacto" type="tel" value={valores.contactPhone} onChange={cambiar('contactPhone')} />
            </div>
        </Formulario>
    )
}

export default ModalEmpresa
