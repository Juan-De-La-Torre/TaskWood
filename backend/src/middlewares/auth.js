const jwt = require("jsonwebtoken");
const env = require("../config/env");

// Exige un token JWT válido en el encabezado Authorization: Bearer <token>
function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization || "";
  const [esquema, token] = encabezado.split(" ");
  if (esquema !== "Bearer" || !token) {
    return res.status(401).json({ mensaje: "Token requerido" });
  }
  try {
    req.usuario = jwt.verify(token, env.jwtSecret);
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: "Token inválido o vencido" });
  }
}

// Autorización por rol (control de acceso basado en roles).
function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: "No tiene permisos para esta acción" });
    }
    next();
  };
}

module.exports = { verificarToken, permitirRoles };
