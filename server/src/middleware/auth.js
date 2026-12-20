import jwt from 'jsonwebtoken'
import { isBlacklisted } from '../data/blacklist.js'
const secretKey = process.env.JWT_SECRET
export default async function requireAuth (req, res, next) {
    const token = req.cookies.token
    if (!token){
        return res.status(401).json({error: 'No token'})
    }
    let verified 
    try {
        verified = jwt.verify(token, secretKey)
        req.user = {userId: verified.userId, role: verified.role}
        
    } catch(err) {
        return res.status(401).json({error: 'Not authenticated'})
    }
    if (await isBlacklisted(verified.jti)) {
        return res.status(401).json({error: 'Not authenticated'})
    }
    next()
}