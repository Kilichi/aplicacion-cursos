# Academia - Gestor de Cursos (Proyecto Partes I y II)

Aplicación **MVC** desarrollada con **Node.js + Express + EJS + MongoDB (Mongoose)** que permite gestionar **cursos**, **usuarios** (administradores, profesores y alumnos) y **matrículas**.

Incluye:

- **Parte I (SSR):** vistas EJS con CRUD completo de cursos, usuarios y matrículas (con `populate` y restricción 1:N).
- **Parte II (CSR):** **API REST 100% JSON** bajo `/api/v2`, con códigos de estado HTTP correctos, CORS, manejo centralizado de errores y **documentación interactiva con Swagger UI / OpenAPI 3**.
- **Pruebas de integración automatizadas** con `node:test` y `supertest`.

> Documentación detallada de los criterios RA7: [`docs/MEMORIA_RA7.md`](docs/MEMORIA_RA7.md)
> Manual de usuario de la API: [`docs/Manual_API_REST.html`](docs/Manual_API_REST.html) · [`docs/Manual_API_REST.pdf`](docs/Manual_API_REST.pdf)

---

## 🚀 Puesta en marcha

Requisitos: **Node.js** y **MongoDB en local** (`mongod` escuchando en `127.0.0.1:27017`).

```bash
npm install
cp example.env .env       # PUERTO=3010, API_VERSION=v2, MONGODB_URI=mongodb://127.0.0.1:27017/academia_cursos...
npm run seed              # crea la BBDD academia_cursos con sus 3 colecciones y datos de ejemplo
npm run dev               # http://localhost:3010
```

Servicios disponibles al arrancar:

| Recurso | URL |
|---|---|
| Aplicación SSR (vistas EJS) | http://localhost:3010/ |
| API REST (CSR, JSON) | http://localhost:3010/api/v2 |
| **Swagger UI** (documentación interactiva) | **http://localhost:3010/api-docs** |
| Especificación OpenAPI 3 (JSON) | http://localhost:3010/api-docs.json |

> En producción detrás de HTTPS, el origen de CORS se puede restringir con `CORS_ORIGIN` en el `.env`.

---

## 🗂️ Estructura del proyecto

```
├── app.js                 configuración de Express, CORS, Swagger, rutas y manejo de errores
├── index.js               arranque del servidor y conexión con MongoDB
├── models/                course.model.js, user.model.js, enrollment.model.js (Mongoose)
├── services/              lógica de negocio y acceso a datos (reutilizada por SSR y CSR)
├── controllers/           controladores SSR (*.controller.js) y controladores CSR (*.csr.controller.js)
├── routes/                rutas SSR y rutas CSR (*.csr.routes.js)
├── views/                 vistas EJS (SSR): courses/, users/, enrollments/, partials/
├── seeds/                 datos de ejemplo (cursos, usuarios y matrículas)
├── utils/                 mongodb.config.js, formatos.js, ApiError.js, asyncHandler.js
├── swagger/               swagger.js: monta Swagger UI y resuelve la especificación OpenAPI
├── docs/                  openapi.yaml, courses.yaml, users.yaml, enrollments.yaml,
│                          components.yaml, colección Insomnia, memoria RA7 y manual
├── tests/                 pruebas de integración de la API (node:test + supertest)
├── public/                styles.css
├── example.env            plantilla de variables de entorno
└── package.json
```

---

## 📏 Reglas de negocio

- **Restricción 1:N**: un curso puede tener muchos usuarios, pero un usuario solo puede tener **una matrícula activa** (pendiente o confirmada) a la vez. Se controla en `enrollment.service.js`, en el controlador CSR de actualización y con un índice único parcial en `enrollment.model.js`. Las matrículas canceladas no cuentan.
- **Populate**: las matrículas devuelven los datos reales del curso y del usuario (en SSR y en JSON).
- **DNI único** con formato 8 números + letra; **email** válido; **teléfono** de 9 a 15 caracteres; **fecha de nacimiento** no futura.
- **Fechas de curso coherentes**: `endDate` debe ser posterior a `startDate` (también en actualizaciones parciales `PATCH`).
- **Integridad referencial**: no se puede borrar un curso o usuario que tenga matrículas (devuelve `409 Conflict` en la API).

