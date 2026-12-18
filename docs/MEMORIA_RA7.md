# Memoria del Proyecto (Parte II) — Servicio Web REST

**Proyecto:** `aplicacion-cursos` — Academia (cursos, usuarios y matrículas)
**Tecnologías:** Node.js, Express 5, MongoDB, Mongoose, EJS (SSR), Swagger UI / OpenAPI 3, Insomnia, `node:test` + `supertest`
**Rama de entrega:** `V2`

Esta memoria justifica el cumplimiento de los criterios del **RA7** («Desarrolla servicios web reutilizables y accesibles mediante protocolos web, verificando su funcionamiento»).

---

## a) Características propias y ámbito de aplicación de los servicios web

Un **servicio web** es un componente software accesible a través de la red mediante protocolos y formatos estándar (en este proyecto **HTTP + JSON**), que expone funcionalidades de una aplicación sin estar acoplado a una interfaz de usuario concreta.

Características que se reflejan en el proyecto:

- **Arquitectura cliente-servidor y sin estado:** cada petición HTTP a `/api/v2/...` es independiente; el servidor no guarda sesión entre peticiones.
- **Interoperabilidad:** el cliente puede ser un navegador (`fetch`/`axios`), Swagger UI, Insomnia, Postman, una app móvil o `curl`, porque el contrato es HTTP + JSON estándar.
- **Interfaz uniforme basada en recursos y verbos HTTP:** `GET` (consulta), `POST` (creación), `PATCH` (actualización parcial), `DELETE` (borrado).
- **Separación entre interfaz y lógica:** los mismos `services` que alimentan las vistas EJS (SSR) se reutilizan en los controladores CSR que devuelven JSON. Las vistas EJS de la Parte I se conservan intactas.
- **Desacoplamiento y evolución:** las rutas están versionadas bajo `/api/v2`, de modo que se pueden introducir cambios en una futura `v3` sin romper clientes existentes.
- **Mensajes y errores predecibles:** respuestas JSON con códigos de estado HTTP y errores uniformes (`{ "status": ..., "message": ... }`).

**Ámbito de aplicación:** la API permite gestionar desde cualquier cliente externo el dominio de una academia: catálogo de cursos, usuarios con roles (`ADMINISTRADOR`, `PROFESOR`, `ALUMNO`) y matrículas con reglas de negocio (una matrícula activa por usuario, integridad referencial, validaciones de datos). Es aplicable a una SPA, una app móvil, una integración con otro sistema o a pruebas automatizadas.

---

## b) Ventajas de utilizar servicios web para acceder a la lógica de negocio

En este proyecto la lógica de negocio vive en los **servicios** y **modelos**, no en las vistas ni en los controladores:

- `services/course.service.js`, `user.service.js`, `enrollment.service.js` contienen reglas como:
  - DNI único y formato `8 números + letra`.
  - Fecha de fin posterior a la de inicio (también al hacer `PATCH` parcial).
  - Una sola matrícula activa por usuario (índice único parcial + comprobación en servicio).
  - No eliminar cursos/usuarios con matrículas (integridad referencial).
  - `populate` de curso y usuario en matrículas.

Ventajas concretas que aporta exponer esa lógica como servicio web:

1. **Reutilización:** los mismos servicios se consumen desde el SSR (EJS) y desde la API REST, sin duplicar código ni reglas.
2. **Un único punto de verdad:** si cambia una regla (por ejemplo, la restricción 1:N), se modifica en el servicio/modelo y afecta a todos los clientes.
3. **Multicliente e interoperabilidad:** un cliente web, móvil o de escritorio puede usar el mismo contrato JSON sin conocer la base de datos.
4. **Mantenimiento y evolución independientes:** el frontend puede cambiar sin tocar el backend, y la API puede versionarse (`/api/v2`).
5. **Automatización y pruebas:** al ser HTTP + JSON, los tests de integración y herramientas como Swagger/Insomnia verifican el comportamiento real del servidor.
6. **Seguridad y control centralizados:** validaciones, reglas de negocio y respuestas de error se aplican en el servidor, no se confía en el cliente.
7. **Interoperabilidad con estándares:** OpenAPI 3 describe el contrato de forma legible y consumible por herramientas.

