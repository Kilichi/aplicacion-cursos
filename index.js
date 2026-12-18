// Punto de entrada de la aplicación (SSR + API REST CSR de la academia)
// Al modificar una variable de entorno, debemos reiniciar el servidor
require("dotenv").config({ quiet: true })
const mongodbConfig = require("./utils/mongodb.config")
const { createApp } = require("./app")

const port = process.env.PORT || process.env.PUERTO || 3010
const app = createApp(port)

// Levantar el server
const server = app.listen(port, async () => {
    console.log(`${process.env.API_MENSAJE || "Servidor escuchando en el puerto "}${port}`)
    console.log(`Documentación Swagger disponible en http://localhost:${port}${process.env.SWAGGER_DOCS || "/api-docs"}`)

    // Una vez levantado el server, intentamos conectar con MongoDB
    try {
        await mongodbConfig.conectarMongoDB()
        console.log("Conectado con MongoDB!!!")
    } catch (err) {
        console.log(`Error al conectar con MongoDB. Desc: ${err.message}`)
        server.close(() => process.exit(1))
    }
})