---

## 🖥️ Rutas SSR (Parte I, vistas EJS)

| Método | Ruta | Acción |
|--------|------|--------|
| GET | `/`, `/cursos`, `/usuarios`, `/matriculas` | Inicio / listados |
| GET | `/cursos/new` · `/usuarios/new` · `/matriculas/new` | Formulario de alta |
| POST | `/cursos` · `/usuarios` · `/matriculas` | Crear |
| GET | `/cursos/:id` · `/usuarios/:id` | Detalle |
| GET | `/cursos/:id/edit` · `/usuarios/:id/edit` · `/matriculas/:id/edit` | Formulario de edición |
| PATCH | `/cursos/:id` · `/usuarios/:id` · `/matriculas/:id` | Actualizar (`?_method=PATCH`) |
| DELETE | `/cursos/:id` · `/usuarios/:id` · `/matriculas/:id` | Eliminar (`?_method=DELETE`) |
| GET | `/usuarios/buscar?dni=12345678Z` | Usuario en JSON |

---

## 🔌 API REST CSR (Parte II, JSON)

**Base URL:** `http://localhost:3010/api/v2`

- Todas las peticiones y respuestas usan `application/json`.
- Los errores tienen un formato uniforme: `{ "status": 400, "message": "..." }` (y `errors` por campo en validaciones).
- Códigos usados: `200 OK`, `201 Created`, `400 Bad Request`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`.
- Las creaciones devuelven `201` y cabecera `Location`.
- Las colecciones vacías devuelven `200 []` (no 404).
- CORS habilitado (`Access-Control-Allow-Origin`).

### Cursos

| Método | Ruta | Descripción | Éxito |
|---|---|---|---|
| GET | `/api/v2/course` | Listar cursos | 200 |
| POST | `/api/v2/course` | Crear curso | 201 |
| GET | `/api/v2/course/:id` | Obtener curso por ID | 200 |
| PATCH | `/api/v2/course/:id` | Actualizar parcialmente | 200 |
| DELETE | `/api/v2/course/:id` | Eliminar (409 si tiene matrículas) | 200 |

### Usuarios

| Método | Ruta | Descripción | Éxito |
|---|---|---|---|
| GET | `/api/v2/user` | Listar usuarios | 200 |
| POST | `/api/v2/user` | Crear usuario (409 si DNI repetido) | 201 |
| GET | `/api/v2/user/buscar?dni=12345678Z` | Buscar por DNI | 200 |
| GET | `/api/v2/user/:id` | Obtener usuario por ID | 200 |
| PATCH | `/api/v2/user/:id` | Actualizar parcialmente | 200 |
| DELETE | `/api/v2/user/:id` | Eliminar (409 si tiene matrículas) | 200 |

### Matrículas

| Método | Ruta | Descripción | Éxito |
|---|---|---|---|
| GET | `/api/v2/enrollment` | Listar matrículas con `populate` | 200 |
| POST | `/api/v2/enrollment` | Crear matrícula (409 si ya hay una activa) | 201 |
| GET | `/api/v2/enrollment/:id` | Obtener matrícula por ID | 200 |
| PATCH | `/api/v2/enrollment/:id` | Actualizar parcialmente (revalida 1:N) | 200 |
| DELETE | `/api/v2/enrollment/:id` | Eliminar matrícula | 200 |

### Ejemplos con `curl`

```bash
# Listar cursos
curl http://localhost:3010/api/v2/course

# Crear un curso
curl -X POST http://localhost:3010/api/v2/course \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js desde cero","description":"Curso introductorio","category":"Desarrollo Web","startDate":"2027-01-15","endDate":"2027-03-15","location":"Valencia"}'