---

## c) Tecnologías y protocolos implicados en el consumo de servicios web

| Capa | Tecnología / protocolo | Uso en el proyecto |
|---|---|---|
| Red / transporte | **HTTP** (y HTTPS en producción) | Peticiones a `http://localhost:3010/api/v2/...` |
| Métodos HTTP | `GET`, `POST`, `PATCH`, `DELETE` | Operaciones CRUD |
| Códigos HTTP | `200`, `201`, `400`, `404`, `409`, `500` | Semántica REST de éxito/error |
| Formato de intercambio | **JSON** (`application/json`) | Cuerpos de petición y respuesta |
| Cabeceras | `Content-Type`, `Accept`, `Location`, `Access-Control-Allow-Origin` | Negociación, recurso creado y CORS |
| Servidor | **Node.js + Express 5** | `app.js`, rutas y middlewares |
| Base de datos | **MongoDB + Mongoose 9** | Modelos y servicios |
| Arquitectura | **REST + MVC por capas** | `routes → controllers → services → models` |
| Documentación | **OpenAPI 3.0.3 + Swagger UI** | `docs/*.yaml`, `swagger/swagger.js`, `/api-docs` |
| Cliente REST | **Insomnia / Swagger UI / curl** | Consumo y verificación manual |
| CORS | Middleware `cors` | Permite consumir la API desde otros orígenes |
| Configuración | `dotenv` | `PUERTO`, `MONGODB_URI`, `API_VERSION`, `SWAGGER_DOCS`, `CORS_ORIGIN` |
| Pruebas | `node:test` + `supertest` | `tests/api.test.js` |
| Serialización YAML | `js-yaml` | Carga de la especificación OpenAPI |

### Protocolo de una petición típica

1. El cliente envía `POST /api/v2/enrollment` con `Content-Type: application/json` y un cuerpo JSON.
2. Express parsea el JSON (`express.json()`), pasa por CORS y enruta a `routes/enrollment.csr.routes.js`.
3. El controlador CSR llama a `EnrollmentService.create`.
4. El servicio comprueba la restricción 1:N, guarda en MongoDB con Mongoose y devuelve el documento con `populate`.
5. El controlador responde `201 Created`, cabecera `Location` y el recurso en JSON; si hay error, el middleware central devuelve `{ status, message, errors? }` con el código adecuado.

---

## d) Estándares y arquitecturas más difundidos implicados en el desarrollo de servicios web

- **REST (Representational State Transfer):** recursos identificados por URL (`/course`, `/user`, `/enrollment`), verbos HTTP con semántica, uso correcto de códigos de estado y representación JSON. Se mantienen los nombres singulares de recurso ya usados en la rama `V2` para no romper la colección Insomnia existente.
- **OpenAPI 3.0.3 (estándar de facto para documentar APIs REST):** especificación modular en `docs/openapi.yaml` + `courses.yaml`, `users.yaml`, `enrollments.yaml`, `components.yaml`, con esquemas, ejemplos, parámetros, cabeceras y respuestas de error.
- **Swagger UI:** interfaz web interactiva generada desde OpenAPI, servida en `/api-docs`; permite *Try it out* contra el servidor real. El JSON está disponible en `/api-docs.json`.
- **Arquitectura MVC por capas:**
  - `routes/`: definición de endpoints y middlewares por recurso.
  - `controllers/`: adaptación HTTP (SSR y CSR separados).
  - `services/`: lógica de negocio reutilizable.
  - `models/`: esquemas, validaciones e índices Mongoose.
- **Versionado de API en la URI:** `/api/v2/...` configurable con `API_VERSION`.
- **Errores uniformes y códigos HTTP estándar:** middleware central en `app.js` que distingue errores de validación (`400`), ID inválido (`400`), recurso inexistente (`404`), conflicto de negocio o duplicado (`409`) y error interno (`500`). Solo los errores internos registran traza en servidor; nunca se devuelve HTML en rutas `/api`.
- **CORS:** middleware `cors` habilitado con origen configurable (`CORS_ORIGIN=*` por defecto).
- **Buenas prácticas aplicadas:** separación de `app.js` (aplicación testeable) e `index.js` (arranque), `asyncHandler` para capturar promesas rechazadas, `ApiError` para errores controlados, validación en modelo + servicio, `returnDocument: "after"` y `runValidators: true` en actualizaciones, `.env` fuera de Git.

