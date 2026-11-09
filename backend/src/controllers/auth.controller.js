const { autenticar, generarToken } = require("../services/auth.service");
const { validarCorreo } = require("../utils/validators");

// CU01 - Inicio de sesión
async function login(req, res, next) {
  try {
    const { correo, password } = req.body || {};
    if (!validarCorreo(correo) || typeof password !== "string" || password === "") {
      return res.status(400).json({ mensaje: "Correo y contraseña son obligatorios" });
    }
    const usuario = await autenticar(correo, password);
    if (!usuario) return res.status(401).json({ mensaje: "Correo o contraseña incorrectos" });

    res.json({
      token: generarToken(usuario),
      usuario: { id: usuario._id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { login };
