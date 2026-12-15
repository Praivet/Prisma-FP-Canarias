import { useOutletContext } from 'react-router-dom'

import type { useDatosEmpresas } from './useDatosEmpresas'

// The tabs of "Empresas y prácticas" read the data loaded once by EmpresasLayout.
export function useEmpresas() {
    return useOutletContext<ReturnType<typeof useDatosEmpresas>>()
}
