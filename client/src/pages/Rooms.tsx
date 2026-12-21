import { useAuth } from "../context/AuthContext"
import { useNavigate } from 'react-router-dom'
import {useState} from 'react'
export default function Rooms() {
    const { user, loading, setUser } = useAuth()
    const navigate = useNavigate()
    const [error, setError] = useState<string|null>(null)
    async function handleClick() {
        setError(null)
        try {
            const res = await fetch('/api/auth/logout', { method: 'POST' })
            if (!res.ok) {
                setError('Logging out failed')
                return
            }   
            setUser(null)
            navigate('/login', {replace: true})
        } catch {
            setError('Logging out failed')
        }
    }
    return(
        <>
            <h1>Rooms</h1>
            <p>Hello {user?.username}</p>
            <button onClick={handleClick} > Logout </button>
            {error && <p>{error}</p>}
        </>
    )
}