import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import RutaProtegida from './components/layout/RutaProtegida'
import { areas, inicioDe } from './config/areas'
import LoginPage from './features/auth/pages/LoginPage'
import ContratacionesPage from './features/companies/pages/ContratacionesPage'
import EmpresasLayout from './features/companies/pages/EmpresasLayout'
import EmpresasListaPage from './features/companies/pages/EmpresasListaPage'
import MiAreaLayout from './features/consents/pages/MiAreaLayout'
import MiAreaResumenPage from './features/consents/pages/MiAreaResumenPage'
import MiConsentimientoPage from './features/consents/pages/MiConsentimientoPage'
import MiEncuestaPage from './features/consents/pages/MiEncuestaPage'
import EmpresasResumenPage from './features/companies/pages/EmpresasResumenPage'
import PracticasPage from './features/companies/pages/PracticasPage'
import ConfiguracionPage from './features/home/pages/ConfiguracionPage'
import AdminLayout from './features/admin/pages/AdminLayout'
import { AdminAuditoriaPage, AdminCentrosPage, AdminConsentimientosPage, AdminResumenPage, AdminRolesPage } from './features/admin/pages/AdminPages'
import NuevaContrasenaPage from './features/auth/pages/NuevaContrasenaPage'
import RecuperarPage from './features/auth/pages/RecuperarPage'
import HomePage from './features/home/pages/HomePage'
import IndicadoresLayout from './features/reports/pages/IndicadoresLayout'
import IndicadoresPage from './features/reports/pages/IndicadoresPage'
import InformesPage from './features/reports/pages/InformesPage'
import AlumnadoLayout from './features/students/pages/AlumnadoLayout'
import AlumnadoListaPage from './features/students/pages/AlumnadoListaPage'
import ExperienciasAlumnoPage from './features/students/pages/ExperienciasAlumnoPage'
import FichaAlumnoPage from './features/students/pages/FichaAlumnoPage'
import NotificacionesPage from './features/home/pages/NotificacionesPage'
import PerfilPage from './features/home/pages/PerfilPage'
import EncuestasLayout from './features/surveys/pages/EncuestasLayout'
import EncuestasResumenPage from './features/surveys/pages/EncuestasResumenPage'
import InvitacionesPage from './features/surveys/pages/InvitacionesPage'
import ResultadosPage from './features/surveys/pages/ResultadosPage'
import { useSession } from './hooks/useSession'

// Roles allowed in an area, taken from config/areas.ts so the menu and the routes never disagree.
function rolesDe(to: string) {
    return areas.find((area) => area.to === to)?.roles
}

// The login is only for visitors: with a session, go back to where the user was going (or to the home).
function SoloVisitantes() {
    const session = useSession()
    const location = useLocation()
    if (!session) return <LoginPage />
    const destino = (location.state as { from?: string } | null)?.from ?? inicioDe(session.roles)
    return <Navigate to={destino} replace />
}

// Unknown URLs: to the first page of the user (RutaProtegida sends visitors to the login).
function Raiz() {
    const session = useSession()
    return <Navigate to={session ? inicioDe(session.roles) : '/login'} replace />
}

function App() {
    return (
        <Routes>
            <Route path="/login" element={<SoloVisitantes />} />
            <Route path="/recuperar" element={<RecuperarPage />} />
            <Route path="/recuperar/nueva" element={<NuevaContrasenaPage />} />

            <Route path="/inicio" element={<RutaProtegida roles={rolesDe('/inicio')}><HomePage /></RutaProtegida>} />
            <Route path="/inicio/perfil" element={<RutaProtegida roles={rolesDe('/inicio')}><PerfilPage /></RutaProtegida>} />
            <Route path="/inicio/notificaciones" element={<RutaProtegida roles={rolesDe('/inicio')}><NotificacionesPage /></RutaProtegida>} />
            <Route path="/inicio/configuracion" element={<RutaProtegida roles={rolesDe('/inicio')}><ConfiguracionPage /></RutaProtegida>} />

            <Route path="/mi-area" element={<RutaProtegida roles={rolesDe('/mi-area')}><MiAreaLayout /></RutaProtegida>}>
                <Route index element={<MiAreaResumenPage />} />
                <Route path="consentimiento" element={<MiConsentimientoPage />} />
                <Route path="encuesta" element={<MiEncuestaPage />} />
            </Route>
            <Route path="/alumnado" element={<RutaProtegida roles={rolesDe('/alumnado')}><AlumnadoLayout /></RutaProtegida>}>
                <Route index element={<AlumnadoListaPage />} />
                <Route path=":id" element={<FichaAlumnoPage />} />
                <Route path=":id/experiencias" element={<ExperienciasAlumnoPage />} />
            </Route>
            <Route path="/empresas" element={<RutaProtegida roles={rolesDe('/empresas')}><EmpresasLayout /></RutaProtegida>}>
                <Route index element={<EmpresasResumenPage />} />
                <Route path="empresas" element={<EmpresasListaPage />} />
                <Route path="practicas" element={<PracticasPage />} />
                <Route path="contrataciones" element={<ContratacionesPage />} />
            </Route>
            <Route path="/encuestas" element={<RutaProtegida roles={rolesDe('/encuestas')}><EncuestasLayout /></RutaProtegida>}>
                <Route index element={<EncuestasResumenPage />} />
                <Route path="invitaciones" element={<InvitacionesPage />} />
                <Route path="resultados" element={<ResultadosPage />} />
            </Route>

            <Route path="/indicadores" element={<RutaProtegida roles={rolesDe('/indicadores')}><IndicadoresLayout /></RutaProtegida>}>
                <Route index element={<IndicadoresPage />} />
                <Route path="informes" element={<InformesPage />} />
            </Route>
            <Route path="/administracion" element={<RutaProtegida roles={rolesDe('/administracion')}><AdminLayout /></RutaProtegida>}>
                <Route index element={<AdminResumenPage />} />
                <Route path="roles" element={<AdminRolesPage />} />
                <Route path="centros" element={<AdminCentrosPage />} />
                <Route path="consentimientos" element={<AdminConsentimientosPage />} />
                <Route path="auditoria" element={<AdminAuditoriaPage />} />
            </Route>
            <Route path="*" element={<Raiz />} />
        </Routes>
    )
}

export default App
