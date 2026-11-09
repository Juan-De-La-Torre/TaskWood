function noEncontrado(req, res) {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
}

// eslint-disable-next-line no-unused-vars
function manejarErrores(err, req, res, next) {
  if (err.name === "CastError") return res.status(400).json({ mensaje: "Identificador inválido" });
  if (err.name === "ValidationError") return res.status(400).json({ mensaje: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ mensaje: "JSON mal formado" });
  console.error(err);
  res.status(500).json({ mensaje: "Error interno del servidor" });
}

module.exports = { noEncontrado, manejarErrores };
