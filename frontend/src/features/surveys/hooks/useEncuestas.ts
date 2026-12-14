import { useOutletContext } from 'react-router-dom'

import type { useDatosEncuestas } from './useDatosEncuestas'

// The tabs of "Encuestas" read the data loaded once by EncuestasLayout.
export function useEncuestas() {
    return useOutletContext<ReturnType<typeof useDatosEncuestas>>()
}
