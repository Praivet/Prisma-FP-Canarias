import EstadoVacio from '../../../components/ui/EstadoVacio'
import TarjetaInformes from '../components/TarjetaInformes'
import { useIndicadores } from '../hooks/useIndicadores'

const GUIAS = [100, 75, 50, 25, 0]
const RADIO = 62
const PERIMETRO = 2 * Math.PI * RADIO

function Cabecera({ titulo, descripcion }: { titulo: string; descripcion: string }) {
    return (
        <div className="flex flex-col gap-[3px]">
            <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">{titulo}</h2>
            <p className="text-xs font-medium text-neutro-700">{descripcion}</p>
        </div>
    )
}

const formato = (valor: number | null, sufijo = ' %') => (valor === null ? 'Sin datos' : `${valor}${sufijo}`)

// Figma "Indicadores e informes · Indicadores".
function IndicadoresPage() {
    const { resumen } = useIndicadores()
    if (!resumen) return null
    const { evolucion, situacion, egresados } = resumen

    // Each year at the same distance; x and y in % of the chart area.
    const puntos = evolucion.map((punto, indice) => ({
        ...punto,
        x: evolucion.length === 1 ? 50 : (indice / (evolucion.length - 1)) * 100,
        y: 100 - (punto.tasa ?? 0),
    }))
    const linea = puntos.map((punto) => `${punto.x},${punto.y}`).join(' ')

    // Donut segments: each one starts where the previous ended.
    const largoDe = (valor: number) => (egresados ? (valor / egresados) * PERIMETRO : 0)
    const segmentos = situacion.map((parte, indice) => ({
        ...parte,
        largo: largoDe(parte.valor),
        inicio: situacion.slice(0, indice).reduce((suma, previa) => suma + largoDe(previa.valor), 0),
    }))

    return (
        <>
            <div className="flex flex-col gap-4 lg:flex-row">
                <section className="flex min-h-[240px] min-w-0 flex-1 flex-col gap-2 rounded-[20px] bg-white p-4">
                    <Cabecera titulo="Evolución de la inserción profesional" descripcion="Porcentaje de egresados con empleo registrado, por curso" />
                    {puntos.length === 0 ? (
                        <EstadoVacio titulo="Sin egresados" texto="Todavía no hay matrículas tituladas para este ciclo." />
                    ) : (
                        <>
                            <div className="relative ml-11 mr-10 mt-4 h-[92px]">
                                {GUIAS.map((guia) => (
                                    <div key={guia} className="absolute inset-x-0 flex items-center" style={{ top: `${100 - guia}%` }}>
                                        <span className="absolute -left-11 w-[34px] -translate-y-1/2 text-xs font-medium text-neutro-500">{guia} %</span>
                                        <span className="h-px flex-1 bg-verde-borde" />
                                    </div>
                                ))}
                                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
                                    {puntos.length > 1 && <polygon points={`0,100 ${linea} 100,100`} fill="var(--color-verde-claro)" opacity="0.7" />}
                                    <polyline points={linea} fill="none" stroke="var(--color-verde)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                                </svg>
                                {puntos.map((punto) => (
                                    <div key={punto.curso} className="absolute flex -translate-x-1/2 flex-col items-center" style={{ left: `${punto.x}%`, top: `${punto.y}%` }}>
                                        <span className="absolute bottom-2 text-sm whitespace-nowrap text-verde">{punto.tasa} %</span>
                                        <span className="size-2.5 -translate-y-1/2 rounded-full bg-verde-oscuro" title={`${punto.conEmpleo} de ${punto.egresados} egresados`} />
                                    </div>
                                ))}
                            </div>
                            <div className="relative ml-11 mr-10 h-4">
                                {puntos.map((punto) => (
                                    <span key={punto.curso} className="absolute -translate-x-1/2 text-xs font-medium whitespace-nowrap text-neutro-700" style={{ left: `${punto.x}%` }}>
                                        {punto.curso}
                                    </span>
                                ))}
                            </div>
                            <p className="mt-auto text-xs font-medium text-neutro-700">● Tasa de inserción</p>
                        </>
                    )}
                </section>

                <section className="flex min-h-[240px] min-w-0 flex-1 flex-col gap-2 rounded-[20px] bg-white p-4">
                    <Cabecera titulo="Situación laboral de egresados" descripcion={`Situación actual de los egresados · ${resumen.nombreCurso}`} />
                    {egresados === 0 ? (
                        <EstadoVacio titulo="Sin egresados" texto="No hay egresados en el periodo y ciclo elegidos." />
                    ) : (
                        <div className="flex flex-wrap items-center gap-7">
                            <div className="relative size-[156px] shrink-0">
                                <svg viewBox="0 0 156 156" className="size-full -rotate-90" role="img" aria-label={`${resumen.ocupados} % ocupados`}>
                                    {segmentos.map((segmento) =>
                                        segmento.largo > 0 ? (
                                            <circle key={segmento.nombre} cx="78" cy="78" r={RADIO} fill="none" stroke={segmento.color} strokeWidth="18" strokeDasharray={`${segmento.largo} ${PERIMETRO}`} strokeDashoffset={-segmento.inicio} />
                                        ) : null,
                                    )}
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <p className="font-titulo text-[28px] leading-[1.1] font-bold tracking-[-0.28px] text-verde-oscuro">{resumen.ocupados} %</p>
                                    <p className="text-xs font-medium text-neutro-700">ocupados</p>
                                </div>
                            </div>
                            <ul className="flex w-[140px] shrink-0 flex-col gap-2.5">
                                {situacion.map((parte) => (
                                    <li key={parte.nombre}>
                                        <p className="flex items-center gap-1.5 text-xs font-medium text-neutro-700">
                                            <span className="size-[7px] rounded-full" style={{ background: parte.color }} />
                                            {parte.nombre}
                                        </p>
                                        <p className="font-semibold text-verde-oscuro">{Math.round((parte.valor / egresados) * 100)} %</p>
                                    </li>
                                ))}
                            </ul>
                            <div className="flex min-w-[220px] flex-1 flex-col gap-[3px] rounded-[14px] bg-fondo p-3.5">
                                <p className="text-xs font-medium text-neutro-700">Lectura del periodo</p>
                                <p className="font-semibold text-verde-oscuro">{(resumen.ocupados ?? 0) >= 50 ? 'El empleo es mayoritario' : 'El empleo no llega a la mitad'}</p>
                                <p className="text-2xl text-verde-oscuro">{resumen.ocupados} de cada 100</p>
                                <p className="text-sm text-neutro-700">egresados están ocupados.</p>
                                <p className="text-xs font-medium text-neutro-700">Sobre {egresados} {egresados === 1 ? 'egresado' : 'egresados'}</p>
                            </div>
                        </div>
                    )}
                </section>
            </div>

            <section className="flex flex-col gap-1 rounded-[20px] bg-verde-claro px-5 py-2.5">
                <p className="text-xs font-medium text-verde-oscuro">Claves de lectura</p>
                <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
                    <div className="flex flex-1 flex-col gap-[3px]">
                        <p className="font-semibold text-verde-oscuro">Formación y empleo</p>
                        <p className="text-xs font-medium text-neutro-700">{formato(resumen.afines)} de empleo afín a la formación entre quienes trabajan.</p>
                    </div>
                    <div className="flex flex-1 flex-col gap-[3px]">
                        <p className="font-semibold text-verde-oscuro">De las prácticas al empleo</p>
                        <p className="text-xs font-medium text-neutro-700">
                            {formato(resumen.contratacion)} de contratación en la empresa de prácticas ({resumen.finalizadas} finalizadas).
                        </p>
                    </div>
                    <div className="flex flex-1 flex-col gap-[3px]">
                        <p className="font-semibold text-verde-oscuro">Experiencia y competencias</p>
                        <p className="text-xs font-medium text-neutro-700">
                            {resumen.mediaEscalas === null
                                ? 'Sin respuestas de valoración todavía.'
                                : `${resumen.mediaEscalas.toFixed(1).replace('.', ',')} / 5 de media en las preguntas de valoración (${resumen.respuestasEscala} respuestas).`}
                        </p>
                    </div>
                </div>
            </section>

            <TarjetaInformes informes={resumen.informes} periodo={resumen.nombreCurso} />

            <div className="flex justify-between text-xs font-medium">
                <p className="text-verde">Un entorno de confianza · Solo datos agregados, sin nombres</p>
                <p className="text-neutro-700">Fuentes: matrículas · empleos · prácticas · encuestas</p>
            </div>
        </>
    )
}

export default IndicadoresPage
