import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import checkCirculo from '../../../assets/icons/check-circulo.svg'
import errorIcono from '../../../assets/icons/error.svg'
import BotonAcceso from '../../../components/ui/BotonAcceso'
import CampoTexto from '../../../components/ui/CampoTexto'
import PantallaAcceso from '../components/PantallaAcceso'
import { ENDPOINT_PENDIENTE, recuperacionService } from '../services/authService'

// Figma A4 (new password), A5 (updated) and A6 (expired link). The link of the email brings ?token=...
function NuevaContrasenaPage() {
    const [parametros] = useSearchParams()
    const token = parametros.get('token')
    const [password, setPassword] = useState('')
    const [repetida, setRepetida] = useState('')
    const [estado, setEstado] = useState<'formulario' | 'guardando' | 'hecho' | 'caducado'>(token ? 'formulario' : 'caducado')
    const [error, setError] = useState<string | null>(null)

    const requisitos = [
        { texto: 'Al menos 8 caracteres', ok: password.length >= 8 },
        { texto: 'Una letra mayúscula', ok: /[A-ZÁÉÍÓÚÑ]/.test(password) },
        { texto: 'Un número', ok: /\d/.test(password) },
        { texto: 'Las dos contraseñas coinciden', ok: password.length > 0 && password === repetida },
    ]
    const valida = requisitos.every((requisito) => requisito.ok)

    async function guardar(event: FormEvent) {
        event.preventDefault()
        setEstado('guardando')
        setError(null)
        try {
            await recuperacionService.restablecer(token ?? '', password)
            setEstado('hecho')
        } catch (err) {
            const mensaje = err instanceof Error ? err.message : ''
            // Any other rejection of the token (used or more than 30 minutes old) is the A6 screen.
            if (mensaje === ENDPOINT_PENDIENTE || err instanceof TypeError) {
                setError(err instanceof TypeError ? 'No se ha podido conectar con el servidor. Inténtalo más tarde.' : mensaje)
                setEstado('formulario')
            } else setEstado('caducado')
        }
    }

    if (estado === 'hecho') {
        return (
            <PantallaAcceso titulo="Contraseña actualizada" texto="Ya puedes entrar en Prisma con tu nueva contraseña. Por seguridad, hemos cerrado las sesiones abiertas en otros dispositivos.">
                <Link to="/login" className="flex h-12 w-full items-center justify-center rounded bg-verde-oscuro font-acceso text-base text-white">Ir al inicio de sesión</Link>
            </PantallaAcceso>
        )
    }

    if (estado === 'caducado') {
        return (
            <PantallaAcceso titulo="El enlace ha caducado" texto="Los enlaces de recuperación solo sirven una vez y durante 30 minutos. Pide uno nuevo para continuar.">
                <Link to="/recuperar" className="flex h-12 w-full items-center justify-center rounded bg-verde-oscuro font-acceso text-base text-white">Solicitar un enlace nuevo</Link>
                <Link to="/login" className="flex h-12 w-full items-center justify-center rounded border border-neutro-400 bg-white font-acceso text-base text-neutro-600">Volver al inicio de sesión</Link>
            </PantallaAcceso>
        )
    }

    return (
        <PantallaAcceso titulo="Crea una contraseña nueva" texto="Elige una contraseña que no hayas usado antes en Prisma.">
            <form className="flex flex-col gap-8" onSubmit={(event) => void guardar(event)}>
                <div className="flex flex-col gap-5">
                    <CampoTexto id="nueva-clave" etiqueta="Nueva contraseña" type="password" required autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
                    <CampoTexto id="nueva-clave-repetida" etiqueta="Repite la contraseña" type="password" required autoComplete="new-password" value={repetida} onChange={(event) => setRepetida(event.target.value)} />
                </div>
                <ul className="flex flex-col gap-2.5" aria-label="Requisitos de la contraseña">
                    {requisitos.map((requisito) => (
                        <li key={requisito.texto} className={`flex items-center gap-2.5 font-acceso text-sm ${requisito.ok ? 'text-verde-oscuro' : 'text-neutro-500'}`}>
                            <img src={checkCirculo} alt="" className={`size-[18px] ${requisito.ok ? '' : 'opacity-40'}`} />
                            {requisito.texto}
                            <span className="sr-only">{requisito.ok ? '(cumplido)' : '(pendiente)'}</span>
                        </li>
                    ))}
                </ul>
                {error && (
                    <p role="alert" className="flex items-center gap-1.5 font-acceso text-[13px] text-error">
                        <img src={errorIcono} alt="" className="size-[18px]" />
                        {error}
                    </p>
                )}
                <BotonAcceso type="submit" disabled={!valida || estado === 'guardando'}>{estado === 'guardando' ? 'Guardando…' : 'Guardar contraseña'}</BotonAcceso>
            </form>
        </PantallaAcceso>
    )
}

export default NuevaContrasenaPage
