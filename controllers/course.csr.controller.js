const CourseService = require("../services/course.service")
const { mensajeError } = require("../utils/formatos")

//Sólo en el CONTROLLER, se trabaja con REQ y RES

//Función para obtener todos los cursos (vista courses/index.ejs)
exports.findAllCourses = async (req, res) => {
    const cursos = await CourseService.getAll()
    if (cursos && cursos.length > 0) {
        res.json(cursos)
    } else {
        res.status(404).json("No se han encontrado cursos")
    }
}

//Función para obtener un curso por ID (vista courses/show.ejs)
exports.findCourseById = async (req, res) => {
    const { id } = req.params
    const curso = await CourseService.getById(id)
    if (curso) {
        res.status(200).json(curso)
    } else {
        //Si no existe el curso, lanzar error personalizado
        res.status(404).json("Curso no encontrado")
    }
}

//POST - Crear un curso con los datos del formulario (req.body)
exports.createCourse = async (req, res) => {
    try {
        const course = await CourseService.create(req.body)
        res.status(200).json(course)
    } catch (err) {
        //Si falla la validación, volvemos al formulario con los datos y el error
        res.status(400).json(mensajeError(err))
    }
}

//PATCH - Actualizar un curso
exports.editCourse = async (req, res) => {
    const { id } = req.params
    try {
        const courseUpdated = await CourseService.update(id, req.body)
        if (courseUpdated) {
            res.status(200).json(courseUpdated)
        } else {
            res.status(404).json("Curso no actualizado")
        }
    } catch (err) {
        //Volvemos a mostrar el formulario con lo que había escrito el usuario
        res.status(400).json(mensajeError(err))
    }
}

//DELETE - Borrar un curso
exports.deleteCourse = async (req, res) => {
    const { id } = req.params
    try {
        const courseDeleted = await CourseService.remove(id)
        if (courseDeleted) {
            res.status(200).json("Curso eliminado correctamente")
        } else {
            res.status(404).json("Curso no eliminado")
        }
    } catch (err) {
        res.status(400).json(mensajeError(err))
    }
}
