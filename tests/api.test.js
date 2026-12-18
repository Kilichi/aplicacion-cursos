const { test, before, after } = require("node:test")
const assert = require("node:assert/strict")
const mongoose = require("mongoose")
const request = require("supertest")

const { createApp } = require("../app")
const Course = require("../models/course.model")
const User = require("../models/user.model")
const Enrollment = require("../models/enrollment.model")

// Base de datos exclusiva para pruebas (se borra al terminar)
const TEST_URI = process.env.MONGODB_URI_TEST || "mongodb://127.0.0.1:27017/academia_cursos_test"

let app
let courseId
let secondCourseId
let userId
let enrollmentId
let secondEnrollmentId

const coursePayload = {
    title: "Node.js desde cero",
    description: "Curso introductorio de Node.js y Express",
    category: "Desarrollo Web",
    startDate: "2027-01-15",
    endDate: "2027-03-15",
    location: "Valencia"
}

const userPayload = {
    dni: "12345678Z",
    firstName: "Ana",
    lastName: "García López",
    email: "ana.garcia@example.com",
    phone: "600123456",
    birthDate: "1998-05-20",
    profile: "ALUMNO"
}

before(async () => {
    await mongoose.connect(TEST_URI)
    await mongoose.connection.dropDatabase()
    // Crear índices (incluido el índice único parcial de matrículas)
    await Promise.all([Course.init(), User.init(), Enrollment.init()])
    app = createApp(3010)
})

after(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
})

test("SSR, Swagger UI y especificación OpenAPI están disponibles", async () => {
    const home = await request(app).get("/")
    assert.equal(home.status, 200)
    assert.match(home.headers["content-type"], /text\/html/)

    const especificacion = await request(app).get("/api-docs.json")
    assert.equal(especificacion.status, 200)
    assert.equal(especificacion.body.openapi, "3.0.3")
    assert.ok(especificacion.body.paths["/api/v2/course/{id}"])
    assert.ok(especificacion.body.components.schemas.Course)

    const swaggerUi = await request(app).get("/api-docs/")
    assert.equal(swaggerUi.status, 200)
    assert.match(swaggerUi.text, /Swagger/i)
})

test("La API vacía devuelve 200 con array vacío y cabecera CORS", async () => {
    const res = await request(app).get("/api/v2/course")
    assert.equal(res.status, 200)
    assert.deepEqual(res.body, [])
    assert.equal(res.headers["access-control-allow-origin"], "*")
})

test("CRUD de cursos y errores JSON", async () => {
    // Validación: faltan campos obligatorios
    const incompleto = await request(app).post("/api/v2/course").send({ title: "Solo título" })
    assert.equal(incompleto.status, 400)
    assert.match(incompleto.headers["content-type"], /application\/json/)
    assert.equal(incompleto.body.status, 400)
    assert.ok(incompleto.body.errors.length > 0)

    // Validación: fecha de fin anterior a la de inicio
    const fechasMal = await request(app).post("/api/v2/course").send({
        ...coursePayload,
        startDate: "2027-05-01",
        endDate: "2027-01-01"
    })
    assert.equal(fechasMal.status, 400)
    assert.match(fechasMal.body.message, /fecha de fin/i)

    // Crear curso
    const creado = await request(app).post("/api/v2/course").send(coursePayload)
    assert.equal(creado.status, 201)
    assert.equal(creado.body.title, coursePayload.title)
    assert.equal(creado.headers.location, `/api/v2/course/${creado.body._id}`)
    courseId = creado.body._id

    // Listar y obtener por ID
    const lista = await request(app).get("/api/v2/course")
    assert.equal(lista.status, 200)
    assert.equal(lista.body.length, 1)

    const detalle = await request(app).get(`/api/v2/course/${courseId}`)
    assert.equal(detalle.status, 200)
    assert.equal(detalle.body._id, courseId)

    // ID con formato incorrecto -> 400 JSON (no HTML)
    const idInvalido = await request(app).get("/api/v2/course/123")
    assert.equal(idInvalido.status, 400)
    assert.match(idInvalido.headers["content-type"], /application\/json/)
    assert.equal(idInvalido.body.status, 400)

    // ID válido inexistente -> 404 JSON
    const noExiste = await request(app).get("/api/v2/course/000000000000000000000000")
    assert.equal(noExiste.status, 404)
    assert.equal(noExiste.body.message, "Curso no encontrado")

    // Actualización parcial
    const actualizado = await request(app)
        .patch(`/api/v2/course/${courseId}`)
        .send({ title: "Node.js avanzado", location: "Online" })
    assert.equal(actualizado.status, 200)
    assert.equal(actualizado.body.title, "Node.js avanzado")
    assert.equal(actualizado.body.location, "Online")

    // PATCH de fecha incoherente con la fecha existente -> 400
    const fechaIncoherente = await request(app)
        .patch(`/api/v2/course/${courseId}`)
        .send({ endDate: "2026-01-01" })
    assert.equal(fechaIncoherente.status, 400)
    assert.match(fechaIncoherente.body.message, /fecha de fin/i)

    // Crear segundo curso para las pruebas de matrículas
    const segundo = await request(app).post("/api/v2/course").send({
        ...coursePayload,
        title: "MongoDB práctico",
        startDate: "2027-04-01",
        endDate: "2027-06-01"
    })
    assert.equal(segundo.status, 201)
    secondCourseId = segundo.body._id
})

