import fs from 'fs/promises'
import { readFile } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOMS_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'storage', 'rooms.json')
const readRoom = async (room) =>{
    try {
        const res = await fs.readFile(ROOMS_FILE, 'utf8')
        const data = await JSON.parse(res)
        return data
    } catch {
        if (err.code === 'ENOENT') {
            return []
        } else { 
            throw err
        }   
    }
}
const writeRooms = async (room) => {
    const text = JSON.stringify(room, null, 2)
    await fs.mkdir(path.dirname(USERS_FILE), { recursive: true })
    await fs.writeFile(USERS_FILE, text)
}
let queue = Promise.resolve()
const createRoom = (newRoom) =>{
    const job = queue.then(async ()=>{
        let rooms = await readRoom()
        const taken = rooms.find((room)=> room.roomId === newRoom.roomId)
        if (!taken) {
            rooms = [...rooms, newRoom]
            await writeRooms(rooms)
            return newRoom
        } 
        const err = new Error('Username taken')
        err.status = 409
        throw err
    })
    queue = job.catch(()=>{})
    return newRoom
}
const findRoomById = async (roomId) =>{
    const rooms = await readRoom()
    const found = rooms.find((room)=> room.roomId === roomId)
    return found
}
const listRooms = (search) =>{
    
}
const addMember = (roomId, userId) =>{
    
}
