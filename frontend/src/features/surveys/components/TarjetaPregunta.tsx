import { Link } from 'react-router-dom'

import iconoChevron from '../../../assets/alumno/chevron.svg'
import iconoPregunta from '../../../assets/encuestas/pregunta.svg'
import TagEstado from '../../../components/ui/TagEstado'
import type { ResultadoPregunta } from '../hooks/useDatosEncuestas'

interface TarjetaPreguntaProps {
    numero: number
    resultado: ResultadoPregunta
}

// Figma "Resultados por pregunta" card: the question, what is counted and its figure.
function TarjetaPregunta({ numero, resultado }: TarjetaPreguntaProps) {
    return (
        <article className="flex min-w-0 flex-1 flex-col gap-3 rounded-[20px] bg-white p-6">
            <div className="flex items-center justify-between">
                <img src={iconoPregunta} alt="" className="size-5" />
                <TagEstado estado="neutro">Pregunta {numero}</TagEstado>
            </div>
            <h3 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-verde-oscuro">{resultado.pregunta.questionText}</h3>
            <p className="text-sm text-neutro-700">{resultado.resumen}</p>
            <div className="mt-auto flex justify-between pt-3 text-xs font-medium">
                <p className="text-neutro-500">{resultado.porcentaje === null ? 'Respuestas' : 'Porcentaje'}</p>
                <p className="text-verde-oscuro">{resultado.porcentaje === null ? resultado.respuestas.length : `${resultado.porcentaje} %`}</p>
            </div>
            {resultado.porcentaje !== null && (
                <div className="h-2 w-full overflow-hidden rounded bg-verde-claro">
                    <div className="h-2 rounded bg-linear-to-r from-verde to-verde-seleccion" style={{ width: `${resultado.porcentaje}%` }} />
                </div>
            )}
            <Link to={`/encuestas/resultados#pregunta-${resultado.pregunta.id}`} className="flex items-center gap-1 self-start font-semibold text-verde">
                Ver detalle
                <img src={iconoChevron} alt="" className="size-4" />
            </Link>
        </article>
    )
}

export default TarjetaPregunta
