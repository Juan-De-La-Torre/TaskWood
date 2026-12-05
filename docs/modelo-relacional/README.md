# Modelo relacional de Taskwood

Este directorio entrega el **modelo relacional como diseño** y explica por qué la implementación
física se hizo en **MongoDB**. No se modificó el código de la aplicación.

## Contenido

| Archivo | Qué es |
|---|---|
| `Modelo_Relacional_Taskwood.pdf` | Documento entregable: modelo, diccionario, normalización, justificación y DDL. |
| `Modelo_Relacional_Taskwood.docx` | Versión editable del documento. |
| `modelo-logico.png` | Diagrama entidad-relación con PK, FK y cardinalidades 1:N. |
| `implementacion-mongodb.png` | Correspondencia entre las tablas y las colecciones de MongoDB. |
| `modelo-relacional.sql` | DDL de referencia (no se ejecuta en producción). |

![Modelo lógico](modelo-logico.png)

## Entidades y claves

| Entidad | PK | FK | Estado |
|---|---|---|---|
| Usuario | `id_usuario` | — | Implementada en MongoDB |
| Producto | `id_producto` | — | Implementada en MongoDB |
| Cliente | `id_cliente` | — | Propuesta |
| Pedido | `id_pedido` | `id_cliente`, `id_usuario` | Propuesta |
| DetallePedido | `id_detalle` | `id_pedido`, `id_producto` | Propuesta |

Relaciones: `Usuario 1:N Pedido`, `Cliente 1:N Pedido`, `Pedido 1:N DetallePedido` y
`Producto 1:N DetallePedido`. `DetallePedido` resuelve el muchos a muchos entre pedidos y productos.

## Alcance y relación con GA6

El modelo **completo del negocio** se diseñó en la evidencia GA6
([`../analisis/Modelo_de_negocio_Taskwood_GA6-AA1-EV01.pdf`](../analisis/Modelo_de_negocio_Taskwood_GA6-AA1-EV01.pdf)):
siete tablas con clientes, pedidos, empleados, tareas, categorías, materiales y el detalle de
materiales por tarea.

Esta entrega documenta el modelo del **alcance implementado** (Usuario y Producto) y deja Cliente,
Pedido y DetallePedido como diseño para la siguiente iteración. La distinción está explicada en el
PDF (sección 3.3) para que el diseño no se confunda con lo que ya está en producción.

## Por qué MongoDB

El modelo lógico es la referencia; la implementación física es documental. La decisión se defiende
así:

1. **Afinidad con el stack.** El frontend y la API son JavaScript; MongoDB guarda documentos
   JSON/BSON y evita el mapeo objeto-relacional.
2. **El inventario es un catálogo.** Documentos homogéneos, consultas por producto y filtros por
   categoría: el caso de uso natural del modelo documental.
3. **Esquema flexible.** Agregar atributos (medidas, material, proveedor) no exige un
   `ALTER TABLE`; Mongoose valida lo obligatorio.
4. **Pedidos como agregado.** Cabecera y líneas en un solo documento: se leen completas y se
   escriben de forma atómica.
5. **Costo cero.** MongoDB Atlas M0 es gratuito y suficiente para el proyecto desplegado.

Contrapartidas documentadas: MongoDB no impone llaves foráneas (la integridad se controla en
Mongoose, índices únicos y controladores) y los reportes con agregaciones complejas son más
costosos que un `JOIN`. Si el negocio exige consistencia fuerte o reportería relacional, este mismo
modelo permite migrar a PostgreSQL.

## Correspondencia con MongoDB

| Modelo relacional | MongoDB |
|---|---|
| Tabla `Usuario` | colección `usuarios` |
| `id_usuario` (PK) | `_id` (ObjectId) |
| `correo` UNIQUE | índice único |
| `password_hash` | `passwordHash` (bcrypt, oculto por defecto) |
| Tabla `Producto` | colección `productos` |
| Tabla `Pedido` + `DetallePedido` | colección `pedidos` (detalle embebido, propuesta) |

Las referencias se guardan como `ObjectId` y las resuelve la aplicación. El detalle completo del
modelo, el diccionario de datos y el DDL están en el PDF de este directorio.
