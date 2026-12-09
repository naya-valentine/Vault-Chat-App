import 'dotenv/config' //loads all your env variables so you can access it through process.env
import app from './app.js'
const PORT = process.env.PORT

const server = app.listen(PORT, ()=>{
    console.log(`App is listening in ${PORT}`)
})
