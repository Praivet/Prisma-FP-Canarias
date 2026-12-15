import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from 'react-router-dom'

import App from './App.tsx'
import { aplicarPreferencias, leerPreferencias } from './config/preferencias'

import './styles/global.css';

// Browser-console helpers (window.prisma), only while developing.
if (import.meta.env.DEV) void import('./devConsole')

// Text size, contrast and animations saved in Configuración, before the first paint.
aplicarPreferencias(leerPreferencias())

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </StrictMode>,
)