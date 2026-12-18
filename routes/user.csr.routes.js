const userController = require("../controllers/user.csr.controller")
const asyncHandler = require("../utils/asyncHandler")
const express = require("express")
const router = express.Router()

// Todas estas rutas cuelgan de /api/v2/user (ver app.js)

router.get("/", asyncHandler(userController.findAllUsers))
router.post("/", asyncHandler(userController.createUser))

// Buscar por DNI debe ir antes de /:id para que "buscar" no se interprete como un ID
router.get("/buscar", asyncHandler(userController.findUserByDni))

// Rutas con parámetro dinámico al final
router.get("/:id", asyncHandler(userController.findUserById))
router.patch("/:id", asyncHandler(userController.editUser))
router.delete("/:id", asyncHandler(userController.deleteUser))

module.exports = router
