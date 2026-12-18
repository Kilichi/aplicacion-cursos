const EnrollmentService = require("../services/enrollment.service")
const ApiError = require("../utils/ApiError")

// Controladores CSR (Client-Side Rendering): siempre responden en JSON.

// GET /api/v2/enrollment --> listado de matrículas (con populate)
exports.findAllEnrollments = async (req, res) => {
    const matriculas = await EnrollmentService.getAll()
    res.status(200).json(matriculas)
}

// GET /api/v2/enrollment/:id --> detalle de una matrícula (con populate)
exports.findEnrollmentById = async (req, res) => {
    const matricula = await EnrollmentService.getById(req.params.id)
    if (!matricula) throw new ApiError(404, "Matrícula no encontrada")
    res.status(200).json(matricula)
}

// POST /api/v2/enrollment --> crear matrícula
exports.createEnrollment = async (req, res) => {
    const matricula = await EnrollmentService.create(req.body)
    res.status(201).location(`${req.baseUrl}/${matricula._id}`).json(matricula)
}

// PATCH /api/v2/enrollment/:id --> actualizar parcialmente una matrícula
exports.editEnrollment = async (req, res) => {
    const matricula = await EnrollmentService.update(req.params.id, req.body)
    if (!matricula) throw new ApiError(404, "Matrícula no encontrada")
    res.status(200).json(matricula)
}

// DELETE /api/v2/enrollment/:id --> eliminar una matrícula
exports.deleteEnrollment = async (req, res) => {
    const matricula = await EnrollmentService.remove(req.params.id)
    if (!matricula) throw new ApiError(404, "Matrícula no encontrada")
    res.status(200).json({ message: "Matrícula eliminada correctamente" })
}