---

## e) Programación del servicio web

### Endpoints implementados (16 operaciones)

| Recurso | Método | Ruta | Respuesta éxito |
|---|---|---|---|
| Cursos | GET | `/api/v2/course` | 200 `[]` o array de cursos |
| Cursos | POST | `/api/v2/course` | 201 + `Location` |
| Cursos | GET | `/api/v2/course/:id` | 200 |
| Cursos | PATCH | `/api/v2/course/:id` | 200 |
| Cursos | DELETE | `/api/v2/course/:id` | 200 `{message}` (409 si tiene matrículas) |
| Usuarios | GET | `/api/v2/user` | 200 |
| Usuarios | POST | `/api/v2/user` | 201 + `Location` (409 DNI duplicado) |
| Usuarios | GET | `/api/v2/user/buscar?dni=...` | 200 (400 sin dni, 404 inexistente) |
| Usuarios | GET | `/api/v2/user/:id` | 200 |
| Usuarios | PATCH | `/api/v2/user/:id` | 200 |
| Usuarios | DELETE | `/api/v2/user/:id` | 200 (409 si tiene matrículas) |
| Matrículas | GET | `/api/v2/enrollment` | 200 con `populate` |
| Matrículas | POST | `/api/v2/enrollment` | 201 con `populate` (409 si ya hay activa) |
| Matrículas | GET | `/api/v2/enrollment/:id` | 200 con `populate` |
| Matrículas | PATCH | `/api/v2/enrollment/:id` | 200 con `populate` (revalida 1:N) |
| Matrículas | DELETE | `/api/v2/enrollment/:id` | 200 `{message}` |

### Aspectos destacados de la implementación

- **Controladores CSR** (`controllers/*.csr.controller.js`): no renderizan vistas; devuelven JSON con `res.status(...).json(...)`.
- **Rutas CSR** (`routes/*.csr.routes.js`): envueltas con `asyncHandler`; `/buscar` declarado antes de `/:id`; corregido el nombre `enrollment.csr.routes.js` (antes `enrollement`).
- **Creación con `Location`:** `POST` devuelve `201` y la URL del recurso (`/api/v2/.../<id>`).
- **Actualizaciones parciales robustas:**
  - En cursos se combinan fechas existentes y nuevas para validar `endDate > startDate`.
  - En matrículas se combina el estado/usuario actuales con el `PATCH` para comprobar la restricción 1:N también al reactivar una matrícula cancelada.
- **Get de matrícula por ID** añadido (faltaba y la colección Insomnia lo incluía).
- **Errores centralizados** (`app.js`): validación Mongoose, `CastError` (ID inválido), `11000` (duplicado), JSON mal formado, `ApiError`, rutas `/api` desconocidas → siempre JSON; en SSR se mantiene la vista `error.ejs`.
- **CORS** activo en `app.js`.
- **SEO/estructura app:** `createApp()` permite testear con `supertest` sin abrir puerto.

Ejemplos de respuestas de error:

```json
{ "status": 400, "message": "Valor no válido para _id" }
```

```json
{
  "status": 400,
  "message": "La ubicación es obligatoria. La fecha de fin es obligatoria...",
  "errors": [{ "field": "location", "message": "La ubicación es obligatoria" }]
}
```

```json
{ "status": 409, "message": "El usuario ya tiene una matrícula activa en \"Node.js avanzado\". Cancélala antes de matricularlo en otro curso." }
```

---

## f) Verificación del funcionamiento del servicio web

### Pruebas automatizadas

Archivo `tests/api.test.js`; comando:

```bash
npm test
```

Resultado actual: **6 bloques de pruebas, todos superados** (`pass 6`, `fail 0`). Usan MongoDB local en una base de datos exclusiva `academia_cursos_test` que se elimina al terminar.

Cobertura de las pruebas:

