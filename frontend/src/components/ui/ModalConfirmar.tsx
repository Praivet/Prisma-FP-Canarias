import { useState } from 'react'

import Button from './Button'
import Dialogo from './Dialogo'

interface ModalConfirmarProps {
    abierto: boolean
    titulo: string
    texto: string
    accion: string
    onCerrar: () => void
    // The action to confirm; if it fails, its message is shown in the modal.
    onConfirmar: () => Promise<void>
}

// Confirmation before an action that cannot be undone (delete, revoke).
function ModalConfirmar({ abierto, titulo, texto, accion, onCerrar, onConfirmar }: ModalConfirmarProps) {
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function confirmar() {
        setEnviando(true)
        setError(null)
        try {
            await onConfirmar()
            onCerrar()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se ha podido completar la acción')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <Dialogo abierto={abierto} onCerrar={onCerrar} titulo={titulo}>
            <p className="text-center text-[15px] text-neutro-700">{texto}</p>
            {error && <p role="alert" className="text-sm text-error">{error}</p>}
            <div className="flex w-full gap-3">
                <Button variant="secondary" className="flex-1" onClick={onCerrar}>Cancelar</Button>
                <Button variant="danger" className="flex-1" disabled={enviando} onClick={confirmar}>{accion}</Button>
            </div>
        </Dialogo>
    )
}

export default ModalConfirmar
