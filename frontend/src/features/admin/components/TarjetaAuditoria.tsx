import { useState } from 'react'

import Desplegable from '../../../components/ui/Desplegable'
import { useAdmin } from '../hooks/useAdmin'

const DIA = 24 * 60 * 60 * 1000
const periodos = [
    { value: '7', label: 'Últimos 7 días' },
    { value: '30', label: 'Últimos 30 días' },
    { value: '', label: 'Todo el registro' },
]
const acciones: Record<string, string> = { CREATE: 'Alta', UPDATE: 'Cambio', DELETE: 'Baja' }

// Short readable detail of what changed (only the field names, never their values: they can be personal data).
function detalle(antes: Record<string, unknown> | null, despues: Record<string, unknown> | null) {
    const campos = Object.keys(despues ?? antes ?? {})
    return campos.length ? campos.join(', ') : '—'
}

// Figma "Auditoría" (HU-14): important actions, filtered by period and type of record.
function TarjetaAuditoria({ limite }: { limite?: number }) {
    const { datos, resumen, ahora } = useAdmin()
    const [periodo, setPeriodo] = useState('7')
    const [tipo, setTipo] = useState('')
    if (!datos || !resumen) return null
    const tipos = [...new Set(datos.auditLogs.map((registro) => registro.entityType))].sort()
    const visibles = datos.auditLogs
        .filter((registro) => (!periodo || ahora - Date.parse(registro.createdAt) <= Number(periodo) * DIA) && (!tipo || registro.entityType === tipo))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const mostrados = limite ? visibles.slice(0, limite) : visibles

    return (
        <section className="flex flex-col gap-1 rounded-[20px] bg-white px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-4">
                <h2 className="flex-1 font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">Auditoría</h2>
                <p className="w-[142px] text-xs font-medium text-neutro-700">EXCLUSIVO ADM</p>
                <p className="flex-1 text-xs font-medium text-neutro-700">Acciones importantes, cambios de información, permisos y privacidad.</p>
                <Desplegable aria-label="Periodo" value={periodo} onChange={(event) => setPeriodo(event.target.value)} opciones={periodos} />
                <Desplegable aria-label="Tipo de registro" value={tipo} onChange={(event) => setTipo(event.target.value)} opciones={[{ value: '', label: 'Todos los tipos' }, ...tipos.map((valor) => ({ value: valor, label: valor }))]} />
            </div>
            <p className="text-xs font-medium text-neutro-700">Fecha · usuario · acción · registro afectado · campos cambiados</p>
            {mostrados.length === 0 ? (
                <p className="py-2 text-sm text-neutro-500">No hay registros en este periodo.</p>
            ) : (
                <ul>
                    {mostrados.map((registro) => {
                        const autor = resumen.usuarioPorId.get(registro.userId)
                        return (
                            <li key={registro.id} className="flex min-h-6 flex-col items-start gap-1 text-sm lg:flex-row lg:gap-7">
                                <p className="w-[180px] shrink-0 text-neutro-700">
                                    {new Date(registro.createdAt).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ' ·')}
                                </p>
                                <p className="w-[160px] shrink-0 truncate text-verde-oscuro">{autor ? `${autor.firstName} ${autor.lastName}` : `Usuario ${registro.userId}`}</p>
                                <p className="w-[180px] shrink-0 text-verde">{acciones[registro.action] ?? registro.action} · {registro.entityType} {registro.entityId}</p>
                                <p className="min-w-0 flex-1 truncate text-neutro-700">{detalle(registro.previousValues, registro.newValues)}</p>
                            </li>
                        )
                    })}
                </ul>
            )}
            {limite && visibles.length > limite && <p className="text-xs font-medium text-neutro-700">Y {visibles.length - limite} más en la pestaña Auditoría.</p>}
        </section>
    )
}

export default TarjetaAuditoria
