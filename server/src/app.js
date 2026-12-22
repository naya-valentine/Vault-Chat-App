import morgan from 'morgan'
import express from 'express'
import healthRouter from './routes/health.js'
import authRouter from './routes/auth.js'
import roomsRouter from './routes/rooms.js'
import errorHandler from './middleware/error.js'
import cookieParser from 'cookie-parser'

const app = express()

app.use(express.json())
app.use(morgan('dev'))
app.use(cookieParser())

app.use('/health', healthRouter)
app.use('/auth', authRouter)
app.use('/rooms', roomsRouter)

app.use((req, res)=>{
    res.status(404).json({error: 'Path not found'})
})
app.use(errorHandler)


export default app 