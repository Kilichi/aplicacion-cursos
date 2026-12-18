const UserService = require("../services/user.service")
const ApiError = require("../utils/ApiError")

// Controladores CSR (Client-Side Rendering): siempre responden en JSON.

// GET /api/v2/user --> listado de usuarios
exports.findAllUsers = async (req, res) => {
    const usuarios = await UserService.getAll()
    res.status(200).json(usuarios)
}

// GET /api/v2/user/:id --> detalle de un usuario
exports.findUserById = async (req, res) => {
    const usuario = await UserService.getById(req.params.id)
    if (!usuario) throw new ApiError(404, "Usuario no encontrado")
    res.status(200).json(usuario)
}

// GET /api/v2/user/buscar?dni=12345678Z --> buscar usuario por DNI
exports.findUserByDni = async (req, res) => {
    const { dni } = req.query
    if (!dni) throw new ApiError(400, "Falta el parámetro dni")
    const usuario = await UserService.getByDni(dni)
    if (!usuario) throw new ApiError(404, "Usuario no encontrado")
    res.status(200).json(usuario)
}

// POST /api/v2/user --> crear usuario
exports.createUser = async (req, res) => {
    const usuario = await UserService.create(req.body)
    res.status(201).location(`${req.baseUrl}/${usuario._id}`).json(usuario)
}

// PATCH /api/v2/user/:id --> actualizar parcialmente un usuario
exports.editUser = async (req, res) => {
    const usuario = await UserService.update(req.params.id, req.body)
    if (!usuario) throw new ApiError(404, "Usuario no encontrado")
    res.status(200).json(usuario)
}

// DELETE /api/v2/user/:id --> eliminar un usuario
exports.deleteUser = async (req, res) => {
    const usuario = await UserService.remove(req.params.id)
    if (!usuario) throw new ApiError(404, "Usuario no encontrado")
    res.status(200).json({ message: "Usuario eliminado correctamente" })
}
