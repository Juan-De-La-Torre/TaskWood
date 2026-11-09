# Taskwood – Sistema de inventario (GA8-220501096-AA1-EV01)

Aplicación web para la mueblería Taskwood. Módulos codificados: **CU01 Autenticación y usuarios** y **CU03 Gestión de inventario**.

## Estructura
```
backend/   API REST (Node.js + Express + Mongoose)
  src/{config,routes,middlewares,controllers,services,models,utils}
  tests/   pruebas unitarias (Jest + Supertest)
  scripts/ seed.js (crea el administrador inicial)
frontend/  HTML + CSS + JavaScript (login e inventario)
docs/      diagramas y documentación
postman/   colección de pruebas de API (AA5-EV02)
```

## Requisitos
Node.js 18+ y MongoDB 6+ en ejecución local.

## Puesta en marcha
```bash
cd backend
npm install
cp .env.example .env      # ajustar JWT_SECRET
npm run seed              # crea admin@taskwood.com / 123456
npm start                 # http://localhost:3000
```
Abrir `frontend/inicio de sesion.html` con Live Server (VS Code) o cualquier servidor estático.

## Pruebas
```bash
cd backend && npm test
```

## API
| Método | Ruta | Rol |
|---|---|---|
| POST | /auth/login | público |
| GET | /productos, /productos/:id | autenticado |
| POST, PUT, DELETE | /productos[/:id] | administrador, inventario |
| GET, POST, PATCH | /usuarios[/:id] | administrador |

## Despliegue
- **Local:** ver "Puesta en marcha". El backend también sirve el frontend: http://localhost:3000
- **Docker:** `docker compose up --build` y luego `docker compose exec app node scripts/seed.js`
- **Nube (Render + MongoDB Atlas):** ver el documento de la evidencia GA8-220501096-AA1-EV02, sección 7.
- **Pruebas de integración:** `MONGODB_URI_TEST=mongodb://127.0.0.1:27017/taskwood_test npm run test:integration`
