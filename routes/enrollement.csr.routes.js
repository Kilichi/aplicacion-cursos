const enrollementController = require("../controllers/enrollment.csr.controller")
const express = require("express")
const router = express.Router()

//GET - Listar todos los comentarios
router.get("/",enrollementController.findAllEnrollements)
//POST - Crear comentario
router.post("/",enrollementController.createEnrollment)
//PATCH - Actualizar un comentario
router.patch("/:id",enrollementController.editEnrollment)
//DELETE - Borrar un comentario
router.delete("/:id",enrollementController.deleteEnrollment)

//Exportar rutas
module.exports = router