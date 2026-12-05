# Manual técnico de Taskwood

Documento de referencia para instalar, mantener y ampliar el sistema. Reemplaza al manual técnico
de GA10 en lo que respecta al código actual (autenticación con JWT, roles, usuarios y despliegue).

## 1. Descripción

Taskwood es una aplicación web de inventario para una mueblería. Permite iniciar sesión con roles,
consultar productos, buscar por nombre, identificar stock bajo y crear, editar o eliminar productos.
El módulo de pedidos está diseñado y su modelo queda documentado para la siguiente iteración.

## 2. Arquitectura

```
Navegador
   │  https://taskwood-ga10.netlify.app
   ▼
Netlify (frontend estático) ──proxy /auth, /productos, /usuarios, /salud──►
   Render (API Express + frontend) ──► MongoDB Atlas (M0)
```

- **Presentación:** HTML, CSS y JavaScript sin framework (`frontend/`).
- **Aplicación:** Node.js + Express por capas (`backend/src`).
- **Datos:** MongoDB con Mongoose (`usuarios` y `productos`).
- **Despliegue:** Netlify conserva la URL pública; Render ejecuta el contenedor; Atlas guarda los datos.

## 3. Estructura

```
backend/
  server.js              arranque y conexión a MongoDB
  src/app.js             middlewares y rutas
  src/config/env.js      variables de entorno
  src/models/            Usuario.js y Producto.js
  src/routes/            auth, productos, usuarios
  src/controllers/       lógica de cada recurso
  src/services/          autenticación (bcrypt + JWT)
  src/middlewares/       verificación de token, roles y errores
  src/utils/validators.js
  scripts/seed.js        administrador inicial
  tests/                 unitarias e integración
frontend/                login e inventario
docs/                    análisis, modelo, pruebas, manuales y despliegue
Dockerfile               imagen para Render
render.yaml              blueprint del servicio
netlify.toml             reglas del proxy (si el sitio está conectado a Git)
```

## 4. Tecnologías

| Componente | Versión |
|---|---|
| Node.js | 18 o superior |
| Express | 4.19 |
| Mongoose | 8.5 |
| bcryptjs | 2.4 |
| jsonwebtoken | 9.0 |
| Jest + Supertest | 29 / 7 |
| MongoDB Atlas | M0 (gratuito) |

## 5. Modelo de datos

- Modelo lógico y justificación de MongoDB: [`modelo-relacional/`](modelo-relacional/README.md).
- Colecciones, índices y consultas: [`base-de-datos/`](base-de-datos/README.md).
- Modelo de negocio completo (GA6): [`analisis/Modelo_de_negocio_Taskwood_GA6-AA1-EV01.pdf`](analisis/Modelo_de_negocio_Taskwood_GA6-AA1-EV01.pdf).

## 6. API

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/auth/login` | público |
| `GET` | `/salud` | público |
| `GET` | `/productos`, `/productos/:id` | autenticado |
| `POST`, `PUT`, `DELETE` | `/productos[/:id]` | administrador, inventario |
| `GET`, `POST`, `PATCH` | `/usuarios[/:id]` | administrador |

Códigos usados: `200`, `201`, `400` (validación), `401` (sin token o credenciales), `403` (rol),
`404` (no existe), `409` (correo duplicado), `500` (fallo interno).

## 7. Configuración

Variables de entorno (`backend/.env` en local, panel de Render en producción):

| Variable | Ejemplo | Uso |
|---|---|---|
| `PORT` | `3000` | puerto de escucha |
| `MONGODB_URI` | `mongodb+srv://...` | cadena de Atlas |
| `JWT_SECRET` | cadena larga | firma de tokens |
| `JWT_EXPIRES_IN` | `8h` | vigencia del token |
| `CORS_ORIGIN` | `https://taskwood-ga10.netlify.app` | origen permitido |

Nunca se versiona el archivo `.env`.

## 8. Instalación local

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm start
```

Abrir <http://localhost:3000>. El backend sirve también el frontend.

## 9. Pruebas

```bash
cd backend
npm test                  # unitarias + cobertura
npm run test:integration  # requiere MongoDB y MONGODB_URI_TEST
```

Estado actual: 41 pruebas unitarias y 12 de integración. Plan, casos y reporte en
[`pruebas/`](pruebas/).

## 10. Despliegue

Guía completa en [`despliegue/DEPLOY.md`](despliegue/DEPLOY.md). Resumen:

1. Atlas M0, usuario de base y acceso `0.0.0.0/0`.
2. `npm run seed` apuntando a Atlas.
3. Render: Blueprint desde `render.yaml` con `MONGODB_URI`.
4. Netlify: publicar `frontend/` con `_redirects` para enrutar la API.

## 11. Seguridad

- Contraseñas con bcrypt (10 rondas); el hash no se devuelve en las respuestas.
- Tokens JWT firmados, con expiración de 8 horas.
- Autorización por rol en cada ruta.
- Validación de entrada en controladores y en Mongoose.
- Secretos solo en variables de entorno.
- Atlas con usuario propio y acceso restringido por IP.

## 12. Limitaciones y mejoras

- Solo están implementados autenticación/usuarios e inventario; pedidos, despachos y reportes están
  diseñados.
- No hay pantalla para cambiar la contraseña; se hace por script o creando otro administrador.
- El plan gratuito de Render suspende el servicio por inactividad; se mitiga con un monitor.
- Atlas M0 no incluye respaldos automáticos.

## 13. Mantenimiento

- Revisar `/salud` para confirmar disponibilidad.
- Logs de la API en el panel de Render.
- Respaldo con `mongodump` cuando haya datos reales.
- Actualizar dependencias con cuidado: no ejecutar `npm audit fix --force` (rompe Express 4).
