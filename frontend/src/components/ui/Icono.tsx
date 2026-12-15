import ajustes from '../../assets/icons/ajustes.svg'
import alumno from '../../assets/icons/alumno.svg'
import calendario from '../../assets/icons/calendario.svg'
import cerrar from '../../assets/icons/cerrar.svg'
import chevronAbajo from '../../assets/icons/chevron-abajo.svg'
import chevronDerecha from '../../assets/icons/chevron-derecha.svg'
import empresa from '../../assets/icons/empresa.svg'
import encuesta from '../../assets/icons/encuesta.svg'
import enviar from '../../assets/icons/enviar.svg'
import notificaciones from '../../assets/icons/notificaciones.svg'
import privacidad from '../../assets/icons/privacidad.svg'

// Variants of the Figma "Icono" component: one icon per meaning.
const iconos = {
    alumno,
    empresa,
    calendario,
    privacidad,
    'chevron-derecha': chevronDerecha,
    notificaciones,
    ajustes,
    cerrar,
    encuesta,
    enviar,
    'chevron-abajo': chevronAbajo,
}

interface IconoProps {
    nombre: keyof typeof iconos
    className?: string
}

function Icono({ nombre, className = 'size-6' }: IconoProps) {
    return <img src={iconos[nombre]} alt="" className={`shrink-0 ${className}`} />
}

export default Icono
