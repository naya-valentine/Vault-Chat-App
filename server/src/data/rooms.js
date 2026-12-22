import fs from 'fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOMS_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'storage', 'rooms.json')
const readRooms = async () =>{
    try {
        const res = await fs.readFile(ROOMS_FILE, 'utf8')
        const data = JSON.parse(res)
        return data
    } catch (err) {
        if (err.code === 'ENOENT') {
            return []
        } else { 
            throw err
        }   
    }
}
const writeRooms = async (rooms) => {
    const text = JSON.stringify(rooms, null, 2)
    await fs.mkdir(path.dirname(ROOMS_FILE), { recursive: true })
    await fs.writeFile(ROOMS_FILE, text)
}
let queue = Promise.resolve()
export const createRoom = (newRoom) =>{
    const job = queue.then(async ()=>{
        let rooms = await readRooms()
        const taken = rooms.find((room)=> room.roomName.toLowerCase() === newRoom.roomName.toLowerCase())
        if (!taken) {
            rooms = [...rooms, newRoom]
            await writeRooms(rooms)
            return newRoom
        } 
        const err = new Error('Room name taken')
        err.status = 409
        throw err
    })
    queue = job.catch(()=>{})
    return job
}
export const findRoomById = async (roomId) =>{
    const rooms = await readRooms()
    const found = rooms.find((room)=> room.roomId === roomId)
    return found
}
export const listRooms = async (search) =>{
    const rooms = await readRooms()
    const lookedUp = rooms.filter((room)=> room.roomName.toLowerCase().includes(search.toLowerCase()))
    return lookedUp
}
export const addMember = (roomId, userId) =>{
    const job = queue.then(async ()=>{
        const rooms = await readRooms()
        const room = rooms.find((room)=>room.roomId === roomId)
        if (!room) {
            return undefined
        }
        if (!room.members.includes(userId)) {
            room.members.push(userId)
            await writeRooms(rooms)
        }
        return room
    })
    queue = job.catch(()=>{})
    return job
}