test("CRUD de usuarios, búsqueda por DNI y errores JSON", async () => {
    // Crear usuario
    const creado = await request(app).post("/api/v2/user").send(userPayload)
    assert.equal(creado.status, 201)
    assert.equal(creado.body.dni, "12345678Z")
    assert.equal(creado.headers.location, `/api/v2/user/${creado.body._id}`)
    userId = creado.body._id

    // DNI duplicado -> 409 JSON
    const duplicado = await request(app).post("/api/v2/user").send({
        ...userPayload,
        email: "otra@example.com"
    })
    assert.equal(duplicado.status, 409)
    assert.match(duplicado.body.message, /Ya existe/i)

    // Listar
    const lista = await request(app).get("/api/v2/user")
    assert.equal(lista.status, 200)
    assert.equal(lista.body.length, 1)

    // Buscar por DNI (sin distinguir mayúsculas/minúsculas)
    const buscado = await request(app).get("/api/v2/user/buscar?dni=12345678z")
    assert.equal(buscado.status, 200)
    assert.equal(buscado.body._id, userId)

    // Buscar sin dni -> 400
    const sinDni = await request(app).get("/api/v2/user/buscar")
    assert.equal(sinDni.status, 400)
    assert.equal(sinDni.headers["content-type"].includes("application/json"), true)

    // Buscar DNI inexistente -> 404
    const noExiste = await request(app).get("/api/v2/user/buscar?dni=00000000A")
    assert.equal(noExiste.status, 404)

    // Actualizar parcialmente
    const actualizado = await request(app)
        .patch(`/api/v2/user/${userId}`)
        .send({ phone: "611222333", profile: "PROFESOR" })
    assert.equal(actualizado.status, 200)
    assert.equal(actualizado.body.profile, "PROFESOR")
    assert.equal(actualizado.body.phone, "611222333")

    // Email inválido -> 400 JSON
    const emailMal = await request(app)
        .patch(`/api/v2/user/${userId}`)
        .send({ email: "no-es-un-email" })
    assert.equal(emailMal.status, 400)
    assert.equal(emailMal.body.status, 400)
})

