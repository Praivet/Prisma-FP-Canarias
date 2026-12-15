interface AvatarProps {
    iniciales: string
    // "acento" is the Figma variant for dark backgrounds (56 px, lime); "perfil" the 64 px one of the profile cards.
    tema?: 'claro' | 'acento' | 'perfil'
    className?: string
}

const temas = {
    claro: 'size-10 bg-verde-claro text-xs leading-4 font-medium text-verde',
    perfil: 'size-16 bg-verde-claro text-base leading-6 font-semibold text-verde',
    acento: 'size-14 bg-verde-lima text-base leading-6 font-semibold text-verde-oscuro',
}

function Avatar({ iniciales, tema = 'claro', className = '' }: AvatarProps) {
    return (
        <div className={`flex shrink-0 items-center justify-center rounded-full ${temas[tema]} ${className}`.trim()}>
            <span>{iniciales}</span>
        </div>
    )
}

export default Avatar
