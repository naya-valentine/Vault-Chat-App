import 'dotenv/config' //loads all your env variables so you can access it through process.env
const PORT = process.env.PORT

app.listen(PORT, ()=>{
    console.log('App is listening')
})