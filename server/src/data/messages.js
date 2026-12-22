import fs from 'fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const MESSAGES_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'storage', 'messages.json')

async function readMessages() {
    try {   
        const messages = await fs.readFile(MESSAGES_FILE, 'utf8')
        const data = JSON.parse(text)
        return data
    } catch (err) {
        if (err.code === 'ENOENT') {
            return []
        } else {
            throw err
        }
    }
}
async function writeMessages(message) {
    const text = JSON.stringify(message, null, 2)
    await fs.mkdir(path.dirname(MESSAGES_FILE), {recursive: true})
    await fs.writeFile(MESSAGES_FILE, text)
}
let queue = Promise.resolve()
export function addMessages(message) {
    const job = queue.then(
        async ()=>{
            let messages = await readMessages()
            messages.push(message)
            await writeMessages(messages)
            return message
        })
    queue = job.catch(()=>{})
    return job
}

export async function listMessages(roomId, limit) {
    const messages = await readMessages()
    let inRoom = messages.filter((message)=>message.roomId === roomId)
    inRoom = inRoom.slice(-limit)
    return inRoom

}