# Crear un usuario
curl -X POST http://localhost:3010/api/v2/user \
  -H "Content-Type: application/json" \
  -d '{"dni":"12345678Z","firstName":"Ana","lastName":"García López","email":"ana.garcia@example.com","phone":"600123456","birthDate":"1998-05-20","profile":"ALUMNO"}'

# Buscar usuario por DNI
curl "http://localhost:3010/api/v2/user/buscar?dni=12345678Z"

# Crear una matrícula (sustituye los IDs por los devueltos arriba)
curl -X POST http://localhost:3010/api/v2/enrollment \
  -H "Content-Type: application/json" \
  -d '{"courseId":"<ID_CURSO>","userId":"<ID_USUARIO>","status":"pendiente","notes":"Matrícula de prueba"}'

# Actualizar parcialmente una matrícula
curl -X PATCH http://localhost:3010/api/v2/enrollment/<ID_MATRICULA> \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmada","notes":"Pago recibido"}'

# Eliminar una matrícula
curl -X DELETE http://localhost:3010/api/v2/enrollment/<ID_MATRICULA>
```

---

## 📖 Documentación Swagger / OpenAPI 3

La especificación está escrita en **OpenAPI 3.0.3** en archivos YAML separados por recurso:

- `docs/openapi.yaml`: documento raíz (información, servidores, etiquetas y `$ref` a recursos).
- `docs/courses.yaml`: endpoints, parámetros, ejemplos y respuestas de cursos.
- `docs/users.yaml`: endpoints, parámetros, ejemplos y respuestas de usuarios.
- `docs/enrollments.yaml`: endpoints, parámetros, ejemplos y respuestas de matrículas.
- `docs/components.yaml`: esquemas (`Course`, `User`, `Enrollment`, `Error`…), parámetros y respuestas reutilizables.

`swagger/swagger.js` resuelve los `$ref` externos en memoria y monta **Swagger UI** en `SWAGGER_DOCS` (por defecto `/api-docs`), además del JSON en `/api-docs.json`. Desde Swagger UI se pueden consultar todos los endpoints, sus esquemas, ejemplos y **probarlos directamente con “Try it out”**.

También se incluye la colección de **Insomnia** `docs/aplicacion-cursos-csr.insomnia.yaml` con todas las peticiones, variables de entorno (`baseUrl`, `apiVersion`, `dni`) y peticiones encadenadas por ID.

---

## 🧪 Pruebas y verificación

Pruebas de integración automatizadas (requieren MongoDB local; usan la base de datos `academia_cursos_test` y la borran al terminar):

```bash
npm test
```

Cubren:

- Disponibilidad de la especificación OpenAPI y de Swagger UI.
- CORS y listado vacío (`200 []`).
- CRUD completo de cursos, usuarios y matrículas con populate.
- Validaciones y errores JSON: fechas incoherentes, DNI duplicado, email inválido, ID con formato incorrecto (`400 JSON`, no HTML), recurso inexistente (`404 JSON`), JSON mal formado (`400 JSON`).
- Restricción 1:N (matrícula activa duplicada y reactivación conflictiva → `409`).
- Integridad referencial (no borrar curso/usuario con matrículas → `409`).
- Rutas desconocidas bajo `/api` → `404 JSON`.

También se puede verificar manualmente:

- **Swagger UI:** http://localhost:3010/api-docs (probar cualquier endpoint con *Try it out*).
- **Insomnia:** importar `docs/aplicacion-cursos-csr.insomnia.yaml`.
- **curl:** ejemplos de la sección anterior.
- **SSR:** comprobar que las vistas de la Parte I siguen funcionando en http://localhost:3010/.

---

# Informe de trabajo en equipo con Git y GitHub

## 🧑‍🤝‍🧑 Integrantes del grupo

| Nombre completo | Usuario GitHub | Rol asumido en el grupo |
|---|---|---|
| Jose Poveda | Kilichi | Coordinador del repositorio, módulo Usuarios, Seeds, API CSR de Cursos, configuración API v2, Swagger/OpenAPI y documentación |
| Ibai Hernandez Ruiz | IbaiHdez | Estructura base, estilos, módulo Cursos (SSR) y API CSR de Usuarios |
| Alejandro Sanchiz | Rotver | Módulo Matrículas (populate y restricción 1:N), API CSR de Matrículas, README y memoria |

## 🔀 Ramas utilizadas

- `master`: rama principal de la Parte I.
- `V1`: versión Parte I.
- `V2`: **versión entregada de la Parte II** con la API REST CSR, Swagger, pruebas y documentación.
- `feature/courses-ibai`, `feature/users-jose`, `feature/enrollments-alejandro`: desarrollo de la Parte I.
- `feature/courseCSR`, `feature/enrollmentCSR`, `feature/userCSR`: desarrollo de los controladores/rutas CSR de la Parte II.

## 📌 Estrategia de trabajo con Git

- Jose creó la estructura base, las issues y el flujo de ramas.
- Cada miembro trabajó en su rama `feature/...` y la integró en `develop`/`V2` mediante Pull Request revisada.
- Los commits cierran las issues con `Closes #N`.
- El flujo está documentado en [`docs/FLUJO_GIT.md`](docs/FLUJO_GIT.md).

