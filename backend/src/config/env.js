require("dotenv").config();

// Configuración centralizada: ningún secreto queda escrito en el código.
module.exports = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/taskwood",
  jwtSecret: process.env.JWT_SECRET || "secreto_solo_para_desarrollo",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  corsOrigin: process.env.CORS_ORIGIN || "*"
};
