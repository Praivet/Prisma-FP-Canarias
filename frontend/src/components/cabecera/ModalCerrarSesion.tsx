import { useNavigate } from 'react-router-dom'

import { authService } from '../../features/auth/services/authService'
import Button from '../ui/Button'
import Dialogo from '../ui/Dialogo'
import Icono from '../ui/Icono'

interface ModalCerrarSesionProps {
    abierto: boolean
    onCerrar: () => void
}

// Figma "B5 · Cerrar sesión — Confirmación".
function ModalCerrarSesion({ abierto, onCerrar }: ModalCerrarSesionProps) {
    const navigate = useNavigate()

    function cerrarSesion() {
        authService.logout()
        navigate('/login', { replace: true })
    }

    return (
        <Dialogo
            abierto={abierto}
            onCerrar={onCerrar}
            titulo="¿Cerrar sesión?"
            insignia={
                <div className="flex size-14 items-center justify-center rounded-full bg-dorado-claro">
                    <Icono nombre="ajustes" />
                </div>
            }
        >
            <p className="text-center text-[15px] text-neutro-700">
                Tendrás que volver a entrar con tu correo y contraseña. Lo que hayas guardado no se pierde.
            </p>
            <Button className="w-full" onClick={cerrarSesion}>
                Cerrar sesión
            </Button>
        </Dialogo>
    )
}

export default ModalCerrarSesion
