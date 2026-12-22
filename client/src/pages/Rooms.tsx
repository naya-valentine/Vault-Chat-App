import { useAuth } from "../context/AuthContext"
import { useNavigate } from 'react-router-dom'
import {useEffect, useState, useActionState} from 'react'
type Room = {
    roomId: string, 
    roomName: string,
    isPublic: boolean, 
    memberCount: number,
    ownerUsername: string,
    isMember: boolean
} 
type FormState = { error: string | null }

export default function Rooms() {
    const { user, setUser } = useAuth()
    const navigate = useNavigate()
    const [error, setError] = useState<string|null>(null)
    const [rooms, setRooms] = useState<Room[]>([])
    const [listLoading, setListLoading] = useState<boolean>(true)
    const [listError, setListError] = useState<string | null>(null)
    const [joinError, setJoinError] = useState<string | null>(null)
    async function handleJoin(roomId: string) {
        setJoinError(null)
        try {
            const res = await fetch(`/api/rooms/${roomId}/join`, {method: 'POST'})
            const data = await res.json()
            if (!res.ok) {
                setJoinError(data.error)
                return
            }
            setRooms((prev)=> prev.map((r)=>(r.roomId === roomId ? data : r)))
            navigate(`/rooms/${roomId}`)
        } catch {
            setJoinError('Could not reach server')
        }
    }
    async function handleOpen(roomId: string) {
        navigate(`/rooms/${roomId}`)
    }
    async function handleLogout() {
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
    useEffect(()=>{
        async function loadRooms() {
            try {
                const res = await fetch('/api/rooms')
                if (res.ok) {
                    const data = await res.json()
                    setRooms(data)
                } else {
                    setListError('Could not load rooms')
                }
            } catch {
                setListError('Could not reach the server')
            } finally {
                setListLoading(false)
            }
        }
        loadRooms() 
    }, [])
    const [state, formAction, isPending] = useActionState(
        async (_prev: FormState, formData: FormData):Promise<FormState> => {
            try {
                const roomName = String(formData.get('roomName'))
                const isPublic = (formData.get('isPublic')==='on')

                const res = await fetch('/api/rooms', {method: 'POST', headers: {'Content-Type':'application/json'}, body:JSON.stringify({roomName, isPublic})})
                const data = await res.json()
                if (!res.ok) {
                    return {error: data.error}
                }
                setRooms((prev)=>[...prev, data])
                return {error: null}
            } catch {
                return {error: 'Could not reach the server'}
            }
        }, {error: null}
    )
    return(
        <>
            <h1>Rooms</h1>
            <p>Hello {user?.username}</p>
            <button onClick={handleLogout} > Logout </button>
            {error && <p>{error}</p>}
            <form action={formAction}>
                <label htmlFor='roomName'>Room name:</label>
                <input id='roomName' name='roomName' type='text' />
                <label htmlFor='isPublic'>Public:</label>
                <input id='isPublic' name='isPublic' type='checkbox' />
                <button type='submit' disabled={isPending}>Create room</button>
                {state.error && <p>{state.error}</p>}
            </form>
            {listLoading && <p>Loading rooms...</p>}
            {listError && <p>{listError}</p>}
            {joinError && <p>{joinError}</p>}
            {!listLoading && !listError && rooms.length === 0 && <p>No rooms yet</p>}
            {!listLoading && !listError && rooms.length > 0 && (
                <ul>
                    {rooms.map((room)=>(
                        <li key={room.roomId}>
                            {room.roomName} ({room.memberCount} member{room.memberCount!==1? 's' :''}, owner: {room.ownerUsername})
                            {room.isMember === false && <button onClick={()=>handleJoin(room.roomId)}>Join the room</button>}
                            {room.isMember === true && <button onClick={()=>handleOpen(room.roomId)}>Open the room</button>}
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}