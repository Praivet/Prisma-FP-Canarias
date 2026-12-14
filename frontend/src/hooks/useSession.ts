import { useEffect, useState } from 'react'

import { getSession, SESSION_EVENT } from '../services/session'

// Current session, updated when saveSession/clearSession fire SESSION_EVENT (login, logout, expired token).
export function useSession() {
    const [session, setSession] = useState(getSession())

    useEffect(() => {
        const update = () => setSession(getSession())
        window.addEventListener(SESSION_EVENT, update)
        return () => window.removeEventListener(SESSION_EVENT, update)
    }, [])

    return session
}
