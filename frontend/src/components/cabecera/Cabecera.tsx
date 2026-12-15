import type { ReactNode } from 'react'

import fondo from '../../assets/home/cabecera-fondo.jpg'
import RefractedGlass, { type DibujarBase, type RefractedGlassParams } from '../ui/RefractedGlass'

// Same "Pattern refraction" effect as the login, with the header parameters from Figma.
const params: RefractedGlassParams = {
    iorDispersion: 0,
    frost: 0,
    centerHandle: { x: 50, y: 50, radius: 3.931969165802002, angle: 0 },
    amount: 100,
    patternType: 0,
    seamlessness: 0,
    pixelWrapMode: 1,
}

// Figma "new fx" layer (1920 x 892.129): white background and the photo at -165.15, -233.02,
// 2250.306 x 1267.683, object-cover and 22.624px of blur. Converted to the real canvas size.
const dibujarFoto: DibujarBase = (ctx, image, width, height) => {
    const sx = width / 1920
    const sy = height / 892.129
    const box = { x: -165.15 * sx, y: -233.02 * sy, w: 2250.306 * sx, h: 1267.683 * sy }

    // object-cover: scale the photo until it fills the box and crop what is left over, centred.
    const scale = Math.max(box.w / image.naturalWidth, box.h / image.naturalHeight)
    const cropW = box.w / scale
    const cropH = box.h / scale
    const cropX = (image.naturalWidth - cropW) / 2
    const cropY = (image.naturalHeight - cropH) / 2

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.filter = `blur(${22.624 * sx}px)`
    ctx.drawImage(image, cropX, cropY, cropW, cropH, box.x, box.y, box.w, box.h)
    ctx.filter = 'none'
}

interface CabeceraProps {
    children: ReactNode
}

// Figma "Cabecera": blurred photo through the glass effect, a dark gradient so the text can be read, and the content on top.
function Cabecera({ children }: CabeceraProps) {
    return (
        <header className="relative min-h-[400px] w-full lg:h-[400px] shrink-0 overflow-clip bg-linear-to-r from-[#121c12] to-[#22331f]">
            <div className="absolute inset-x-0 top-[-246px] h-[892px]" aria-hidden="true">
                <RefractedGlass src={fondo} params={params} dibujarBase={dibujarFoto} className="size-full" />
                <div className="absolute inset-x-0 top-[246px] h-[400px] bg-linear-to-r from-sombra/69 via-sombra/41 via-45% to-sombra/8" />
            </div>
            <div className="relative flex min-h-[400px] flex-col justify-between gap-5 overflow-clip px-4 py-5 lg:absolute lg:inset-0 lg:min-h-0 lg:px-12 lg:py-8">
                {children}
            </div>
        </header>
    )
}

export default Cabecera
