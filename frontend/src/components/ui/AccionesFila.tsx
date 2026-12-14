interface AccionesFilaProps {
    onEditar: () => void
    onEliminar: () => void
}

// "Editar" and "Eliminar" links at the end of a table row.
function AccionesFila({ onEditar, onEliminar }: AccionesFilaProps) {
    return (
        <div className="flex gap-3 font-semibold">
            <button type="button" className="text-verde hover:underline" onClick={onEditar}>Editar</button>
            <button type="button" className="text-peligro hover:underline" onClick={onEliminar}>Eliminar</button>
        </div>
    )
}

export default AccionesFila
