interface BarraProgresoProps {
    valor: number // 0–100
    // verde/dorado on light cards, lima on dark ones (Figma "Barra").
    tono?: 'verde' | 'dorado' | 'lima'
    className?: string
}

const tonos = {
    verde: { fondo: 'bg-verde-claro', valor: 'bg-verde' },
    dorado: { fondo: 'bg-verde-claro', valor: 'bg-dorado' },
    lima: { fondo: 'bg-white/20', valor: 'bg-verde-lima' },
}

function BarraProgreso({ valor, tono = 'verde', className = 'w-full' }: BarraProgresoProps) {
    return (
        <div className={`h-2 shrink-0 overflow-hidden rounded ${tonos[tono].fondo} ${className}`} role="presentation">
            <div className={`h-2 rounded ${tonos[tono].valor}`} style={{ width: `${Math.min(Math.max(valor, 0), 100)}%` }} />
        </div>
    )
}

export default BarraProgreso
