const router = require("express").Router();
const c = require("../controllers/usuarios.controller");
const { verificarToken, permitirRoles } = require("../middlewares/auth");

router.use(verificarToken, permitirRoles("administrador"));
router.get("/", c.listar);
router.post("/", c.crear);
router.patch("/:id", c.asignarRol);

module.exports = router;
