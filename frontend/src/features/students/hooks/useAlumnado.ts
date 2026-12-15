import { useOutletContext } from 'react-router-dom'

import type { useDatosAlumnado } from './useDatosAlumnado'

// The tabs of "Alumnado" read the data loaded once by AlumnadoLayout, plus the chosen student.
export function useAlumnado() {
    return useOutletContext<ReturnType<typeof useDatosAlumnado> & { seleccionado: number | null; seleccionar: (id: number) => void }>()
}
