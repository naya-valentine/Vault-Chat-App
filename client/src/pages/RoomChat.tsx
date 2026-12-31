import { useState, useEffect } from 'react'
import {useParams} from 'react-router-dom'
import { useWebSocket } from '../hooks/useWebSocket'
import { useAuth } from "../context/AuthContext"
import Header from '../components/Header'
type Message = {
    messageId: string, 
    roomId: string, 
    senderId: string, 
    senderUsername: string, 
    content: string, 
    createdAt: number
}
export default function RoomChat() {
    const {roomId} = useParams()
    const [messages, setMessages] = useState<Message []>([])
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState<boolean>(false) 
    const [text, setText] = useState<string>('')
    const { user } = useAuth()
    const { send } = useWebSocket(roomId, (event)=> {
        console.log('event: ', event)
        if (event.type === 'messagePosted') {
            setMessages((prev)=> prev.some((m)=>m.messageId===event.messageId) ? prev : [...prev, event])
        }
        if (event.type === 'messageRejected' || event.type === 'error' || event.type === 'joinFailed') {
            console.log(event)
        }
    })
    useEffect(()=>{
        if (!roomId) {
            return 
        }
        async function loadMessages() {
            setLoading(true)
            setError(null)
            try {
                const res = await fetch(`/api/rooms/${roomId}/messages?limit=50`)
                if (!res.ok) {
                    return setError('Failed to load messages')
                }
                const data = await res.json()
                setMessages(data)
            } catch {
                return setError('Failed to load messages')
            } finally {
                setLoading(false)
            }
        }
        loadMessages()

    }, [roomId])
    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const content = text.trim()
        if (!content) {
            return
        }
        send({
            type:'sendMessage',
            roomId,
            content, 
            tempId: crypto.randomUUID()
        })
        setText('')
    }
    return (
        <>
            <Header />
            <ul className='space-y-2 flex flex-col p-5'>
                {messages.map((m)=> {
                    const isOwnMessage = m.senderUsername === user?.username
                    return (
                        <li key={m.messageId} className={`max-w-[50%] rounded-lg px-3 py-2 ${
                            isOwnMessage 
                            ? 'self-end bg-blue-600 text-white text-right' 
                            : 'self-start bg-slate-200 text-slate-900 text-left'
                        }`}
                        >
                            <strong>{m.senderUsername}:</strong> {m.content}
                        </li>
                    )
                }
                )}
            </ul>
            <form onSubmit ={handleSubmit} className='w-full mb-10'>
                <input className='bg-slate-800 rounded-2xl w-4/5 py-2 px-3 ml-5 mr-2'value={text} onChange={(e)=>setText(e.target.value)} placeholder='Type a message'/>
                <button className='bg-blue-800 px-5 py-2 rounded-3xl hover:bg-blue-900 hover:cursor-pointer' type='submit'>Send</button>
            </form>
            {loading && <p>Loading...</p>}
            {error && <p>{error}</p>}
        </>
    )
}
