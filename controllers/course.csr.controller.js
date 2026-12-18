const CourseService = require("../services/course.service")
const ApiError = require("../utils/ApiError")

// Controladores CSR (Client-Side Rendering): siempre responden en JSON.

// GET /api/v2/course --> listado de cursos
exports.findAllCourses = async (req, res) => {
    const cursos = await CourseService.getAll()
    res.status(200).json(cursos)
}

// GET /api/v2/course/:id --> detalle de un curso
exports.findCourseById = async (req, res) => {
    const curso = await CourseService.getById(req.params.id)
    if (!curso) throw new ApiError(404, "Curso no encontrado")
    res.status(200).json(curso)
}

// POST /api/v2/course --> crear curso
exports.createCourse = async (req, res) => {
    const curso = await CourseService.create(req.body)
    res.status(201).location(`${req.baseUrl}/${curso._id}`).json(curso)
}

// PATCH /api/v2/course/:id --> actualizar parcialmente un curso
exports.editCourse = async (req, res) => {
    const curso = await CourseService.update(req.params.id, req.body)
    if (!curso) throw new ApiError(404, "Curso no encontrado")
    res.status(200).json(curso)
}

// DELETE /api/v2/course/:id --> eliminar un curso
exports.deleteCourse = async (req, res) => {
    const curso = await CourseService.remove(req.params.id)
    if (!curso) throw new ApiError(404, "Curso no encontrado")
    res.status(200).json({ message: "Curso eliminado correctamente" })
}
