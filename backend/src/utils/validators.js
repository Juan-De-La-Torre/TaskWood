// Validaciones puras (fáciles de probar de forma unitaria).
const CATEGORIAS = ["Madera", "Herrajes", "Acabados", "Colchones"];

function esNumeroNoNegativo(valor) {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

function validarProducto(body = {}, { parcial = false } = {}) {
  const errores = [];
  const { nombre, categoria, stock, minimo } = body;

  if (!parcial || nombre !== undefined) {
    if (typeof nombre !== "string" || nombre.trim() === "") errores.push("El nombre es obligatorio");
  }
  if (!parcial || categoria !== undefined) {
    if (!CATEGORIAS.includes(categoria)) errores.push(`La categoría debe ser una de: ${CATEGORIAS.join(", ")}`);
  }
  if (!parcial || stock !== undefined) {
    if (!esNumeroNoNegativo(stock)) errores.push("El stock debe ser un número mayor o igual a 0");
  }
  if (!parcial || minimo !== undefined) {
    if (!esNumeroNoNegativo(minimo)) errores.push("El stock mínimo debe ser un número mayor o igual a 0");
  }
  return errores;
}

function validarCorreo(correo) {
  return typeof correo === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

module.exports = { CATEGORIAS, validarProducto, validarCorreo, esNumeroNoNegativo };