## ✅ Tareas realizadas por cada miembro

- **Jose Poveda**:
  - Repositorio, estructura base, `.env`/`example.env` e issues.
  - Modelo, service, controller, rutas y vistas de **Usuarios** (DNI único, perfiles).
  - **Seeds** de cursos, usuarios y matrículas.
  - API CSR de **Cursos**, configuración de `/api/v2`, colección Insomnia, **Swagger/OpenAPI**, manejo centralizado de errores, tests y documentación.
- **Ibai Hernandez Ruiz**:
  - `app.js`/`index.js`, conexión con MongoDB, navegación, página de inicio, vista de error y `styles.css`.
  - Modelo, service, controller, rutas y vistas de **Cursos**.
  - API CSR de **Usuarios** (incluida búsqueda por DNI).
- **Alejandro Sanchiz**:
  - Modelo de **Matrículas** con restricción 1:N (índice único parcial).
  - Service con `populate` y comprobación de matrícula activa.
  - Controller, rutas y vistas de matrículas.
  - API CSR de **Matrículas**. README y memoria.

## 🧪 Testeo y pruebas

- Parte I: probada manualmente desde las vistas con MongoDB local después de `npm run seed`.
- Parte II: pruebas automatizadas con `npm test` y verificación manual con Swagger UI, Insomnia y `curl`.
- Detalle de casos y resultados en [`docs/MEMORIA_RA7.md`](docs/MEMORIA_RA7.md) y en el manual [`docs/Manual_API_REST.pdf`](docs/Manual_API_REST.pdf).

## 🧠 Lecciones aprendidas

- Trabajar con ramas `feature/*` + `develop`/`V2` evita pisarse el trabajo.
- Los services centralizan la lógica de negocio y se reutilizan tanto en SSR como en la API REST.
- `populate` de Mongoose permite devolver datos reales de las referencias.
- Una API REST profesional necesita códigos HTTP correctos, errores JSON uniformes, CORS y documentación OpenAPI/Swagger.
- Las pruebas automatizadas detectan regresiones y documentan el comportamiento esperado.

## 📅 Fechas clave

- Inicio del proyecto (reparto e issues): 19/11/2026
- Estructura base en el repositorio: 23/11/2026
- Primer merge a develop: 25/11/2026
- Integración de estilos (PR #20): 09/12/2026
- Finalización Parte I: 09/12/2026
- API REST CSR (PR #22, #23, #24): 11–18/12/2026
- Swagger/OpenAPI, mejoras, pruebas y documentación Parte II: 18/12/2026
