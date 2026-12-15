import TarjetaInformes from '../components/TarjetaInformes'
import { useIndicadores } from '../hooks/useIndicadores'

// "Informes" tab: only the reports of the chosen period and cycle.
function InformesPage() {
    const { resumen } = useIndicadores()
    if (!resumen) return null
    return <TarjetaInformes informes={resumen.informes} periodo={resumen.nombreCurso} />
}

export default InformesPage
