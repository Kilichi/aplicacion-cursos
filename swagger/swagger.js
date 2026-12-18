const fs = require("fs")
const path = require("path")
const yaml = require("js-yaml")
const swaggerUi = require("swagger-ui-express")

// Carpeta donde viven los archivos YAML de la especificación OpenAPI
const docsDir = path.join(__dirname, "..", "docs")

// Opciones de Swagger UI
const swaggerUiOptions = {
    customSiteTitle: "API REST - Academia (Swagger UI)",
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: "list",
        filter: true
    }
}

// Decodificar una clave de un JSON Pointer de OpenAPI (~1 -> /, ~0 -> ~)
const decodificarClave = (clave) => clave.replace(/~1/g, "/").replace(/~0/g, "~")

// Resolver los $ref externos (por ejemplo './courses.yaml#/paths/...')
// en memoria, para que Swagger UI reciba una única especificación.
const resolverRefs = (nodo, baseDir, cache = new Map()) => {
    if (Array.isArray(nodo)) {
        return nodo.map((elemento) => resolverRefs(elemento, baseDir, cache))
    }
    if (nodo && typeof nodo === "object") {
        if (typeof nodo.$ref === "string" && !nodo.$ref.startsWith("#")) {
            const [fichero, puntero = ""] = nodo.$ref.split("#")
            const rutaFichero = path.resolve(baseDir, fichero)
            let documento = cache.get(rutaFichero)
            if (!documento) {
                documento = yaml.load(fs.readFileSync(rutaFichero, "utf8"))
                cache.set(rutaFichero, documento)
            }
            const destino = puntero.split("/").slice(1)
                .reduce((actual, clave) => actual[decodificarClave(clave)], documento)
            return resolverRefs(destino, path.dirname(rutaFichero), cache)
        }
        const resultado = {}
        Object.entries(nodo).forEach(([clave, valor]) => {
            resultado[clave] = resolverRefs(valor, baseDir, cache)
        })
        return resultado
    }
    return nodo
}

// Cargar openapi.yaml y resolver todos sus $ref externos
const cargarDocumento = () => {
    const documento = resolverRefs(
        yaml.load(fs.readFileSync(path.join(docsDir, "openapi.yaml"), "utf8")),
        docsDir
    )

    // Si se cambia API_VERSION en el .env, adaptamos las rutas documentadas
    const apiVersion = process.env.API_VERSION || "v2"
    if (apiVersion !== "v2" && documento.paths) {
        documento.paths = Object.fromEntries(
            Object.entries(documento.paths).map(([ruta, valor]) => [
                ruta.replace(/^\/api\/v2/, `/api/${apiVersion}`),
                valor
            ])
        )
    }
    return documento
}

// Montar Swagger UI en SWAGGER_DOCS (por defecto /api-docs) y el JSON en /api-docs.json
const montarSwagger = (app, port) => {
    const documento = cargarDocumento()
    documento.servers = [{ url: `http://localhost:${port}`, description: "Servidor local" }]

    const docsPath = (process.env.SWAGGER_DOCS || "/api-docs").replace(/\/+$/, "") || "/api-docs"

    app.get(`${docsPath}.json`, (req, res) => res.status(200).json(documento))
    app.use(docsPath, swaggerUi.serve, swaggerUi.setup(documento, swaggerUiOptions))

    return documento
}

module.exports = {
    montarSwagger,
    cargarDocumento,
    swaggerUiOptions
}
