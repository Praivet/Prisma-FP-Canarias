import { useEffect, useState } from 'react'

import { leerPreferencias, PREFERENCIAS_EVENT } from '../config/preferencias'

// Saved preferences, updated when guardarPreferencias fires PREFERENCIAS_EVENT.
export function usePreferencias() {
    const [preferencias, setPreferencias] = useState(leerPreferencias)

    useEffect(() => {
        const update = () => setPreferencias(leerPreferencias())
        window.addEventListener(PREFERENCIAS_EVENT, update)
        return () => window.removeEventListener(PREFERENCIAS_EVENT, update)
    }, [])

    return preferencias
}
