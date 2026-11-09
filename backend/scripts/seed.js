// Crea el usuario administrador inicial: npm run seed
const mongoose = require("mongoose");
const env = require("../src/config/env");
const Usuario = require("../src/models/Usuario");
const { hashPassword } = require("../src/services/auth.service");

(async () => {
  await mongoose.connect(env.mongoUri);
  const correo = "admin@taskwood.com";
  if (!(await Usuario.findOne({ correo }))) {
    await Usuario.create({ nombre: "Administrador", correo, rol: "administrador", passwordHash: await hashPassword("123456") });
    console.log("Administrador creado: admin@taskwood.com / 123456 (cámbiela en producción)");
  } else {
    console.log("El administrador ya existe");
  }
  await mongoose.disconnect();
})();
