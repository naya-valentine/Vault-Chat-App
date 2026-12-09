import morgan from 'morgan'
import express from 'express'
import healthRouter from './routes/health.js'

const app = express()
app.get('/health', (req, res)=>{
    res.status(200).json({message: 'ok'})
})