import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import errorIcono from '../../../assets/icons/error.svg'
import BotonAcceso from '../../../components/ui/BotonAcceso'
import CampoTexto from '../../../components/ui/CampoTexto'
import PantallaAcceso from '../components/PantallaAcceso'
import { recuperacionService } from '../services/authService'

const ESPERA = 45

// "i••••@dominio": the screen does not repeat the whole address.
const ocultar = (email: string) => {
    const [usuario, dominio] = email.split('@')
    return `${usuario.slice(0, 1)}••••@${dominio}`
}

// Figma A1 (request), A2 (error) and A3 (email sent).
function RecuperarPage() {
    const [email, setEmail] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)
    const [enviado, setEnviado] = useState(false)
    const [segundos, setSegundos] = useState(0)

    // "Reenviar en 0:45": countdown before another email can be asked for.
    useEffect(() => {
        if (segundos <= 0) return
        const temporizador = setTimeout(() => setSegundos(segundos - 1), 1000)
        return () => clearTimeout(temporizador)
    }, [segundos])

    async function solicitar(event?: FormEvent) {
        event?.preventDefault()
        setEnviando(true)
        setError(null)
        try {
            await recuperacionService.solicitar(email.trim())
            setEnviado(true)
            setSegundos(ESPERA)
        } catch (err) {
            setError(err instanceof TypeError ? 'No se ha podido conectar con el servidor. Inténtalo más tarde.' : err instanceof Error ? err.message : 'No se ha podido enviar el enlace')
        } finally {
            setEnviando(false)
        }
    }

    if (enviado) {
        return (
            <PantallaAcceso titulo="Revisa tu correo" texto={`Si existe una cuenta asociada a ${ocultar(email.trim())}, recibirás un enlace para restablecer tu contraseña. Caduca en 30 minutos.`}>
                <Link to="/login" className="flex h-12 w-full items-center justify-center rounded border border-verde-oscuro bg-verde-oscuro font-acceso text-base text-white">
                    Volver al inicio de sesión
                </Link>
                <p className="flex gap-1.5 font-acceso text-sm text-neutro-600">
                    ¿No te ha llegado?
                    {segundos > 0 ? (
                        <span className="font-semibold text-verde">Reenviar en 0:{String(segundos).padStart(2, '0')}</span>
                    ) : (
                        <button type="button" className="font-semibold text-verde hover:underline" onClick={() => void solicitar()}>Reenviar</button>
                    )}
                </p>
            </PantallaAcceso>
        )
    }

    return (
        <PantallaAcceso volver titulo="¿Has olvidado tu contraseña?" texto="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.">
            <form className="flex flex-col gap-8" onSubmit={(event) => void solicitar(event)}>
                <div className="flex flex-col gap-2.5">
                    <CampoTexto
                        id="recuperar-correo"
                        etiqueta="Correo electrónico"
                        type="email"
                        required
                        autoComplete="username"
                        placeholder="Introduce tu correo"
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? 'recuperar-error' : undefined}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                    />
                    {error && (
                        <p id="recuperar-error" role="alert" className="flex items-center gap-1.5 font-acceso text-[13px] text-error">
                            <img src={errorIcono} alt="" className="size-[18px]" />
                            {error}
                        </p>
                    )}
                </div>
                <BotonAcceso type="submit" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar enlace'}</BotonAcceso>
            </form>
            <p className="font-acceso text-[13px] text-neutro-600">¿No recuerdas el correo? Pide ayuda al personal administrativo de tu centro.</p>
        </PantallaAcceso>
    )
}

export default RecuperarPage
