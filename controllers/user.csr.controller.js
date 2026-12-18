const UserService = require("../services/user.service")
const { mensajeError } = require("../utils/formatos")

//Sólo en el CONTROLLER, se trabaja con REQ y RES

//Función para obtener todos los usuarios (JSON)
exports.findAllUsers = async (req, res) => {
    const usuarios = await UserService.getAll()
    if (usuarios && usuarios.length > 0) {
        res.status(200).json(usuarios)
    } else {
        res.status(404).json("No se han encontrado usuarios")
    }
}

//Función para obtener un usuario por ID (JSON)
exports.findUserById = async (req, res) => {
    const { id } = req.params
    const usuario = await UserService.getById(id)
    if (usuario) {
        res.status(200).json(usuario)
    } else {
        //Si no existe el usuario, lanzar error personalizado
        res.status(404).json("Usuario no encontrado")
    }
}

//GET - Buscar un usuario por DNI (/api/v2/user/buscar?dni=12345678Z)
exports.findUserByDni = async (req, res) => {
    const { dni } = req.query
    if (!dni) {
        return res.status(400).json("Falta el parámetro dni")
    }
    const usuario = await UserService.getByDni(dni)
    if (usuario) {
        res.status(200).json(usuario)
    } else {
        res.status(404).json("Usuario no encontrado")
    }
}

//POST - Crear un usuario con los datos del body (JSON)
exports.createUser = async (req, res) => {
    try {
        const user = await UserService.create(req.body)
        res.status(200).json(user)
    } catch (err) {
        //Si el DNI está repetido o falla alguna validación, devolvemos el error
        res.status(400).json(mensajeError(err))
    }
}

//PATCH - Actualizar un usuario
exports.editUser = async (req, res) => {
    const { id } = req.params
    try {
        const userUpdated = await UserService.update(id, req.body)
        if (userUpdated) {
            res.status(200).json(userUpdated)
        } else {
            res.status(404).json("Usuario no actualizado")
        }
    } catch (err) {
        res.status(400).json(mensajeError(err))
    }
}

//DELETE - Borrar un usuario
exports.deleteUser = async (req, res) => {
    const { id } = req.params
    try {
        const userDeleted = await UserService.remove(id)
        if (userDeleted) {
            res.status(200).json("Usuario eliminado correctamente")
        } else {
            res.status(404).json("Usuario no eliminado")
        }
    } catch (err) {
        //Por ejemplo, si el usuario tiene matrículas (integridad referencial)
        res.status(400).json(mensajeError(err))
    }
}
