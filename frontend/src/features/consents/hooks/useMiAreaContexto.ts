import { useOutletContext } from 'react-router-dom'

import type { useMiArea } from './useMiArea'

// The tabs of "Mi área" read the data loaded once by MiAreaLayout.
export function useMiAreaContexto() {
    return useOutletContext<ReturnType<typeof useMiArea>>()
}
