const mongoose = require("mongoose");

// Roles tomados de los casos de uso (CU01) y de la pantalla de login.
const ROLES = ["administrador", "comercial", "inventario", "produccion", "despacho"];

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    rol: { type: String, enum: ROLES, required: true },
    activo: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Usuario = mongoose.model("Usuario", usuarioSchema);
Usuario.ROLES = ROLES;
module.exports = Usuario;
