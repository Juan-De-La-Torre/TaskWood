const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");
const env = require("../config/env");

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

function generarToken(usuario) {
  return jwt.sign({ id: usuario._id, rol: usuario.rol, nombre: usuario.nombre }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

// Devuelve el usuario si las credenciales son válidas; si no, null.
async function autenticar(correo, password) {
  const usuario = await Usuario.findOne({ correo: String(correo).toLowerCase() }).select("+passwordHash");
  if (!usuario || !usuario.activo) return null;
  const ok = await bcrypt.compare(password, usuario.passwordHash);
  return ok ? usuario : null;
}

module.exports = { hashPassword, generarToken, autenticar };
