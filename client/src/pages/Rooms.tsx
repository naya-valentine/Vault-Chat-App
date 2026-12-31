import { useAuth } from "../context/AuthContext"
import { useNavigate } from 'react-router-dom'
import {useEffect, useState, useActionState} from 'react'
import chatGraphicArt from '../images/download.jpg'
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
            <div className='min-h-screen flex items-center justify-center p-4'>
                <div className='w-full max-w-xl border border-slate-800 rounded-md bg-slate-900 space-y-1 px-5 py-8'>
                    <h1 className='text-2xl font-bold text-blue-400'>Rooms</h1>
                    <p className='text-blue-200 font-bold '>Hello {user?.username}</p>
                    <div className='w-2/5 bg-blue-200 rounded-xl h-px'></div>
                    <button onClick={handleLogout} className='px-4 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold mt-2 rounded-md hover:cursor-pointer active:bg-blue-700 mb-5'> Logout </button>
                    {error && <p>{error}</p>}
                    <div className='w-full bg-slate-800 py-1 px-2 rounded-md mb-7'>
                        <p className='text-white font-bold mb-3'>Create your own room</p>
                        <form action={formAction} className='space-x-1'>
                            <label htmlFor='roomName' className='font-bold'>Room name:</label>
                            <input id='roomName' name='roomName' type='text' className='bg-slate-950 border rounded-3xl border-slate-700 text-white py-2 px-3'/>
                            <label htmlFor='isPublic' className='font-bold'>Public:</label>
                            <input id='isPublic' name='isPublic' type='checkbox' />
                            <button type='submit' disabled={isPending} className='w-full bg-blue-600 text-white rounded-xl hover:cursor-pointer hover:bg-blue-500 active:bg-blue-700 mt-2'>Create room</button>
                            {state.error && <p className='text-sm text-rose-400'>{state.error}</p>}
                        </form>
                    </div>
                    
                    {listLoading && <p>Loading rooms...</p>}
                    {listError && <p>{listError}</p>}
                    {joinError && <p>{joinError}</p>}
                    {!listLoading && !listError && rooms.length === 0 && <p>No rooms yet</p>}
                    {!listLoading && !listError && rooms.length > 0 && (
                        <ul className='grid grid-cols-1 sm:grid-cols-2 gap-4 items-center justify-center'>
                            {rooms.map((room)=>(
                                <li key={room.roomId} className='flex w-full bg-blue-800 py-3 px-5 rounded-md justify-center min-h-32 border border-white flex-col'>
                                    <div className='flex flex-row justify-between'>
                                        <p className='text-lg font-bold'>{room.roomName}</p> 
                                        {room.isMember === false && <button onClick={()=>handleJoin(room.roomId)} className='px-5 bg-white text-slate-900 rounded-xl hover:cursor-pointer active:bg-gray-500'>Join</button>}
                                        {room.isMember === true && <button onClick={()=>handleOpen(room.roomId)} className='px-5 bg-white text-slate-900 rounded-xl hover:cursor-pointer active:bg-gray-500'>Open</button>}
                                        
                                    </div>
                                    
                                    <div className='w-2/5 bg-blue-200 rounded-xl h-px mb-4'></div>
                                    <p><strong>Member(s):</strong> {room.memberCount} member{room.memberCount!==1? 's' :''}</p>
                                    <p><strong>Owner:</strong> {room.ownerUsername}</p>
                                    <img src={chatGraphicArt} alt='chat graphic art' className='w-full h-40 object-cover object-center rounded-lg mt-5'/>
                                    
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
           
        </>
    )
}