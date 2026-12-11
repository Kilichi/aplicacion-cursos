const EnrollmentService = require("../services/enrollment.service")
const { mensajeError } = require("../utils/formatos")

exports.findAllEnrollements = async(req,res) => {
    const matriculas = await EnrollmentService.getAll()    
    if(matriculas && matriculas.length > 0){
        res.status(200).json(matriculas)
    }else{
        //404 - NOT FOUND
        res.status(404).json("Sin Matriculas correspondientes")
    }
}


exports.createEnrollment = async(req,res) => {    
   try {
        const enrollment = await EnrollmentService.create(req.body)
        if(enrollment){
            res.status(200).json(enrollment)
        }
    } catch (err) {
        res.status(400).json(mensajeError(err))
    }
}


exports.editEnrollment = async(req,res) => {
    const {id} = req.params
    const enrollementUpdated = await EnrollmentService.update(id,req.body)
    if(enrollementUpdated){
        res.status(200).json(enrollementUpdated)
    }else{
        //Si no he actualizado, lanzar error personalizado
        res.status(500).json("Matricula no actualizada")
    }    
}

exports.deleteEnrollment  = async(req,res) => {
    const {id} = req.params
    const enrollmentDeleted = await EnrollmentService.remove(id)
    if(enrollmentDeleted){
        res.status(200).json(enrollmentDeleted)
    }else{
        //Si no he actualizado, lanzar error personalizado
        res.status(500).json("Error al eliminar la Matricula")
    } 
}
