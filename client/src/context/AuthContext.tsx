import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react'

type User = {userId: string; username: string; role:'user'|'admin'}
type AuthValue = {
    user: User | null;
    loading: boolean; 
    setUser: (user: User | null) => void
}

const AuthContext = createContext<AuthValue | null> (null)
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    useEffect(()=>{
        async function loadUser(){
            try {
                const res = await fetch('/api/auth/me')
                if (res.ok) {
                    const data = await res.json()
                    setUser(data)
                } else {
                    setUser(null)
                }
            } catch {
                setUser(null)
            } finally {
                setLoading(false)
            }
            
        }
        loadUser()
    }, [])
    return (
        <AuthContext.Provider value = {{user, loading, setUser}}>
           {children}
        </AuthContext.Provider>
    )
}
export function useAuth() {
    const value = useContext(AuthContext)
    if (value === null) {
        throw new Error('useAuth must be used inside AuthProvider')
    }
    return value
}
