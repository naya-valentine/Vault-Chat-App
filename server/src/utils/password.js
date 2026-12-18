import crypto from 'node:crypto'
import { promisify } from 'node:util'
const scryptConfig = {N: 2**14, r: 8, p: 1}

const scryptAsync = promisify(crypto.scrypt)

export const hashPassword = async (password) => {
    const salt = crypto.randomBytes(16)
    const derivedKey = await scryptAsync(password, salt, 64, scryptConfig) 
    const userEntity = {passwordSalt: salt.toString('hex'), passwordHash: derivedKey.toString('hex')}
    return userEntity
}

export const verifyPassword = async (password, passwordHash, passwordSalt) => { 
    const salt = Buffer.from(passwordSalt, 'hex')
    const stored = Buffer.from(passwordHash, 'hex')
    const calculatedKey = await scryptAsync (password, salt, 64, scryptConfig)
    const correct = crypto.timingSafeEqual(calculatedKey, stored)
    return correct 
}