const userController = require("../controllers/user.csr.controller")
const express = require("express")
const router = express.Router()

//Todas estas rutas cuelgan de /api/v2/user (ver index.js)

//GET - Listar todos los usuarios
router.get("/", userController.findAllUsers)

//POST - Crear usuario
router.post("/", userController.createUser)

//Buscar un usuario por DNI (/api/v2/user/buscar?dni=12345678Z)
router.get("/buscar", userController.findUserByDni)

//IMPORTANTE!!! GET dinámico (con parámetros) al final siempre
//GET - Obtener un usuario por ID
router.get("/:id", userController.findUserById)

//PATCH - Actualizar un usuario
router.patch("/:id", userController.editUser)

//DELETE - Borrar un usuario
router.delete("/:id", userController.deleteUser)

//Exportar rutas
module.exports = router
