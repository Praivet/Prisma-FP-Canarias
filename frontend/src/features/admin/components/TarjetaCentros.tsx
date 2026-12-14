import { useState } from 'react'

import { CampoFormulario } from '../../../components/ui/CampoFormulario'
import Formulario from '../../../components/ui/Formulario'
import { educationalCenterService } from '../../academic/services/educationalCenterService'
import type { EducationalCenter } from '../../academic/types/educationalCenter'
import { useAdmin } from '../hooks/useAdmin'

function ModalCentro({ centro, onCerrar }: { centro: EducationalCenter; onCerrar: () => void }) {
    const { recargar } = useAdmin()
    const [valores, setValores] = useState({ name: centro.name, code: centro.code, address: centro.address ?? '', logoUrl: centro.logoUrl ?? '', isActive: centro.isActive })
    const cambiar = (campo: 'name' | 'code' | 'address' | 'logoUrl') => (event: { target: { value: string } }) => setValores({ ...valores, [campo]: event.target.value })

    async function guardar() {
        await educationalCenterService.update(centro.id, valores)
        recargar()
        onCerrar()
    }

    return (
        <Formulario abierto titulo="Configurar centro" onCerrar={onCerrar} onGuardar={guardar}>
            <CampoFormulario id="centro-nombre" etiqueta="Nombre" required value={valores.name} onChange={cambiar('name')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CampoFormulario id="centro-codigo" etiqueta="Código" required value={valores.code} onChange={cambiar('code')} />
                <CampoFormulario id="centro-logo" etiqueta="URL del logo" type="url" value={valores.logoUrl} onChange={cambiar('logoUrl')} />
            </div>
            <CampoFormulario id="centro-direccion" etiqueta="Dirección" value={valores.address} onChange={cambiar('address')} />
            <label className="flex items-center gap-2.5 text-sm text-verde-oscuro">
                <input type="checkbox" className="size-[18px] accent-verde" checked={valores.isActive} onChange={(event) => setValores({ ...valores, isActive: event.target.checked })} />
                Centro activo
            </label>
        </Formulario>
    )
}

// Figma "Gestión de centros".
function TarjetaCentros({ ancho = 'w-full lg:w-[402px]' }: { ancho?: string }) {
    const { datos } = useAdmin()
    const [abierto, setAbierto] = useState<EducationalCenter | null>(null)
    if (!datos) return null
    return (
        <section className={`flex shrink-0 flex-col gap-3 rounded-[20px] bg-white p-5 ${ancho}`}>
            <div className="flex flex-col gap-[3px]">
                <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Gestión de centros</h2>
                <p className="text-xs font-medium text-neutro-700">{datos.centers.length} centros registrados</p>
            </div>
            <ul className="flex flex-col gap-3">
                {datos.centers.map((centro) => (
                    <li key={centro.id} className="flex flex-col gap-[3px]">
                        <div className="flex items-center gap-2">
                            <p className="flex-1 font-semibold text-verde-oscuro">{centro.name}</p>
                            <button type="button" className="text-xs font-medium text-verde hover:underline" onClick={() => setAbierto(centro)}>Configurar ↗</button>
                        </div>
                        <p className="text-xs font-medium text-neutro-700">{centro.code} · {centro.isActive ? 'Centro activo' : 'Centro inactivo'}{centro.address ? ` · ${centro.address}` : ''}</p>
                    </li>
                ))}
            </ul>
            {abierto && <ModalCentro centro={abierto} onCerrar={() => setAbierto(null)} />}
        </section>
    )
}

export default TarjetaCentros
