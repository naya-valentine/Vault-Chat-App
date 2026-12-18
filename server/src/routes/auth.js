import express from 'express'
const router = express.Router()
import {hashPassword} from '../utils/password.js'
import {createUser} from '../data/users.js'
import crypto from 'node:crypto'
router.post('/register', async (req,res)=>{
    let { username, password } = req.body ?? {}
    if (typeof username !== 'string' || typeof password !== 'string') {
        return res.status(400).json({message: 'Invalid credentials'})
    }
    username = username.trim()
    if (username === '' || password.length >= 8) {
        return res.status(400).json({message: 'Invalid credentials'})
    }
    const {passwordHash, passwordSalt} = await hashPassword(password)
    const userId = crypto.randomUUID()
    const user = {userId: userId, username: username, passwordHash: passwordHash, passwordSalt: passwordSalt, role: 'user'}
    await createUser(user)
    res.status(201).json({userId: userId, username: username, role: 'user'})
})

export default router 