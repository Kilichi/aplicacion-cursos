const enrollmentController = require("../controllers/enrollment.csr.controller")
const asyncHandler = require("../utils/asyncHandler")
const express = require("express")
const router = express.Router()

// Todas estas rutas cuelgan de /api/v2/enrollment (ver app.js)

router.get("/", asyncHandler(enrollmentController.findAllEnrollments))
router.post("/", asyncHandler(enrollmentController.createEnrollment))

// Rutas con parámetro dinámico al final
router.get("/:id", asyncHandler(enrollmentController.findEnrollmentById))
router.patch("/:id", asyncHandler(enrollmentController.editEnrollment))
router.delete("/:id", asyncHandler(enrollmentController.deleteEnrollment))

module.exports = router
