# Taskwood — Sistema de inventario

Aplicación web para la mueblería Taskwood. Permite iniciar sesión con roles, consultar el inventario,
identificar productos en **stock bajo**, buscar por nombre y registrar, editar o eliminar productos.
El módulo de pedidos está diseñado y su modelo de datos queda documentado para la siguiente entrega.

- **Sitio publicado:** <https://taskwood-ga10.netlify.app>
- **API publicada:** <https://taskwood-api.onrender.com/salud>
- **Repositorio:** <https://github.com/Juan-De-La-Torre/TaskWood>

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (sin framework) |
| Backend | Node.js 18+, Express 4, JWT, bcrypt |
| Base de datos | MongoDB 6+ con Mongoose |
| Pruebas | Jest + Supertest |
| Despliegue | Netlify (frontend) · Render (API) · MongoDB Atlas (datos) |

## Estructura

```
backend/            API REST por capas
  src/config        variables de entorno
  src/models        esquemas Usuario y Producto
  src/routes        /auth, /productos, /usuarios
  src/controllers   lógica de cada recurso
  src/services      autenticación y tokens
  src/middlewares   JWT, roles y errores
  scripts/seed.js   administrador inicial
  tests/            pruebas unitarias y de integración
frontend/           login e inventario (consumen la API)
docs/
  modelo-relacional/  diagramas, documento y DDL de referencia
  base-de-datos/      colecciones, índices y consultas
  prototipo/          maqueta HTML de las pantallas
  despliegue/         guía de publicación gratuita
  diagramas/          arquitectura, clases, componentes y navegación
postman/            colección de pruebas de la API
```

## Modelo de datos

El diseño relacional (Usuario, Producto, Cliente, Pedido y DetallePedido) está en
[`docs/modelo-relacional`](docs/modelo-relacional/README.md), con diccionario de datos, normalización
y la justificación de la implementación en MongoDB. Diagrama:

![Modelo lógico](docs/modelo-relacional/modelo-logico.png)

## API

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/auth/login` | público |
| `GET` | `/salud` | público |
| `GET` | `/productos`, `/productos/:id` | autenticado |
| `POST`, `PUT`, `DELETE` | `/productos[/:id]` | administrador, inventario |
| `GET`, `POST`, `PATCH` | `/usuarios[/:id]` | administrador |

Credenciales del entorno de demostración: `admin@taskwood.com` / `123456`.
Cámbialas en producción.

## Puesta en marcha local

Requisitos: Node.js 18+ y MongoDB en ejecución.

```bash
cd backend
npm install
cp .env.example .env      # ajustar MONGODB_URI y JWT_SECRET
npm run seed              # crea admin@taskwood.com / 123456
npm start                 # http://localhost:3000
```

El backend sirve también el frontend: abre <http://localhost:3000>. Si prefieres Live Server, el
frontend detecta el puerto 5500–5502 y apunta a `http://localhost:3000`.

## Pruebas

```bash
cd backend
npm test                  # unitarias + cobertura
npm run test:integration  # requiere MongoDB y MONGODB_URI_TEST
```

## Docker

```bash
docker compose up --build
docker compose exec app node scripts/seed.js
```

## Despliegue

La guía paso a paso (Atlas → Render → Netlify) está en
[`docs/despliegue/DEPLOY.md`](docs/despliegue/DEPLOY.md). El repositorio incluye `render.yaml` para
crear el servicio en Render y `netlify.toml` + `frontend/_redirects` para enrutar la API por el mismo
dominio del sitio, sin cambiar el código del frontend.

## Documentación

- [Modelo relacional y justificación de MongoDB](docs/modelo-relacional/Modelo_Relacional_Taskwood.pdf)
- [Manual técnico actualizado](docs/manual-tecnico.md)
- [Diccionario y operación de la base de datos](docs/base-de-datos/README.md)
- [Prototipo de interfaz](docs/prototipo/README.md)
- [Plan, casos y reporte de pruebas](docs/pruebas)
- [Requerimientos y modelo de negocio](docs/analisis)
- [Guía de despliegue](docs/despliegue/DEPLOY.md)
- [Diagramas de arquitectura y clases](docs/diagramas)

## Autores

Juan Manuel De La Torre Chara · Juan Sebastián Mera Gómez · Yilber Andrés Cifuentes Gámez · Cristian Camilo Contreras Melo  
Análisis y Desarrollo de Software · Ficha 3336180 · SENA
