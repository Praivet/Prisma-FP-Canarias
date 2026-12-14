interface EstadoVacioProps {
    titulo: string
    texto: string
    // Error look (red title) instead of the neutral empty state.
    error?: boolean
}

// Shown when a list has nothing to show or the data could not be loaded.
function EstadoVacio({ titulo, texto, error = false }: EstadoVacioProps) {
    return (
        <div role={error ? 'alert' : undefined} className="flex flex-1 flex-col items-center justify-center gap-1 py-10 text-center">
            <p className={`font-titulo text-base font-semibold ${error ? 'text-error' : 'text-verde-oscuro'}`}>{titulo}</p>
            <p className="max-w-md text-sm text-neutro-500">{texto}</p>
        </div>
    )
}

export default EstadoVacio
