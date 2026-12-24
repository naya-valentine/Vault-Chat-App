import 'dotenv/config' //loads all your env variables so you can access it through process.env
import app from './app.js'
const PORT = process.env.PORT
import { attachWebSocket } from './ws/index.js'

const server = app.listen(PORT, ()=>{
    console.log(`App is listening in ${PORT}`)
}) 
const wss = attachWebSocket(server)

let shuttingDown = false

const shutdown = (signal) => {
    if (shuttingDown === true) {
        return
    }
    shuttingDown = true
    console.log(`Received signal ${signal}. Closing server gracefully...`)
    server.closeIdleConnections()
    const timer = setTimeout(()=>{
        console.error('Forced Shutdown After Timeout')
        process.exit(1)
    }, 15000)
    timer.unref()
    wss.clients.forEach((client) => client.close(1001, 'Server shutting down'))
    server.close((err)=> {
        clearTimeout(timer)
        if (err) {
            console.error('Error while shutting down')
            process.exit(1)
        }
        console.log('Server closed cleanly')
        process.exit(0)
    })
    
}
process.on('SIGINT', ()=> (shutdown('SIGINT')))
process.on('SIGTERM', ()=>(shutdown('SIGTERM')))