test("CRUD de matrículas, populate, restricción 1:N e integridad referencial", async () => {
    // Crear matrícula
    const creada = await request(app).post("/api/v2/enrollment").send({
        courseId,
        userId,
        status: "pendiente",
        notes: "Matrícula de prueba"
    })
    assert.equal(creada.status, 201)
    assert.equal(creada.body.status, "pendiente")
    assert.equal(creada.body.courseId.title, "Node.js avanzado")
    assert.equal(creada.body.userId.dni, "12345678Z")
    enrollmentId = creada.body._id

    // GET por ID (antes no estaba implementado)
    const detalle = await request(app).get(`/api/v2/enrollment/${enrollmentId}`)
    assert.equal(detalle.status, 200)
    assert.equal(detalle.body._id, enrollmentId)

    // Listar con populate
    const lista = await request(app).get("/api/v2/enrollment")
    assert.equal(lista.status, 200)
    assert.equal(lista.body.length, 1)

    // Segunda matrícula activa para el mismo usuario -> 409
    const conflicto = await request(app).post("/api/v2/enrollment").send({
        courseId: secondCourseId,
        userId,
        status: "confirmada"
    })
    assert.equal(conflicto.status, 409)
    assert.match(conflicto.body.message, /matrícula activa/i)

    // Cancelar la primera matrícula
    const cancelada = await request(app)
        .patch(`/api/v2/enrollment/${enrollmentId}`)
        .send({ status: "cancelada" })
    assert.equal(cancelada.status, 200)
    assert.equal(cancelada.body.status, "cancelada")

    // Ahora sí se permite otra matrícula activa para el usuario
    const segunda = await request(app).post("/api/v2/enrollment").send({
        courseId: secondCourseId,
        userId,
        status: "confirmada",
        notes: "Segunda matrícula"
    })
    assert.equal(segunda.status, 201)
    secondEnrollmentId = segunda.body._id

    // Reactivar la matrícula cancelada choca con la activa -> 409
    const reactivar = await request(app)
        .patch(`/api/v2/enrollment/${enrollmentId}`)
        .send({ status: "pendiente" })
    assert.equal(reactivar.status, 409)
    assert.match(reactivar.body.message, /matrícula activa/i)

    // No se puede borrar un curso con matrículas -> 409
    const borrarCurso = await request(app).delete(`/api/v2/course/${courseId}`)
    assert.equal(borrarCurso.status, 409)

    // No se puede borrar un usuario con matrículas -> 409
    const borrarUsuario = await request(app).delete(`/api/v2/user/${userId}`)
    assert.equal(borrarUsuario.status, 409)

    // Matrícula inexistente -> 404 JSON
    const noExiste = await request(app).patch("/api/v2/enrollment/000000000000000000000000").send({ notes: "x" })
    assert.equal(noExiste.status, 404)
    assert.equal(noExiste.body.status, 404)

    // ID inválido en matrícula -> 400 JSON
    const idInvalido = await request(app).delete("/api/v2/enrollment/123")
    assert.equal(idInvalido.status, 400)
    assert.match(idInvalido.headers["content-type"], /application\/json/)
})

test("Eliminación ordenada y rutas inexistentes/JSON inválido en API", async () => {
    const borrarMatricula1 = await request(app).delete(`/api/v2/enrollment/${enrollmentId}`)
    assert.equal(borrarMatricula1.status, 200)
    assert.equal(borrarMatricula1.body.message, "Matrícula eliminada correctamente")

    const borrarMatricula2 = await request(app).delete(`/api/v2/enrollment/${secondEnrollmentId}`)
    assert.equal(borrarMatricula2.status, 200)

    const borrarCurso2 = await request(app).delete(`/api/v2/course/${secondCourseId}`)
    assert.equal(borrarCurso2.status, 200)

    const borrarCurso1 = await request(app).delete(`/api/v2/course/${courseId}`)
    assert.equal(borrarCurso1.status, 200)

    const borrarUsuario = await request(app).delete(`/api/v2/user/${userId}`)
    assert.equal(borrarUsuario.status, 200)

    // Ya no existen
    const cursoBorrado = await request(app).get(`/api/v2/course/${courseId}`)
    assert.equal(cursoBorrado.status, 404)
    const usuarioBorrado = await request(app).delete(`/api/v2/user/${userId}`)
    assert.equal(usuarioBorrado.status, 404)

    // Ruta desconocida bajo /api -> 404 JSON (no HTML)
    const rutaDesconocida = await request(app).get("/api/v2/no-existe")
    assert.equal(rutaDesconocida.status, 404)
    assert.match(rutaDesconocida.headers["content-type"], /application\/json/)
    assert.equal(rutaDesconocida.body.status, 404)

    // JSON mal formado -> 400 JSON
    const jsonMal = await request(app)
        .post("/api/v2/course")
        .set("Content-Type", "application/json")
        .send('{"title": ')
    assert.equal(jsonMal.status, 400)
    assert.match(jsonMal.headers["content-type"], /application\/json/)
    assert.match(jsonMal.body.message, /JSON no válido/i)
})
