interface TarjetaKpiProps {
    icono: string
    titulo: string
    valor: string
    comparacion?: string
    // Proportion from 0 to 1. When it is given, a bar is shown instead of the comparison text.
    progreso?: number
}

function TarjetaKpi({ icono, titulo, valor, comparacion, progreso }: TarjetaKpiProps) {
    return (
        <article className="flex min-w-0 flex-1 flex-col gap-3 rounded-[20px] bg-white p-6">
            <div className="flex items-center gap-2">
                <img src={icono} alt="" className="size-[18px]" />
                <p className="text-sm leading-5 text-neutro-700">{titulo}</p>
            </div>
            <p className="font-titulo text-[32px] leading-[1.1] font-bold tracking-[-0.32px] whitespace-nowrap text-verde-oscuro">
                {valor}
            </p>
            {progreso !== undefined ? (
                <div className="h-2 w-full overflow-hidden rounded bg-verde-claro">
                    <div
                        className="h-2 rounded bg-linear-to-r from-verde to-[#a7cc9e]"
                        style={{ width: `${Math.min(Math.max(progreso, 0), 1) * 100}%` }}
                    />
                </div>
            ) : (
                <p className="text-xs leading-4 font-medium text-neutro-500">{comparacion}</p>
            )}
        </article>
    )
}

export default TarjetaKpi
