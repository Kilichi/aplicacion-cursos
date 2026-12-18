require("dotenv").config({ quiet: true })
const express = require("express")
const path = require("path")
const methodOverride = require("method-override")
const cors = require("cors")
const formatos = require("./utils/formatos")
const ApiError = require("./utils/ApiError")
const { montarSwagger } = require("./swagger/swagger")

// Rutas de cada módulo (SSR)
const courseRoutes = require("./routes/course.routes")
const userRoutes = require("./routes/user.routes")
const enrollmentRoutes = require("./routes/enrollment.routes")

// Rutas de cada módulo (CSR - API REST JSON)
const courseCsrRoutes = require("./routes/course.csr.routes")
const userCsrRoutes = require("./routes/user.csr.routes")
const enrollmentCsrRoutes = require("./routes/enrollment.csr.routes")

// Traduce cualquier error (ApiError, Mongoose, body-parser...) a una respuesta uniforme
const normalizarError = (err) => {
    if (err instanceof ApiError) {
        return { status: err.status, message: err.message, details: err.details }
    }
    if (err.name === "ValidationError") {
        return {
            status: 400,
            message: formatos.mensajeError(err),
            details: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }))
        }
    }
    if (err.name === "CastError") {
        return { status: 400, message: formatos.mensajeError(err) }
    }
    if (err.code === 11000) {
        return { status: 409, message: formatos.mensajeError(err) }
    }
    if (err.type === "entity.parse.failed") {
        return { status: 400, message: "JSON no válido en el cuerpo de la petición" }
    }
    if (Number.isInteger(err.status) && err.status >= 400 && err.status < 600) {
        return { status: err.status, message: err.message || "Error en la petición" }
    }
    return { status: 500, message: "Error interno del servidor" }
}

// Construye la aplicación Express (sin levantar el servidor para poder testearla)
const createApp = (port = process.env.PORT || process.env.PUERTO || 3010) => {
    const app = express()
    const apiVersion = process.env.API_VERSION || "v2"

    // Configuración del motor de vistas EJS (SSR)
    app.set("views", path.join(__dirname, "views"))
    app.set("view engine", "ejs")
    // Archivos estáticos (CSS, imágenes...) dentro de /public
    app.use(express.static(path.join(__dirname, "public")))

    // CORS habilitado para que cualquier cliente (SPA, móvil, Postman...) pueda consumir la API
    app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }))

    // Leer datos de formularios (SSR) y cuerpos JSON (API REST)
    app.use(express.urlencoded({ extended: true }))
    app.use(express.json())
    // Permite usar ?_method=PATCH o ?_method=DELETE en formularios HTML
    app.use(methodOverride("_method"))

    // MIDDLEWARE para configurar VARIABLES GLOBALES (res.locals) en vistas EJS
    app.use((req, res, next) => {
        res.locals.tituloEJS = "Academia"
        res.locals.rutaActual = req.path
        res.locals.formatearFecha = formatos.formatearFecha
        res.locals.fechaInput = formatos.fechaInput
        res.locals.mensaje = req.query.mensaje
        res.locals.tipoMensaje = req.query.tipo === "danger" ? "danger" : "success"
        next()
    })

    // Documentación interactiva de la API (Swagger UI en /api-docs y JSON en /api-docs.json)
    montarSwagger(app, port)

    // DEFINIR RUTAS MVC (SSR con vistas EJS)
    app.get("/", (req, res) => {
        res.locals.tituloEJS = "Inicio"
        res.render("index.ejs")
    })
    app.use("/cursos", courseRoutes)
    app.use("/usuarios", userRoutes)
    app.use("/matriculas", enrollmentRoutes)

    // DEFINIR RUTAS CSR (API REST JSON versionada)
    app.use(`/api/${apiVersion}/course`, courseCsrRoutes)
    app.use(`/api/${apiVersion}/user`, userCsrRoutes)
    app.use(`/api/${apiVersion}/enrollment`, enrollmentCsrRoutes)

    // Cualquier ruta desconocida bajo /api devuelve 404 en JSON
    app.use("/api", (req, res) => {
        res.status(404).json({
            status: 404,
            message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
        })
    })

    // Rutas SSR por defecto (cualquier ruta que no exista)
    app.use((req, res) => {
        res.locals.tituloEJS = "Error"
        res.status(404).render("error.ejs", { msg: "404 - NOT FOUND" })
    })

    // Manejador central de errores: JSON para la API y vista EJS para el SSR
    // eslint-disable-next-line no-unused-vars
    app.use((err, req, res, next) => {
        const { status, message, details } = normalizarError(err)
        const esApi = req.originalUrl.startsWith("/api/") || req.originalUrl === "/api"

        if (status >= 500) {
            console.error(`Error en ${req.method} ${req.originalUrl}. Desc: ${err.stack || err.message}`)
        }

        if (res.headersSent) return next(err)

        if (esApi) {
            const body = { status, message }
            if (details !== undefined) body.errors = details
            return res.status(status).json(body)
        }

        res.locals.tituloEJS = "Error"
        res.status(status).render("error.ejs", { msg: message })
    })

    return app
}

module.exports = { createApp }
