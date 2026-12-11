export default function errorHandler(err, req, res, next) {
    console.error(err.stack)
    const status = err.status || err.statusCode || 500
    const message = status === 500 ? 
    'Internal Server Error' 
    : 'Something went wrong'
    res.status(status).json({error: message})
}