import base from '../../../assets/login/refraccion-base.png'
import RefractedGlass, { type RefractedGlassParams } from '../../../components/ui/RefractedGlass'

// "Pattern refraction" parameters of the Figma login (node "fx"). The base image is the Figma
// export of the art without the effect: the blurred green and yellow shapes.
const params: RefractedGlassParams = {
    iorDispersion: 5,
    frost: 0,
    centerHandle: { x: 50, y: 50, radius: 2.6438405513763428, angle: 0 },
    amount: 100,
    patternType: 0,
    seamlessness: 0,
    pixelWrapMode: 3,
}

function ArteAcceso() {
    return <RefractedGlass src={base} params={params} className="size-full rounded" />
}

export default ArteAcceso
