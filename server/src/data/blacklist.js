import fs from 'fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const BLACKLIST_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'storage', 'blacklist.json')
const readBlacklist = async () => {
    try {
        const res = await fs.readFile(BLACKLIST_FILE, 'utf8')
        const data = JSON.parse(res)
        return data 
    } catch(err) {
        if (err.code === 'ENOENT') {
            return []
        } else {
            throw err
        }
    }
}
const writeBlacklist = async(tokens) => {
    const text = JSON.stringify(tokens, null, 2)
    await fs.mkdir(path.dirname(BLACKLIST_FILE), {recursive: true})
    await fs.writeFile(BLACKLIST_FILE, text)
}
export const isBlacklisted = async(jti) => {
    const tokens = await readBlacklist()
    return tokens.some((token)=> token.jti === jti)
}
let queue = Promise.resolve()
export const addToBlacklist = (jti, exp) => {
    const job = queue.then(async()=>{
        let tokens = await readBlacklist()
        const now = Date.now()/1000
        tokens = tokens.filter((token) => token.exp > now)
        const blacklisted = tokens.find((token)=>token.jti === jti)
        if (blacklisted) {
            return 
        }
        tokens.push({jti, exp})
        await writeBlacklist(tokens)
        return ({jti, exp})
    })
    queue = job.catch(()=>{})
    return job
}