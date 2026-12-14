import { useEffect, useRef } from 'react'

// Parameters of the Figma "Pattern refraction" (refracted glass) effect, with the same names and ranges as in Figma.
export interface RefractedGlassParams {
    iorDispersion: number
    frost: number
    centerHandle: { x: number; y: number; radius: number; angle: number }
    amount: number
    patternType: number
    seamlessness: number
    pixelWrapMode: number
}

// Paints the image that goes through the glass. By default it is stretched to the whole canvas;
// a screen can pass its own function to place it like in Figma (offset, blur...).
export type DibujarBase = (ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) => void

const estirar: DibujarBase = (ctx, image, width, height) => ctx.drawImage(image, 0, 0, width, height)

interface RefractedGlassProps {
    src: string
    params: RefractedGlassParams
    dibujarBase?: DibujarBase
    className?: string
}

const vertexShader = `#version 300 es
in vec2 pos;
in vec2 uv;
out vec2 vUv;
void main() {
    gl_Position = vec4(pos, 0.0, 1.0);
    vUv = uv;
}`

// GLSL translation of the Figma WGSL shader (patternHeight, patternNormals, sampleWithWrap, fs_main),
// same formulas: every stripe works as a cylindrical lens that bends the image behind it.
const fragmentShader = `#version 300 es
precision highp float;

const float PI = 3.14159265358979323846;

uniform vec2 centerPos;
uniform float angle;
uniform float size;
uniform float amount;
uniform float seamlessness;
uniform float frost;
uniform float iorDispersion;
uniform int patternType;
uniform int pixelWrapMode;
uniform float renderScale;
uniform sampler2D inputTexture;

in vec2 vUv;
out vec4 outColor;

float wave(float t, float freq, float amp) {
    return sin(t * freq * 2.0 * PI) * amp;
}

float zigzag(float t, float freq, float amp) {
    float p = t * freq;
    return (abs(fract(p) * 2.0 - 1.0) * 2.0 - 1.0) * amp;
}

float hash3(vec3 p) {
    vec3 pp = fract(p * 0.3183099 + vec3(0.1));
    pp *= 17.0;
    return fract(pp.x * pp.y * pp.z * (pp.x + pp.y + pp.z));
}

float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(
            mix(hash3(i + vec3(0.0, 0.0, 0.0)), hash3(i + vec3(1.0, 0.0, 0.0)), u.x),
            mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), u.x),
            u.y
        ),
        mix(
            mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), u.x),
            mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), u.x),
            u.y
        ),
        u.z
    );
}

float patternHeight(vec2 p, mat2 patternRotation, float invSize) {
    vec2 pos = p - centerPos;
    pos = patternRotation * pos;
    pos *= invSize;

    float waveFreqScaled = 0.15;
    float waveP = pos.y;

    if (patternType == 2) {
        pos.x += wave(waveP, waveFreqScaled, 0.6);
    } else if (patternType == 1) {
        pos.x += zigzag(waveP, waveFreqScaled, 0.6);
    }

    vec2 gridPos = fract(pos) * 2.0 - 1.0;
    float height = 1.0;

    if (patternType == 0 || patternType == 1 || patternType == 2) {
        height = pow(sin((gridPos.x * 0.5 + 0.5) * PI), 0.7);
    } else if (patternType == 3) {
        height = 1.0 - dot(gridPos, gridPos);
    } else if (patternType == 4) {
        vec2 absUV = abs(gridPos);
        height = 1.0 - max(absUV.x, absUV.y) * dot(gridPos, gridPos) * 0.8;
    } else if (patternType == 5) {
        vec2 d = abs(gridPos * 1.125) - vec2(0.5);
        height = 1.0 - clamp(length(max(d, vec2(0.0))) + max(d.x, d.y), 0.0, 1.0);
    }

    height = clamp(height, 0.0, 1.0);
    height *= pow(height, seamlessness);

    if (frost > 0.0001) {
        height += (vnoise(vec3(p * 0.5, 1.0)) - 0.5) * frost;
    }
    return height;
}

vec3 patternNormals(vec2 p, mat2 patternRotation, float invSize) {
    float height = patternHeight(p, patternRotation, invSize);
    vec2 offset = vec2(0.125, 0.0);
    float h1 = patternHeight(p + offset.xy, patternRotation, invSize);
    float v1 = patternHeight(p + offset.yx, patternRotation, invSize);
    return normalize(vec3(height - vec2(h1, v1), 0.0125));
}

// wrapMode: 0 = zero, 1 = clamp, 2 = repeat, 3 = mirror (done by hand, the texture itself is clamped).
vec4 sampleWithWrap(vec2 pixelPos, vec2 dims) {
    vec2 sampleUv = pixelPos / dims;
    if (pixelWrapMode == 0) {
        if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
            return vec4(0.0);
        }
        return textureLod(inputTexture, clamp(sampleUv, 0.0, 1.0), 0.0);
    } else if (pixelWrapMode == 1) {
        return textureLod(inputTexture, clamp(sampleUv, 0.0, 1.0), 0.0);
    } else if (pixelWrapMode == 2) {
        return textureLod(inputTexture, fract(sampleUv), 0.0);
    }
    vec2 m = fract(sampleUv * 0.5) * 2.0;
    vec2 mirrored = vec2(m.x > 1.0 ? 2.0 - m.x : m.x, m.y > 1.0 ? 2.0 - m.y : m.y);
    return textureLod(inputTexture, clamp(mirrored, 0.0, 1.0), 0.0);
}

void main() {
    vec2 dims = vec2(textureSize(inputTexture, 0)) / renderScale;
    vec2 localPos = vUv * dims;

    const int msaaSamples = 6;
    float msaaScale = 1.0 / renderScale;
    vec3 ray = vec3(0.0, 0.0, -1.0);
    float angleCos = cos(angle);
    float angleSin = sin(angle);
    mat2 patternRotation = mat2(angleCos, angleSin, -angleSin, angleCos);
    float invSize = 1.0 / size;

    float iorR = 1.333 + iorDispersion;
    float iorG = 1.333;
    float iorB = 1.333 - iorDispersion;

    vec4 accum = vec4(0.0);
    for (int i = 0; i < msaaSamples; i++) {
        for (int j = 0; j < msaaSamples; j++) {
            vec2 offset = vec2(float(i), float(j)) / float(msaaSamples) - (float(msaaSamples) - 1.0) / float(msaaSamples) * 0.5;
            vec2 samplePos = localPos + offset * msaaScale;
            vec3 nor = patternNormals(samplePos, patternRotation, invSize);

            vec3 rDirR = refract(ray, nor, iorR);
            vec3 rDirG = refract(ray, nor, iorG);
            vec3 rDirB = refract(ray, nor, iorB);

            accum.r += sampleWithWrap(localPos + rDirR.xy * amount, dims).r;
            vec4 colG = sampleWithWrap(localPos + rDirG.xy * amount, dims);
            accum.g += colG.g;
            accum.b += sampleWithWrap(localPos + rDirB.xy * amount, dims).b;
            accum.a += colG.a;
        }
    }
    outColor = accum / float(msaaSamples * msaaSamples);
}`

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader error')
    }
    return shader
}

