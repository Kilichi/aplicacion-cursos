// Envuelve un controlador asíncrono para reenviar cualquier error o promesa
// rechazada al middleware central de errores de Express.
const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next)

module.exports = asyncHandler
