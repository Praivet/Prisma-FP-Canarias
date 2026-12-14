import EstadoVacio from '../../../components/ui/EstadoVacio'
import TagEstado from '../../../components/ui/TagEstado'
import { useEncuestas } from '../hooks/useEncuestas'
import { formatearFecha } from '../../../config/preferencias'

// Tab "Resultados por pregunta": every question with its figure and every answer received.
function ResultadosPage() {
    const { resumen } = useEncuestas()
    if (!resumen?.encuesta) return <EstadoVacio titulo="Sin encuesta" texto="Crea una encuesta desde la pestaña Resumen." />
    if (resumen.resultados.length === 0) return <EstadoVacio titulo="Sin preguntas" texto="Añade preguntas desde «Ver plantilla»." />

    return (
        <div className="flex flex-1 flex-col gap-6">
            {resumen.resultados.map((resultado, indice) => (
                <section key={resultado.pregunta.id} id={`pregunta-${resultado.pregunta.id}`} className="flex scroll-mt-6 flex-col gap-3 rounded-[20px] bg-white p-6">
                    <div className="flex items-center gap-3">
                        <TagEstado estado="neutro">Pregunta {indice + 1}</TagEstado>
                        <h2 className="flex-1 font-titulo text-lg font-semibold text-verde-oscuro">{resultado.pregunta.questionText}</h2>
                        <p className="text-sm font-semibold text-verde-oscuro">
                            {resultado.porcentaje === null ? resultado.resumen : `${resultado.porcentaje} % · ${resultado.resumen}`}
                        </p>
                    </div>
                    {resultado.respuestas.length === 0 ? (
                        <p className="text-sm text-neutro-500">Sin respuestas todavía.</p>
                    ) : (
                        <ul className="flex flex-wrap gap-2">
                            {resultado.respuestas.map((respuesta) => (
                                <li key={respuesta.id} className="rounded-[10px] bg-fondo px-3 py-2 text-sm text-verde-oscuro">
                                    {respuesta.answerValue}
                                    <span className="text-neutro-500"> · {formatearFecha(respuesta.answeredAt)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            ))}
        </div>
    )
}

export default ResultadosPage
