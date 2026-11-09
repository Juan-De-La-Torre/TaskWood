const router = require("express").Router();
const c = require("../controllers/productos.controller");
const { verificarToken, permitirRoles } = require("../middlewares/auth");

router.use(verificarToken);
router.get("/", c.listar);
router.get("/:id", c.obtener);
// Solo administrador e inventario modifican existencias (CU03)
router.post("/", permitirRoles("administrador", "inventario"), c.crear);
router.put("/:id", permitirRoles("administrador", "inventario"), c.actualizar);
router.delete("/:id", permitirRoles("administrador", "inventario"), c.eliminar);

module.exports = router;
