import morgan from 'morgan'
import express from 'express'
import healthRouter from './routes/health.js'
import errorHandler from './middleware/error.js'

const app = express()

app.use(express.json())
app.use(morgan('dev'))

app.use('/health', healthRouter)
app.use('/slow', (req, res)=>{
    setTimeout(()=>{
        res.json({message:'done'})
    }, 7000)
})

app.use((req, res)=>{
    res.status(404).json({error: 'Path not found'})
})
app.use(errorHandler)


export default app 