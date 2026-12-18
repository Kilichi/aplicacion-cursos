const courseController = require("../controllers/course.csr.controller")
const asyncHandler = require("../utils/asyncHandler")
const express = require("express")
const router = express.Router()

// Todas estas rutas cuelgan de /api/v2/course (ver app.js)

router.get("/", asyncHandler(courseController.findAllCourses))
router.post("/", asyncHandler(courseController.createCourse))

// Rutas con parámetro dinámico al final
router.get("/:id", asyncHandler(courseController.findCourseById))
router.patch("/:id", asyncHandler(courseController.editCourse))
router.delete("/:id", asyncHandler(courseController.deleteCourse))

module.exports = router
