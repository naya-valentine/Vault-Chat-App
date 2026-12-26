
import { useEffect, useRef, useCallback } from 'react'

export function useWebSocket(roomId: string | undefined, onEvent: (event: any)=>void) {
    const socketRef = useRef<WebSocket | null>(null)
    const onEventRef = useRef(onEvent)
    useEffect(()=>{
        if (!roomId) return
        const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
        const url = `${protocol}//${location.host}/ws`
        const socket = new WebSocket(url); socketRef.current = socket
        socket.onopen = ()=>{
            socket.send(JSON.stringify({type: 'joinRoom', roomId: roomId}))
        }
        socket.onmessage = (e)=> {
            const event = JSON.parse(e.data)
            onEventRef.current(event)
        }
        socket.onclose = (e) => console.log('socket closed', e.code, e.reason)
        socket.onerror = () => console.log('error occured')
        return ()=> socket.close()   
    }, [roomId])

    const send = useCallback((obj: object) =>{
        const socket = socketRef.current  
        if (socket && socket.readyState===WebSocket.OPEN) {
            socket.send(JSON.stringify(obj))
        } else {
            console.log('send skipped, readyState', socketRef.current?.readyState)
        }
    }, [])
    return { send }
}
