# Base de datos

Taskwood usa **MongoDB** (base `taskwood`). El modelo lógico está en
[`../modelo-relacional`](../modelo-relacional/README.md); esta carpeta describe la implementación
física.

## Colecciones implementadas

### `usuarios`

| Campo | Tipo | Reglas |
|---|---|---|
| `_id` | ObjectId | PK generada por MongoDB |
| `nombre` | String | obligatorio |
| `correo` | String | obligatorio, único, minúsculas |
| `passwordHash` | String | obligatorio, bcrypt, `select: false` |
| `rol` | String | `administrador`, `comercial`, `inventario`, `produccion`, `despacho` |
| `activo` | Boolean | por defecto `true` |
| `createdAt` / `updatedAt` | Date | generados por `timestamps` |

Índice: `correo` único (lo crea el esquema de Mongoose).

### `productos`

| Campo | Tipo | Reglas |
|---|---|---|
| `_id` | ObjectId | PK generada por MongoDB |
| `nombre` | String | obligatorio, máximo 120 |
| `categoria` | String | `Madera`, `Herrajes`, `Acabados`, `Colchones` |
| `stock` | Number | obligatorio, `>= 0` |
| `minimo` | Number | obligatorio, `>= 0` |
| `createdAt` / `updatedAt` | Date | generados por `timestamps` |

### `pedidos` (propuesta)

Documento con cabecera (`id_usuario`, `id_cliente`, `fecha`, `estado`, `total`) y el detalle
embebido:

```json
{
  "_id": "ObjectId",
  "id_usuario": "ObjectId",
  "id_cliente": "ObjectId",
  "fecha": "2026-12-05T00:00:00.000Z",
  "estado": "Pendiente",
  "total": 1250000,
  "detalle": [
    { "id_producto": "ObjectId", "cantidad": 3, "precio_unitario": 350000 }
  ]
}
```

## Documento de ejemplo

```json
{
  "_id": "665f1c2a9b1e4a0012a3b456",
  "nombre": "Tablero MDF 15 mm",
  "categoria": "Madera",
  "stock": 25,
  "minimo": 10,
  "createdAt": "2026-12-05T05:00:00.000Z",
  "updatedAt": "2026-12-05T05:00:00.000Z"
}
```

## Datos iniciales (seed)

`backend/scripts/seed.js` crea el administrador si no existe:

```bash
cd backend
npm run seed
# admin@taskwood.com / 123456
```

Para cargar datos en la nube, define `MONGODB_URI` con la cadena de Atlas antes de ejecutar el
script (ver [`../despliegue/DEPLOY.md`](../despliegue/DEPLOY.md)).

## Consultas útiles

```js
// Productos por debajo del mínimo
db.productos.find({ $expr: { $lte: ["$stock", "$minimo"] } })

// Productos por categoría, ordenados por nombre
db.productos.find({ categoria: "Madera" }).sort({ nombre: 1 })

// Usuario por correo (incluye el hash, solo para el login)
db.usuarios.findOne({ correo: "admin@taskwood.com" })
```

## Integridad

MongoDB no impone llaves foráneas. Las reglas se aplican en el código:

- `required`, `enum`, `min` y `maxlength` en los esquemas de Mongoose.
- Índice único de `correo` y respuesta `409` en el controlador.
- Validadores propios que responden `400` con el detalle del error.
- JWT firmado y middleware `permitirRoles` para el control de acceso.
