const Usuario = require("../models/Usuario");
const { hashPassword } = require("../services/auth.service");
const { validarCorreo } = require("../utils/validators");

// CU01 - Gestión de usuarios y roles (solo administrador)
async function listar(req, res, next) {
  try {
    res.json(await Usuario.find().sort({ nombre: 1 }));
  } catch (error) {
    next(error);
  }
}

async function crear(req, res, next) {
  try {
    const { nombre, correo, password, rol } = req.body || {};
    const errores = [];
    if (typeof nombre !== "string" || !nombre.trim()) errores.push("El nombre es obligatorio");
    if (!validarCorreo(correo)) errores.push("El correo no es válido");
    if (typeof password !== "string" || password.length < 6) errores.push("La contraseña debe tener mínimo 6 caracteres");
    if (!Usuario.ROLES.includes(rol)) errores.push(`El rol debe ser uno de: ${Usuario.ROLES.join(", ")}`);
    if (errores.length) return res.status(400).json({ mensaje: "Datos inválidos", errores });

    if (await Usuario.findOne({ correo: correo.toLowerCase() })) {
      return res.status(409).json({ mensaje: "Ya existe un usuario con ese correo" });
    }
    const usuario = await Usuario.create({ nombre, correo, rol, passwordHash: await hashPassword(password) });
    res.status(201).json({ mensaje: "Usuario creado correctamente", id: usuario._id });
  } catch (error) {
    next(error);
  }
}

async function asignarRol(req, res, next) {
  try {
    const { rol, activo } = req.body || {};
    const cambios = {};
    if (rol !== undefined) {
      if (!Usuario.ROLES.includes(rol)) return res.status(400).json({ mensaje: "Rol inválido" });
      cambios.rol = rol;
    }
    if (activo !== undefined) cambios.activo = Boolean(activo);
    const usuario = await Usuario.findByIdAndUpdate(req.params.id, cambios, { new: true });
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado" });
    res.json({ mensaje: "Usuario actualizado correctamente", usuario });
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, crear, asignarRol };
