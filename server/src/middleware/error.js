export default function errorHandling(err, res, res, next) {
    const errorMessage = 'Something went wrong'
    res.send(errorMessage)
    next()
}