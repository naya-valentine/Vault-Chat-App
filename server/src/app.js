import morgan from 'morgan'
import express from 'express'
import healthRouter from './routes/health.js'
import errorHandler from './middleware/error.js'

const app = express()

app.use(express.json())
app.use(morgan('dev'))

app.use('/health', healthRouter)

if () {
    app.use(errorHandler)
    
}


export default app 