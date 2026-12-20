import express from 'express'
const router = express.Router()
import {hashPassword, verifyPassword} from '../utils/password.js'
import {createUser, findById, findByUsername} from '../data/users.js'
import requireAuth from '../middleware/auth.js'
import {addToBlacklist} from '../data/blacklist.js'
import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
const secretKey = process.env.JWT_SECRET
const env = process.env.NODE_ENV
const expire = 60*60
const cookieConfig = {
        httpOnly: true, 
        sameSite: 'strict',
        secure: env !== 'development'
    }

if (!secretKey) {
    throw new Error('JWT_SECRET is missing. Set it in .env')
}

router.post('/register', async (req,res)=>{
    let { username, password } = req.body ?? {}
    if (typeof username !== 'string' || typeof password !== 'string') {
        return res.status(400).json({error: 'Invalid credentials'})
    }
    username = username.trim()
    if (username === '' || password.length < 8) {
        return res.status(400).json({error: 'Invalid credentials'})
    }
    const {passwordHash, passwordSalt} = await hashPassword(password)
    const userId = crypto.randomUUID()
    const user = {userId, username, passwordHash, passwordSalt, role: 'user'}
    await createUser(user)
    res.status(201).json({userId, username, role: 'user'})
})
router.post('/login', async(req, res)=>{
    let {username, password} = req.body ?? {}
    if(typeof username !== 'string' || typeof password !== 'string') {
        return res.status(400).json({error: 'Please insert username & password'})
    }
    if (username === '' || password === ''){
        return res.status(400).json({error: 'Please insert username & password'})
    }
    const user = await findByUsername(username)
    if (!user) {
        return res.status(401).json({error: 'Incorrect username or password'})
    }
    const ok = await verifyPassword(password, user.passwordHash, user.passwordSalt)
    if (!ok) {
        return res.status(401).json({error: 'Incorrect username or password'})
    }
    const token = jwt.sign({userId:user.userId, role: user.role}, secretKey, {expiresIn: expire, jwtid: crypto.randomUUID()})
    res.cookie('token', token, {...cookieConfig, maxAge: expire*1000})
    res.status(200).json({userId: user.userId, username: user.username, role: user.role})
})
router.get('/me', requireAuth, async (req, res)=>{
    const userId = req.user.userId
    const user = await findById(userId)
    if (!user){
        return res.status(401).json({error: 'Not authenticated'})
    }
    res.status(200).json({userId: user.userId, username: user.username, role: user.role})
})
router.post('/logout', async (req, res)=>{
    const token = req.cookies.token
    let payload = null
    if (token) {
        try {
            payload = jwt.verify(token, secretKey)
        } catch {
            payload = null
        }
    }
    if (payload) {
        await addToBlacklist(payload.jti, payload.exp)
    }
    res.clearCookie('token', cookieConfig)
    res.status(204).end()
})

export default router 