import crypto from 'node:crypto'
import express from 'express'
import {listRooms, findRoomById, createRoom, addMember} from '../data/rooms.js'
import { findById } from '../data/users.js'
import requireAuth from '../middleware/auth.js'
import { listMessages } from '../data/messages.js'
const router = express.Router()
const formMessages = (message, usernames) =>{
    return {
        messageId: message.messageId,
        roomId: message.roomId,
        senderId: message.senderId,
        senderUsername: usernames.get(message.senderId),
        content: message.content,
        createdAt: message.createdAt
    }
}
const toPublicRoom = async (room, userId) =>{
    const owner = await findById(room.ownerId)
    return {
        roomId: room.roomId,
        roomName: room.roomName,
        isPublic: room.isPublic,
        memberCount: room.members.length,
        ownerUsername: owner? owner.username : 'unknown',
        isMember: room.members.includes(userId)
    }
}
router.get('/', requireAuth, async (req, res)=>{
    const search = req.query.search ?? ''
    if (typeof search !== 'string') {
        return res.status(400).json({ error: 'Error occured' })
    }
    const rooms = await listRooms(search)
    const shaped = await Promise.all(rooms.map((room)=>toPublicRoom(room, req.user.userId)))
    return res.json(shaped)
})

router.post('/', requireAuth, async (req, res)=>{
    let { roomName, isPublic } = req.body ?? {}
    if (typeof roomName !== 'string' || typeof isPublic !== 'boolean') {
        return res.status(400).json({ error: 'Please put valid data' })
    }
    roomName = roomName.trim()
    if (roomName ==='') {
        return res.status(400).json({ error: 'Please put valid data' })
    }
    const roomId = crypto.randomUUID()
    const ownerId = req.user.userId
    const members = [ownerId]
    const createdAt = Date.now()
    const newRoom = {roomId, ownerId, members, createdAt, roomName, isPublic}
    await createRoom(newRoom)
    return res.status(201).json(await toPublicRoom(newRoom, req.user.userId))
})

router.post('/:roomId/join', requireAuth, async (req, res)=>{
    const roomId = req.params.roomId
    const userId = req.user.userId
    const room = await findRoomById(roomId)
    if (!room) {
        return res.status(404).json({ error: 'Room not found' })
    }
    if(room.isPublic === false && !room.members.includes(userId)) {
        return res.status(403).json({error: 'This room is private. Request access'})
    }
    const updated = await addMember(roomId,  userId)
    return res.status(200).json(await toPublicRoom(updated, req.user.userId))
})

router.get('/:roomId/messages', requireAuth, async (req, res)=>{
    const roomId = req.params.roomId
    const limit = Number(req.query.limit ?? 50)
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return res.status(400).json({error: 'Invalid limit'})
    }
    const room = await findRoomById(roomId)
    if (!room) {
        return res.status(404).json({error:'Room not found'})
    }
    if (!room.members.includes(req.user.userId)) {
        return res.status(403).json({error: 'Not a member of this room'})
    }
    let messages = await listMessages(roomId, limit)
    const senderIds = [...new Set(messages.map((message)=> message.senderId))]
    const users = await Promise.all(senderIds.map((id)=>findById(id)))
    const usernames = new Map(users.filter(Boolean).map((user)=>[user.userId, user.username]))
    messages = messages.map((message)=>formMessages(message, usernames))
    return res.status(200).json(messages)
})

export default router