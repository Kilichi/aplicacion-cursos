const courseController = require("../controllers/course.csr.controller")
const express = require("express")
const router = express.Router()

//Todas estas rutas cuelgan de /v2/course (ver index.js)

//Mostrar VISTA EJS courses/index.ejs con el listado de cursos
router.get("/", courseController.findAllCourses)

//POST - Crear curso
router.post("/", courseController.createCourse)

//IMPORTANTE!!! GET dinámico (con parámetros) al final siempre
//Mostrar VISTA EJS courses/show.ejs con los detalles de un curso
router.get("/:id", courseController.findCourseById)

//PATCH - Actualizar un curso
router.patch("/:id", courseController.editCourse)

//DELETE - Borrar un curso
router.delete("/:id", courseController.deleteCourse)

//Exportar rutas
module.exports = router
