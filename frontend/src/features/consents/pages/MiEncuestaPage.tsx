import { useEffect, useState, type FormEvent } from 'react'

import Button from '../../../components/ui/Button'
import EstadoVacio from '../../../components/ui/EstadoVacio'
import TarjetaLista from '../../../components/ui/TarjetaLista'
import { surveyAnswerService } from '../../surveys/services/surveyAnswerService'
import { surveyQuestionService } from '../../surveys/services/surveyQuestionService'
import type { SurveyQuestion } from '../../surveys/types/surveyQuestion'
import { useMiAreaContexto } from '../hooks/useMiAreaContexto'

const caja = 'h-11 w-full rounded-lg border border-verde-borde bg-white px-3 text-sm text-verde-oscuro outline-none focus:border-verde'

interface PreguntaProps {
    pregunta: SurveyQuestion
    valor: string
    onCambiar: (valor: string) => void
}

// One question, drawn by its type: text, number, scale 1–5 or yes/no.
function Pregunta({ pregunta, valor, onCambiar }: PreguntaProps) {
    const id = `pregunta-${pregunta.id}`
    const opciones =
        pregunta.questionType === 'scale' ? ['1', '2', '3', '4', '5'] : pregunta.questionType === 'boolean' ? ['Sí', 'No'] : null

    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="pb-2 font-semibold text-verde-oscuro">
                {pregunta.questionText}
                {pregunta.isRequired && <span className="text-peligro"> *</span>}
            </legend>
            {opciones ? (
                <div className="flex gap-2">
                    {opciones.map((opcion) => (
                        <label
                            key={opcion}
                            className={`flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border px-4 text-sm font-semibold has-focus-visible:ring-2 has-focus-visible:ring-verde ${
                                valor === opcion ? 'border-verde bg-verde text-white' : 'border-verde-borde text-verde-oscuro'
                            }`}
                        >
                            <input type="radio" name={id} value={opcion} checked={valor === opcion} required={pregunta.isRequired} onChange={() => onCambiar(opcion)} className="sr-only" />
                            {opcion}
                        </label>
                    ))}
                </div>
            ) : (
                <input
                    id={id}
                    aria-label={pregunta.questionText}
                    type={pregunta.questionType === 'number' ? 'number' : 'text'}
                    required={pregunta.isRequired}
                    value={valor}
                    onChange={(event) => onCambiar(event.target.value)}
                    className={caja}
                />
            )}
        </fieldset>
    )
}

// Tab "Mi encuesta": the questions of the survey the student was invited to.
function MiEncuestaPage() {
    const { resumen } = useMiAreaContexto()
    const invitacion = resumen?.invitacion
    const [preguntas, setPreguntas] = useState<SurveyQuestion[] | null>(null)
    const [respuestas, setRespuestas] = useState<Record<number, string>>({})
    const [estado, setEstado] = useState<'editando' | 'enviando' | 'enviada'>('editando')
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!invitacion) return
        surveyQuestionService
            .getAll()
            .then((todas) => setPreguntas(todas.filter((pregunta) => pregunta.surveyId === invitacion.surveyId).sort((a, b) => a.sortOrder - b.sortOrder)))
            .catch((err: unknown) => setError(err instanceof Error ? err.message : 'No se han podido cargar las preguntas'))
    }, [invitacion])

    if (!invitacion) {
        return <EstadoVacio titulo="No tienes encuestas pendientes" texto="Cuando el centro te invite a una encuesta, podrás responderla aquí." />
    }

    async function enviar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!invitacion || !preguntas) return
        setEstado('enviando')
        setError(null)
        try {
            // One answer per answered question, all linked to the invitation.
            for (const pregunta of preguntas) {
                const valor = respuestas[pregunta.id]
                if (valor) await surveyAnswerService.create({ invitationId: invitacion.id, questionId: pregunta.id, answerValue: valor })
            }
            setEstado('enviada')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se ha podido enviar la encuesta')
            setEstado('editando')
        }
    }

    if (estado === 'enviada') return <EstadoVacio titulo="¡Gracias!" texto="Hemos recibido tus respuestas." />

    return (
        <TarjetaLista titulo={resumen?.encuesta?.title ?? 'Encuesta'} icono="calendario">
            {resumen?.encuesta?.description && <p className="text-sm text-neutro-700">{resumen.encuesta.description}</p>}
            {error && <p role="alert" className="text-sm text-error">{error}</p>}
            {!preguntas ? (
                <p role="status" className="py-6 text-sm text-neutro-500">Cargando preguntas…</p>
            ) : (
                <form onSubmit={enviar} className="flex max-w-2xl flex-col gap-6 pt-4">
                    {preguntas.map((pregunta) => (
                        <Pregunta
                            key={pregunta.id}
                            pregunta={pregunta}
                            valor={respuestas[pregunta.id] ?? ''}
                            onCambiar={(valor) => setRespuestas({ ...respuestas, [pregunta.id]: valor })}
                        />
                    ))}
                    <Button type="submit" className="self-start" disabled={estado === 'enviando'}>
                        {estado === 'enviando' ? 'Enviando…' : 'Enviar respuestas'}
                    </Button>
                </form>
            )}
        </TarjetaLista>
    )
}

export default MiEncuestaPage
