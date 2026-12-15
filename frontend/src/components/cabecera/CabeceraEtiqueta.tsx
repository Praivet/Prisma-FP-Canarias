interface CabeceraEtiquetaProps {
    icono: string
    texto: string
    valor: string
}

function CabeceraEtiqueta({ icono, texto, valor }: CabeceraEtiquetaProps) {
    return (
        <div className="flex items-center gap-1.5 rounded-lg bg-sombra/70 px-2.5 py-1.5 text-xs leading-4 whitespace-nowrap">
            <img src={icono} alt="" className="size-4" />
            <span className="font-medium text-white/80">{texto}</span>
            <span className="font-semibold text-white">{valor}</span>
        </div>
    )
}

export default CabeceraEtiqueta