1. **SSR y documentación:** `GET /` devuelve HTML, `/api-docs.json` devuelve OpenAPI 3.0.3 con paths y esquemas, `/api-docs/` sirve Swagger UI.
2. **CORS y colección vacía:** `Access-Control-Allow-Origin: *` y `200 []`.
3. **Cursos:** validación de campos, fechas incoherentes, creación `201` + `Location`, listado, detalle, ID inválido `400 JSON`, inexistente `404`, `PATCH` parcial, `PATCH` con fecha incoherente `400`.
4. **Usuarios:** creación `201` + `Location`, DNI duplicado `409`, listado, búsqueda por DNI (insensible a mayúsculas), búsqueda sin DNI `400`, inexistente `404`, `PATCH` parcial, email inválido `400`.
5. **Matrículas:** creación `201` con `populate`, `GET /:id`, listado, segunda matrícula activa `409`, cancelación, nueva matrícula permitida, reactivación conflictiva `409`, borrado de curso/usuario con matrículas `409`, inexistente `404 JSON`, ID inválido `400 JSON`.
6. **Cierre y errores:** eliminación en orden de matrículas→cursos→usuario, recurso borrado `404`, ruta API desconocida `404 JSON`, JSON mal formado `400 JSON`.

### Verificación manual

- **Swagger UI** (`/api-docs`): todos los endpoints documentados con ejemplos y botón *Try it out*.
- **Insomnia**: colección `docs/aplicacion-cursos-csr.insomnia.yaml` con todas las operaciones y variables de entorno.
- **Manual con capturas**: `docs/Manual_API_REST.pdf` (y versión HTML) con portada, índice, ejemplos de peticiones/respuestas y capturas de la API/Swagger.
- **curl**: ejemplos listos para copiar en el `README.md`.

---

## g) Consumo del servicio web

El servicio se consume desde tres vías documentadas:

1. **Swagger UI** en `http://localhost:3010/api-docs`: cada operación se puede ejecutar con *Try it out*.
2. **Insomnia**: importar `docs/aplicacion-cursos-csr.insomnia.yaml`. Incluye entorno con `baseUrl=http://localhost:3010`, `apiVersion=v2`, `dni=12345678Z` y peticiones encadenadas por `_id` (crear curso → obtener/actualizar/borrar usando el `_id` de la respuesta).
3. **Cliente HTTP propio** (`curl`, `fetch` o `axios`). Ejemplo con `fetch` en navegador/Node:

```js
const res = await fetch("http://localhost:3010/api/v2/course", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    title: "Node.js desde cero",
    description: "Curso introductorio",
    category: "Desarrollo Web",
    startDate: "2027-01-15",
    endDate: "2027-03-15",
    location: "Valencia"
  })
})
const curso = await res.json()
console.log(res.status, curso._id)
```

La API está habilitada para **CORS**, por lo que puede consumirse desde una aplicación frontend en otro origen. Los ejemplos completos con `curl` están en el `README.md` y el manual.

---

## h) Documentación del servicio web

- **OpenAPI 3.0.3** en `docs/openapi.yaml`, `courses.yaml`, `users.yaml`, `enrollments.yaml`, `components.yaml`: título, versión, descripción, servidores, etiquetas, todos los paths (16 operaciones), parámetros, cuerpos de petición con ejemplos, respuestas de éxito y error (`400/404/409/500`), cabecera `Location`, esquemas de datos y reglas de negocio.
- **Swagger UI** en `/api-docs` y especificación JSON en `/api-docs.json`.
- **README.md** actualizado con puesta en marcha, estructura, rutas SSR y CSR, códigos de estado, ejemplos `curl`, Swagger, pruebas y reparto de tareas.
- **Memoria RA7** (este documento): justificación de los criterios a)–h).
- **Manual de usuario** `docs/Manual_API_REST.html` / `.pdf` con portada, índice, capturas de pantalla y ejemplos de peticiones y respuestas.
- **Colección Insomnia** `docs/aplicacion-cursos-csr.insomnia.yaml` como artefacto de consumo/prueba.

Con todo ello, la documentación permite a cualquier cliente entender, probar y consumir el servicio sin leer el código fuente.
