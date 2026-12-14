import { useState, type FormEvent, type ReactNode } from 'react'

import Button from './Button'
import Dialogo from './Dialogo'

interface FormularioProps {
    abierto: boolean
    titulo: string
    onCerrar: () => void
    // Saves the form; if the API rejects it, its message is shown and the modal stays open.
    onGuardar: () => Promise<void>
    children: ReactNode
    accion?: string
}

// Modal with a form: Cancel / Save buttons, "Guardando…" while waiting and the API error if it fails.
function Formulario({ abierto, titulo, onCerrar, onGuardar, children, accion = 'Guardar' }: FormularioProps) {
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function enviar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setEnviando(true)
        setError(null)
        try {
            await onGuardar()
            onCerrar()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se ha podido guardar')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <Dialogo abierto={abierto} onCerrar={onCerrar} titulo={titulo} ancho="w-[560px]">
            <form onSubmit={enviar} className="flex w-full flex-col gap-4">
                {children}
                {error && <p role="alert" className="text-sm text-error">{error}</p>}
                <div className="flex gap-3 pt-2">
                    <Button type="button" variant="secondary" className="flex-1" onClick={onCerrar}>Cancelar</Button>
                    <Button type="submit" className="flex-1" disabled={enviando}>{enviando ? 'Guardando…' : accion}</Button>
                </div>
            </form>
        </Dialogo>
    )
}

export default Formulario
