import accesoGroup from '../../assets/login/logo-group.svg'
import accesoGroup1 from '../../assets/login/logo-group-1.svg'
import accesoGroup2 from '../../assets/login/logo-group-2.svg'
import accesoLogotipo from '../../assets/login/logotipo.svg'
import cabeceraGroup from '../../assets/home/logo-group.svg'
import cabeceraGroup1 from '../../assets/home/logo-group-1.svg'
import cabeceraGroup2 from '../../assets/home/logo-group-2.svg'
import cabeceraLogotipo from '../../assets/home/logotipo.svg'

// The Figma logo is three triangles plus the "Prisma" wordmark, each placed at a fixed offset.
// "acceso" is the dark logo of the login; "cabecera" is the white one, a bit larger, of the header.
const variantes = {
    acceso: {
        size: 'h-[29.06px] w-[106.99px]',
        piezas: [
            { src: accesoGroup, className: 'left-[17.46px] top-[17.38px] h-[11.119px] w-[15.395px]' },
            { src: accesoGroup1, className: 'left-0 top-[13.8px] h-[14.706px] w-[15.723px]' },
            { src: accesoGroup2, className: 'left-[9.34px] top-0 h-[15.602px] w-[15.877px]' },
            { src: accesoLogotipo, className: 'left-[35.44px] top-[11.04px] h-[18.025px] w-[71.548px]' },
        ],
    },
    cabecera: {
        size: 'h-[34px] w-[125.15px]',
        piezas: [
            { src: cabeceraGroup, className: 'left-[20.42px] top-[20.34px] h-[13.007px] w-[18.01px]' },
            { src: cabeceraGroup1, className: 'left-0 top-[16.14px] h-[17.203px] w-[18.393px]' },
            { src: cabeceraGroup2, className: 'left-[10.93px] top-0 h-[18.251px] w-[18.573px]' },
            { src: cabeceraLogotipo, className: 'left-[41.45px] top-[12.91px] h-[21.086px] w-[83.698px]' },
        ],
    },
}

interface LogoProps {
    variante: keyof typeof variantes
}

function Logo({ variante }: LogoProps) {
    const { size, piezas } = variantes[variante]

    return (
        <div role="img" aria-label="Prisma" className={`relative shrink-0 ${size}`}>
            {piezas.map(({ src, className }) => (
                <img key={src} src={src} alt="" className={`absolute block max-w-none ${className}`} />
            ))}
        </div>
    )
}

export default Logo
