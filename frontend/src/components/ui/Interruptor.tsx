import { Switch } from '@headlessui/react'

interface InterruptorProps {
    activo: boolean
    onCambiar: (activo: boolean) => void
    disabled?: boolean
}

// Figma "Interruptor" (Sí / No). Inside a FilaAjuste it takes the row's label.
function Interruptor({ activo, onCambiar, disabled }: InterruptorProps) {
    return (
        <Switch
            checked={activo}
            onChange={onCambiar}
            disabled={disabled}
            className="group inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-neutro-300 p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde data-checked:bg-verde data-disabled:cursor-not-allowed data-disabled:opacity-60"
        >
            <span className="size-5 rounded-full bg-white shadow-sm transition-transform group-data-checked:translate-x-5" />
        </Switch>
    )
}

export default Interruptor
