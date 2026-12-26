import { useState, useEffect } from 'react'
import {useParams} from 'react-router-dom'
import { useWebSocket } from '../hooks/useWebSocket'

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
            <h1>Chat</h1>
            <ul>
                {messages.map((m)=> 
                    <li key={m.messageId}>
                        <strong>{m.senderUsername}:</strong> {m.content}
                    </li>

                )}
            </ul>
            <form onSubmit ={handleSubmit}>
                <input value={text} onChange={(e)=>setText(e.target.value)} placeholder='Type a message'/>
                <button type='submit'>Send</button>
            </form>
            {loading && <p>Loading...</p>}
            {error && <p>{error}</p>}
        </>
    )
}
