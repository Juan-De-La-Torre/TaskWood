-- =====================================================================
-- Taskwood - modelo relacional de referencia
-- ---------------------------------------------------------------------
-- Este script NO se ejecuta en produccion: la implementacion real es
-- MongoDB. Sirve como especificacion del modelo logico y como punto de
-- partida si el proyecto migra a un motor relacional.
-- =====================================================================

CREATE TABLE usuario (
  id_usuario    SERIAL PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  correo        VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(60)  NOT NULL,
  rol           VARCHAR(20)  NOT NULL CHECK (rol IN ('administrador', 'comercial', 'inventario', 'produccion', 'despacho')),
  activo        BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP    NOT NULL DEFAULT now()
);

CREATE TABLE producto (
  id_producto SERIAL PRIMARY KEY,
  nombre      VARCHAR(120) NOT NULL,
  categoria   VARCHAR(20)  NOT NULL CHECK (categoria IN ('Madera', 'Herrajes', 'Acabados', 'Colchones')),
  stock       INT          NOT NULL CHECK (stock >= 0),
  minimo      INT          NOT NULL CHECK (minimo >= 0),
  created_at  TIMESTAMP    NOT NULL DEFAULT now()
);

CREATE TABLE cliente (
  id_cliente SERIAL PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  contacto   VARCHAR(120)
);

CREATE TABLE pedido (
  id_pedido  SERIAL PRIMARY KEY,
  id_cliente INT NOT NULL REFERENCES cliente (id_cliente),
  id_usuario INT NOT NULL REFERENCES usuario (id_usuario),
  fecha      DATE NOT NULL,
  estado     VARCHAR(15) NOT NULL,
  total      DECIMAL(12, 2) NOT NULL DEFAULT 0
);

CREATE TABLE detalle_pedido (
  id_detalle      SERIAL PRIMARY KEY,
  id_pedido       INT NOT NULL REFERENCES pedido (id_pedido),
  id_producto     INT NOT NULL REFERENCES producto (id_producto),
  cantidad        INT NOT NULL CHECK (cantidad > 0),
  precio_unitario DECIMAL(12, 2) NOT NULL CHECK (precio_unitario >= 0)
);

CREATE INDEX idx_pedido_cliente ON pedido (id_cliente);
CREATE INDEX idx_pedido_usuario ON pedido (id_usuario);
CREATE INDEX idx_detalle_pedido ON detalle_pedido (id_pedido);
CREATE INDEX idx_detalle_producto ON detalle_pedido (id_producto);
