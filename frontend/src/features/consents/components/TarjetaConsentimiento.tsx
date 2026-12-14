import { useState } from 'react'

import iconoPrivacidad from '../../../assets/alumno/privacidad-blanco.svg'
import Button from '../../../components/ui/Button'
import ModalConfirmar from '../../../components/ui/ModalConfirmar'
import type { Student } from '../../students/types/student'
import { FINALIDAD, textoEstado } from '../hooks/useMiArea'
import { consentService } from '../services/consentService'
import type { Consent } from '../types/consent'

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex items-center justify-between border-b border-white/12 py-2.5 whitespace-nowrap">
            <p className="text-sm text-white/70">{etiqueta}</p>
            <p className="font-semibold text-white">{valor}</p>
        </div>
    )
}

interface TarjetaConsentimientoProps {
    alumno: Student
    actual: Consent | null
    onCambiado: () => void
}

// Figma "Mi consentimiento". Each change creates a new consent record (the history is never edited).
function TarjetaConsentimiento({ alumno, actual, onCambiado }: TarjetaConsentimientoProps) {
    const [confirmando, setConfirmando] = useState(false)
    const otorgado = actual?.status === 'granted'

    async function cambiar() {
        await consentService.create({
            studentId: alumno.id,
            consentRequestId: actual?.consentRequestId ?? null,
            purpose: FINALIDAD,
            status: otorgado ? 'revoked' : 'granted',
            policyVersion: actual?.policyVersion ?? 'v1.0',
        })
        onCambiado()
    }

    return (
        <section className="flex flex-col gap-4 rounded-[20px] bg-[linear-gradient(138deg,#1c2619_0%,#3a4f2b_55%,#6e6a34_100%)] p-7">
            <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-full bg-white/14">
                    <img src={iconoPrivacidad} alt="" className="size-4" />
                </div>
                <h2 className="font-titulo text-lg leading-[1.1] font-semibold tracking-[-0.18px] text-white">Mi consentimiento</h2>
            </div>
            <p className="text-sm text-white/75">
                Autorizas que el centro consulte tus datos de inserción laboral en OBECAN. Puedes cambiar tu decisión cuando quieras.
            </p>
            <div>
                <Dato etiqueta="Consulta de inserción laboral" valor={actual ? textoEstado[actual.status] : 'Sin respuesta'} />
                <Dato
                    etiqueta="Último cambio"
                    valor={actual ? new Date(actual.recordedAt).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                />
                <Dato etiqueta="Versión de la política" valor={actual?.policyVersion ?? '—'} />
            </div>
            <Button variant="onDark" className="self-start" onClick={() => (otorgado ? setConfirmando(true) : void cambiar())}>
                {otorgado ? 'Revocar consentimiento' : 'Otorgar consentimiento'}
            </Button>
            <ModalConfirmar
                abierto={confirmando}
                titulo="¿Revocar consentimiento?"
                texto="El centro dejará de consultar tus datos de inserción laboral. Puedes volver a otorgarlo cuando quieras."
                accion="Revocar"
                onCerrar={() => setConfirmando(false)}
                onConfirmar={cambiar}
            />
        </section>
    )
}

export default TarjetaConsentimiento
