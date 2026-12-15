import { useState } from 'react'

import Button from '../../../components/ui/Button'
import { CampoFormulario, SelectorFormulario } from '../../../components/ui/CampoFormulario'
import Dialogo from '../../../components/ui/Dialogo'
import { surveyQuestionService } from '../services/surveyQuestionService'
import { surveyService } from '../services/surveyService'
import type { Survey } from '../types/survey'
import type { SurveyQuestion, SurveyQuestionType } from '../types/surveyQuestion'

const tipos: { value: SurveyQuestionType; label: string }[] = [
    { value: 'boolean', label: 'Sí / No' },
    { value: 'scale', label: 'Escala 1–5' },
    { value: 'number', label: 'Número' },
    { value: 'text', label: 'Texto libre' },
]

interface ModalPlantillaProps {
    // Without encuesta the modal creates a new survey.
    encuesta?: Survey
    preguntas: SurveyQuestion[]
    onCerrar: () => void
    onGuardado: () => void
}

// "Ver plantilla": edit the survey (title, description, active) and its questions.
function ModalPlantilla({ encuesta, preguntas, onCerrar, onGuardado }: ModalPlantillaProps) {
    const [valores, setValores] = useState({ title: encuesta?.title ?? '', description: encuesta?.description ?? '', isActive: encuesta?.isActive ?? true })
    const [nueva, setNueva] = useState<{ questionText: string; questionType: SurveyQuestionType; isRequired: boolean }>({ questionText: '', questionType: 'boolean', isRequired: true })
    const [error, setError] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)
    // Question waiting for a second click to be deleted (its answers may go with it).
    const [porBorrar, setPorBorrar] = useState<number | null>(null)

    // Runs an API call, shows its error if it fails and reloads the data if it works.
    async function ejecutar(accion: () => Promise<unknown>) {
        setEnviando(true)
        setError(null)
        try {
            await accion()
            onGuardado()
            return true
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se ha podido guardar')
            return false
        } finally {
            setEnviando(false)
        }
    }

    async function guardarEncuesta() {
        const payload = { ...valores, description: valores.description || null }
        const ok = await ejecutar(() => (encuesta ? surveyService.update(encuesta.id, payload) : surveyService.create(payload)))
        if (ok && !encuesta) onCerrar()
    }

    async function anadirPregunta() {
        if (!encuesta || !nueva.questionText.trim()) return
        const ok = await ejecutar(() =>
            surveyQuestionService.create({ ...nueva, surveyId: encuesta.id, sortOrder: (preguntas.at(-1)?.sortOrder ?? 0) + 1 }),
        )
        if (ok) setNueva({ ...nueva, questionText: '' })
    }

    return (
        <Dialogo abierto onCerrar={onCerrar} titulo={encuesta ? 'Plantilla de la encuesta' : 'Nueva encuesta'} ancho="w-[640px]">
            <div className="flex w-full flex-col gap-4">
                <CampoFormulario id="encuesta-titulo" etiqueta="Título" required value={valores.title} onChange={(event) => setValores({ ...valores, title: event.target.value })} />
                <CampoFormulario id="encuesta-descripcion" etiqueta="Descripción" value={valores.description} onChange={(event) => setValores({ ...valores, description: event.target.value })} />
                <label className="flex items-center gap-2 text-sm text-neutro-700">
                    <input type="checkbox" className="size-4 accent-verde" checked={valores.isActive} onChange={(event) => setValores({ ...valores, isActive: event.target.checked })} />
                    Encuesta activa
                </label>
                <Button className="self-start" disabled={enviando || !valores.title.trim()} onClick={guardarEncuesta}>
                    {encuesta ? 'Guardar encuesta' : 'Crear encuesta'}
                </Button>

                {encuesta && (
                    <>
                        <h3 className="pt-2 font-titulo text-base font-semibold text-verde-oscuro">Preguntas</h3>
                        <ol className="flex flex-col gap-2">
                            {preguntas.map((pregunta, indice) => (
                                <li key={pregunta.id} className="flex items-center gap-3 rounded-lg bg-fondo px-3 py-2 text-sm text-verde-oscuro">
                                    <span className="text-neutro-500">{indice + 1}.</span>
                                    <span className="flex-1">{pregunta.questionText}</span>
                                    <span className="text-xs text-neutro-500">{tipos.find((tipo) => tipo.value === pregunta.questionType)?.label}</span>
                                    <button
                                        type="button"
                                        className="font-semibold text-peligro hover:underline"
                                        disabled={enviando}
                                        onClick={() =>
                                            porBorrar === pregunta.id
                                                ? void ejecutar(() => surveyQuestionService.remove(pregunta.id))
                                                : setPorBorrar(pregunta.id)
                                        }
                                    >
                                        {porBorrar === pregunta.id ? '¿Seguro? Se borran sus respuestas' : 'Eliminar'}
                                    </button>
                                </li>
                            ))}
                        </ol>
                        <div className="grid grid-cols-[1fr_160px] items-end gap-3">
                            <CampoFormulario id="pregunta-texto" etiqueta="Nueva pregunta" value={nueva.questionText} onChange={(event) => setNueva({ ...nueva, questionText: event.target.value })} />
                            <SelectorFormulario id="pregunta-tipo" etiqueta="Tipo" value={nueva.questionType} opciones={tipos} onChange={(event) => setNueva({ ...nueva, questionType: event.target.value as SurveyQuestionType })} />
                        </div>
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-sm text-neutro-700">
                                <input type="checkbox" className="size-4 accent-verde" checked={nueva.isRequired} onChange={(event) => setNueva({ ...nueva, isRequired: event.target.checked })} />
                                Obligatoria
                            </label>
                            <Button variant="secondary" disabled={enviando || !nueva.questionText.trim()} onClick={anadirPregunta}>Añadir pregunta</Button>
                        </div>
                    </>
                )}
                {error && <p role="alert" className="text-sm text-error">{error}</p>}
            </div>
        </Dialogo>
    )
}

export default ModalPlantilla
