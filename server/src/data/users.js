import fs from 'fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const USERS_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'storage', 'users.json')
export const  readUsers = async () =>{
    try {
        const res = await fs.readFile(USERS_FILE, 'utf8')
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

export const writeUsers = async (users) => {
    const text = JSON.stringify(users, null, 2)
    await fs.mkdir(path.dirname(USERS_FILE), { recursive: true })
    await fs.writeFile(USERS_FILE, text)
}

export const findByUsername = async (username) => {
    if (username === undefined) {
        return 
    }
    const users = await readUsers()
    const found = users.find((user) => user.username.toLowerCase() === username.toLowerCase())
    return found
}

export const findById = async (userId) => {
    const users = await readUsers()
    const found = users.find((user)=>user.userId === userId)
    return found
}
let queue = Promise.resolve()
export const createUser = (newUser) => {
    const job = queue.then(async ()=> {
        let users = await readUsers()
        const taken = users.find((user)=> user.username.toLowerCase() === newUser.username.toLowerCase())
        if (taken) {
            const err = new Error('Username taken')
            err.status = 409
            throw err
        }
        users.push(newUser)
        await writeUsers(users)
        return newUser
    })
    queue = job.catch(()=>{})
    return job
}