const Producto = require("../models/Producto");
const { validarProducto } = require("../utils/validators");

const CAMPOS = ["nombre", "categoria", "stock", "minimo"];
const soloCampos = (body) => Object.fromEntries(CAMPOS.filter((c) => body[c] !== undefined).map((c) => [c, body[c]]));

// CU03 - Gestión de inventario
async function listar(req, res, next) {
  try {
    res.json(await Producto.find().sort({ nombre: 1 }));
  } catch (error) {
    next(error);
  }
}

async function obtener(req, res, next) {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

async function crear(req, res, next) {
  try {
    const errores = validarProducto(req.body);
    if (errores.length) return res.status(400).json({ mensaje: "Datos inválidos", errores });
    const producto = await Producto.create(soloCampos(req.body));
    res.status(201).json({ mensaje: "Producto guardado correctamente", producto });
  } catch (error) {
    next(error);
  }
}

async function actualizar(req, res, next) {
  try {
    const errores = validarProducto(req.body, { parcial: true });
    if (errores.length) return res.status(400).json({ mensaje: "Datos inválidos", errores });
    const producto = await Producto.findByIdAndUpdate(req.params.id, soloCampos(req.body), {
      new: true,
      runValidators: true
    });
    if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
    res.json({ mensaje: "Producto actualizado correctamente", producto });
  } catch (error) {
    next(error);
  }
}

async function eliminar(req, res, next) {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
    res.json({ mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