// Draws the image through the shader once; it is called again only when the size changes.
function draw(canvas: HTMLCanvasElement, image: HTMLImageElement, params: RefractedGlassParams, dibujarBase: DibujarBase) {
    const renderScale = Math.min(window.devicePixelRatio || 1, 2)
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return true
    canvas.width = Math.round(width * renderScale)
    canvas.height = Math.round(height * renderScale)

    const gl = canvas.getContext('webgl2', { premultipliedAlpha: false })
    if (!gl) return false

    const program = gl.createProgram()
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexShader))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentShader))
    gl.linkProgram(program)
    gl.useProgram(program)

    // Same full-screen quad as the Figma shader: uv (0,0) is the top-left corner of the image.
    const quad = new Float32Array([-1, -1, 0, 1, 1, -1, 1, 1, -1, 1, 0, 0, -1, 1, 0, 0, 1, -1, 1, 1, 1, 1, 1, 0])
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW)
    const pos = gl.getAttribLocation(program, 'pos')
    const uv = gl.getAttribLocation(program, 'uv')
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 16, 0)
    gl.enableVertexAttribArray(uv)
    gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 16, 8)

    // The input texture has the canvas size, like the DOM content in Figma.
    const input = document.createElement('canvas')
    input.width = canvas.width
    input.height = canvas.height
    dibujarBase(input.getContext('2d')!, image, input.width, input.height)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, input)

    // Same conversion of the Figma parameters as render() in the original module.
    const p = params
    const uniforms: Record<string, number | number[]> = {
        centerPos: [(p.centerHandle.x / 100) * width, (p.centerHandle.y / 100) * height],
        angle: -p.centerHandle.angle * (Math.PI / 180),
        size: 20 + (p.centerHandle.radius / 100) * 980,
        amount: p.amount * 10,
        seamlessness: Math.max(p.seamlessness / 100, 0.001),
        frost: (p.frost / 100) * 0.1,
        iorDispersion: (p.iorDispersion / 100) * 0.25,
        renderScale,
    }
    for (const [name, value] of Object.entries(uniforms)) {
        const location = gl.getUniformLocation(program, name)
        if (Array.isArray(value)) gl.uniform2f(location, value[0], value[1])
        else gl.uniform1f(location, value)
    }
    gl.uniform1i(gl.getUniformLocation(program, 'patternType'), p.patternType)
    gl.uniform1i(gl.getUniformLocation(program, 'pixelWrapMode'), p.pixelWrapMode)

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    return true
}

// React + WebGL2 version of the Figma "refracted glass" effect. It works on any browser with WebGL2
// (also over http); without it, the image is shown as it is.
function RefractedGlass({ src, params, dibujarBase = estirar, className = '' }: RefractedGlassProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const fallbackRef = useRef<HTMLImageElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const image = new Image()
        let observer: ResizeObserver | undefined

        image.onload = () => {
            const render = () => {
                let ok = false
                try {
                    ok = draw(canvas, image, params, dibujarBase)
                } catch (error) {
                    console.error(error)
                }
                canvas.hidden = !ok
                if (fallbackRef.current) fallbackRef.current.hidden = ok
            }
            render()
            observer = new ResizeObserver(render)
            observer.observe(canvas)
        }
        image.src = src

        return () => {
            image.onload = null
            observer?.disconnect()
        }
    }, [src, params, dibujarBase])

    return (
        <div className={`relative overflow-hidden ${className}`.trim()} aria-hidden="true">
            <canvas ref={canvasRef} className="absolute inset-0 size-full" />
            <img ref={fallbackRef} src={src} alt="" hidden className="absolute inset-0 size-full object-cover" />
        </div>
    )
}

export default RefractedGlass
