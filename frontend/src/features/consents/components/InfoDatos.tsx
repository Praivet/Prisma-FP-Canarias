import lineaFin from '../../../assets/alumno/linea-fin.svg'
import lineaInicio from '../../../assets/alumno/linea-inicio.svg'
import lineaMedio from '../../../assets/alumno/linea-medio.svg'
import TarjetaLista from '../../../components/ui/TarjetaLista'

const pasos = [
    { titulo: 'Qué datos', texto: 'Situación laboral, empresa, sector y fecha de inicio de tu empleo.', linea: lineaInicio },
    { titulo: 'Con quién se comparten', texto: 'Con el CIFP Felo Monzón Grau-Bassas y, como datos estadísticos, con OBECAN.', linea: lineaMedio },
    { titulo: 'Para qué', texto: 'Para medir la inserción laboral de cada ciclo y mejorar la oferta formativa.', linea: lineaMedio },
    { titulo: 'Tus derechos', texto: 'Puedes otorgar o revocar tu consentimiento en cualquier momento. Cada cambio queda registrado.', linea: lineaFin },
]

// Figma "Qué datos se consultan y para qué": fixed RGPD information shown to the student.
function InfoDatos() {
    return (
        <TarjetaLista titulo="Qué datos se consultan y para qué" icono="privacidad">
            <ol className="flex flex-col pt-2">
                {pasos.map((paso) => (
                    <li key={paso.titulo} className="flex gap-4">
                        <img src={paso.linea} alt="" className="h-[72px] w-4 shrink-0" />
                        <div className="flex flex-col gap-0.5 pb-4">
                            <p className="font-semibold text-verde-oscuro">{paso.titulo}</p>
                            <p className="text-sm text-neutro-700">{paso.texto}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </TarjetaLista>
    )
}

export default InfoDatos
