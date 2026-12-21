
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth()
    if (loading === true) {
        return (
            <p>Loading...</p>
        )
    }
    if (user === null) {
        return <Navigate to="/login" replace />
    } else {
        return <>{children}</>
    }
}