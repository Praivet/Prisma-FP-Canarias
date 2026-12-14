import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import errorIcono from '../../../assets/icons/error.svg'
import google from '../../../assets/icons/google.svg'
import mostrarContrasena from '../../../assets/icons/mostrar-contrasena.svg'
import BotonAcceso from '../../../components/ui/BotonAcceso'
import CampoTexto from '../../../components/ui/CampoTexto'
import Logo from '../../../components/ui/Logo'
import ArteAcceso from '../components/ArteAcceso'
import { authService } from '../services/authService'

// For wrong credentials we show the Figma text; other errors (locked or disabled account) keep the API message.
function errorMessage(error: unknown) {
    // fetch throws a TypeError when the API cannot be reached at all.
    if (error instanceof TypeError) return 'No se ha podido conectar con el servidor. Inténtalo más tarde.'
    const message = error instanceof Error ? error.message : ''
    if (!message || message === 'Credenciales no válidas') {
        return 'El correo o la contraseña no son correctos. Inténtalo de nuevo.'
    }
    return message
}

// Figma: "Log in" and "Log in · Error". After a correct login the session changes and App shows the home.
function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [verContrasena, setVerContrasena] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)
        setError(null)
        try {
            await authService.login({ email, password })
        } catch (err) {
            setError(errorMessage(err))
            setLoading(false)
        }
    }

    return (
        <main className="flex min-h-screen flex-col bg-white lg:flex-row">
            <div className="mx-4 mt-4 h-[150px] overflow-hidden rounded lg:hidden" aria-hidden="true">
                <ArteAcceso />
            </div>
            <section className="flex w-full flex-col gap-8 px-4 pt-6 pb-8 lg:ml-16 lg:w-[640px] lg:shrink-0 lg:gap-[122px] lg:px-0 lg:pt-[35px]">
                <div className="hidden items-center pl-3 lg:flex">
                    <Logo variante="acceso" />
                </div>

                <div className="flex flex-col gap-2.5">
                    <h1 className="font-display text-[32px] leading-9 lg:text-4xl text-black">Bienvenido</h1>
                    <p className="font-acceso text-[15px] leading-[14px] text-neutro-600">
                        Introduce tus datos para acceder.
                    </p>
                </div>

                <form className="flex w-full flex-col lg:w-[569px] gap-10 lg:gap-[75px]" onSubmit={(event) => void handleSubmit(event)}>
                    <div className="flex flex-col gap-5">
                        <CampoTexto
                            id="email"
                            etiqueta="Email"
                            type="email"
                            required
                            autoComplete="username"
                            placeholder="Introduce tu correo"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        <CampoTexto
                            id="password"
                            etiqueta="Contraseña"
                            type={verContrasena ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            accion={
                                <button
                                    type="button"
                                    aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                    aria-pressed={verContrasena}
                                    onClick={() => setVerContrasena(!verContrasena)}
                                    className="flex size-5 shrink-0 items-center"
                                >
                                    <img src={mostrarContrasena} alt="" className="h-5 w-[22.75px] max-w-none" />
                                </button>
                            }
                        />

                        {error && (
                            <p role="alert" className="flex items-center gap-1.5 font-acceso text-[13px] text-error">
                                <img src={errorIcono} alt="" className="size-[18px]" />
                                {error}
                            </p>
                        )}

                        <div className="flex flex-col items-start gap-3 font-acceso text-sm font-semibold sm:flex-row sm:items-center sm:justify-between tracking-[0.56px] text-neutro-600">
                            <label className="flex items-center gap-[5px]">
                                <input
                                    type="checkbox"
                                    className="h-[18px] w-[16.25px] appearance-none rounded border border-neutro-400 checked:border-verde-oscuro checked:bg-verde-oscuro"
                                />
                                Recordarme durante 30 días
                            </label>
                            <Link to="/recuperar">¿Has olvidado tu contraseña?</Link>
                        </div>
                    </div>

                    <div className="flex flex-col gap-[17px]">
                        <BotonAcceso type="submit" disabled={loading}>
                            Iniciar sesión
                        </BotonAcceso>
                        <BotonAcceso type="button" variant="contorno">
                            <img src={google} alt="" className="h-[22px] w-[21px]" />
                            Iniciar sesión con Google
                        </BotonAcceso>
                    </div>
                </form>
            </section>

            <div className="my-[31px] mr-[31px] ml-[66px] hidden min-h-[calc(100vh-62px)] flex-1 lg:block">
                <ArteAcceso />
            </div>
        </main>
    )
}

export default LoginPage
