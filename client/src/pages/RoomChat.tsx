import { useState, useActionState, useEffect } from 'react'
import {useParams} from 'react-router-dom'
type FormState = {
    error: null | string
}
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
    const [state, formAction, isPending] = useActionState(
        async(_prev: FormState, formData: FormData):Promise<FormState>=>{

        }, {error: 'Cannot send message'}
    )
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
            <form action={formAction}>
                <label htmlFor='chat'>Chat:</label>
                <input type='text' id='chat'></input>
            </form>
            {error && <p>{error}</p>}
        </>
    )
}
