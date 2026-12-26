import { WebSocketServer, WebSocket } from 'ws'
import {parseCookie} from 'cookie'
import { isBlacklisted } from '../data/blacklist.js'
import jwt from 'jsonwebtoken'
import { findRoomById } from '../data/rooms.js'
import { addMessage } from '../data/messages.js'
import { findById } from '../data/users.js'
import crypto from 'node:crypto'

const send = (socket, obj) => socket.send(JSON.stringify(obj))
 
export function attachWebSocket(server) {
    const wss = new WebSocketServer({server, path:'/ws'})
    const rooms = new Map()
    function leaveCurrentRoom(socket) {
        const set = rooms.get(socket.currentRoomId)
        if (set) {
            set.delete(socket)
            if (set.size === 0) {
                rooms.delete(socket.currentRoomId)
            }
        }
        socket.currentRoomId = null
    }
    wss.on('connection', (socket, request)=>{
        const authenticated = (async()=>{
            const cookies = parseCookie(request.headers.cookie ?? '')
            const token = cookies.token
            if (!token) {
                socket.close(1008, 'Not authenticated')
                return
            }
            let payload
            try {
                payload = jwt.verify(token, process.env.JWT_SECRET)
            } catch {
                socket.close(1008, 'Not authenticated')
                return
            }
            
            if (await isBlacklisted(payload.jti)) {
                socket.close(1008, 'Not authenticated')
                return
            }
            socket.user = {userId: payload.userId, role: payload.role}
            console.log('user connected')
            return true
        }) ()
        
        socket.on('message', async (raw)=>{
            if (!(await authenticated)) {
                return 
            }
            console.log('received:', raw.toString())
            let message
            try {
                message = JSON.parse(raw.toString())
            } catch {
                return send(socket, { type: 'error', errorMessage: 'Invalid JSON' })
            }
            if (typeof message !== 'object' || message === null) {
                return send(socket, { type: 'error', errorMessage: 'Invalid JSON' })
            }
            try {
                 if (message.type==='joinRoom') {
                    if(typeof message.roomId !== 'string') {
                        return send(socket, { type: 'joinFailed', roomId: message.roomId, errorMessage: 'ROOM_NOT_FOUND' })
                    }
                    const room = await findRoomById(message.roomId)
                    if (!room) {
                        return send(socket, { type: 'joinFailed', roomId: message.roomId, errorMessage: 'ROOM_NOT_FOUND' })
                    }
                    if (!room.members.includes(socket.user.userId)) {
                        return send(socket, { type: 'joinFailed', roomId: message.roomId, errorMessage: 'NOT_A_MEMBER' })
                    }
                    if (socket.currentRoomId) {
                        leaveCurrentRoom(socket)
                    }
                    let set = rooms.get(message.roomId)
                    if (!set) {
                        set = new Set()
                        rooms.set(message.roomId, set)
                    }
                    set.add(socket)
                    socket.currentRoomId = message.roomId
                    send(socket, { type: 'roomJoined', roomId: message.roomId })
                 } else if (message.type === 'sendMessage') {
                    if(typeof message.roomId !== 'string' || typeof message.content !== 'string' || typeof message.tempId !=='string') {
                        return send(socket, { type: 'error', errorMessage: 'ROOM_NOT_FOUND' })
                    }
                    if (socket.currentRoomId !== message.roomId) {
                        return send(socket, { type: 'messageRejected', tempId: message.tempId, errorMessage: 'INVALID_MESSAGE' })
                    }
                    if (message.content.trim() === '' || message.content.length > 2000) {
                        return send(socket, { type: 'messageRejected', tempId: message.tempId, errorMessage: 'INVALID_MESSAGE' })
                    }
                    const room = await findRoomById(message.roomId)
                    if (!room) {
                        return send(socket, { type: 'messageRejected', tempId: message.tempId, errorMessage: 'ROOM_NOT_FOUND' })
                    }
                    if (!room.members.includes(socket.user.userId)) {
                        return send(socket, { type: 'messageRejected', tempId: message.tempId, errorMessage: 'NOT_A_MEMBER' })
                    }
                    const sender = await findById(socket.user.userId)
                    const saved = {
                        messageId: crypto.randomUUID(),
                        roomId: message.roomId,
                        senderId: socket.user.userId,
                        content:message.content.trim(),
                        createdAt: Date.now()
                    }
                    await addMessage(saved)
                    const set = rooms.get(message.roomId) 
                    if (!set) {
                        return send(socket, { type: 'messageRejected', tempId: message.tempId, errorMessage: 'ROOM_NOT_FOUND'})
                    }
                    for (const client of set) {
                        if (client.readyState === WebSocket.OPEN) {
                            send(client, {type: 'messagePosted', tempId: message.tempId, ...saved, senderUsername: sender?.username ?? 'unknown'})
                        }
                    }
                    
                 } else {
                    send(socket, { type: 'error', errorMessage: 'Unknown type' })
                 }
            } catch (err) {
                console.error(err)
                if (typeof message.tempId === 'string') {
                    send(socket, {type: 'messageRejected', tempId: message.tempId, errorMessage: 'SERVER_ERROR'})
                } else {
                    send(socket, {type: 'error', errorMessage: 'SERVER_ERROR'})
                }
            }
        })
        socket.on('close', ()=>{
            leaveCurrentRoom(socket)
            console.log('disconnected')
        })
    })
    return wss

}