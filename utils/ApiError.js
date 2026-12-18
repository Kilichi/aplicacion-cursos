// Error controlado con un código de estado HTTP asociado.
// Se usa en los servicios y controladores para distinguir errores de negocio
// (400, 404, 409...) de los errores internos no esperados (500).
class ApiError extends Error {
    constructor(status, message, details = undefined) {
        super(message)
        this.name = "ApiError"
        this.status = status
        if (details !== undefined) this.details = details
    }
}

module.exports = ApiError
