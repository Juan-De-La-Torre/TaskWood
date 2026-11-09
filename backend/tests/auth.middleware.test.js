const jwt = require("jsonwebtoken");
const env = require("../src/config/env");
const { verificarToken, permitirRoles } = require("../src/middlewares/auth");

const crearRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("verificarToken", () => {
  test("401 sin encabezado", () => {
    const res = crearRes();
    const next = jest.fn();
    verificarToken({ headers: {} }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
  test("401 con token inválido", () => {
    const res = crearRes();
    verificarToken({ headers: { authorization: "Bearer xxx" } }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });
  test("continúa y llena req.usuario con token válido", () => {
    const token = jwt.sign({ id: "1", rol: "administrador" }, env.jwtSecret);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();
    verificarToken(req, crearRes(), next);
    expect(next).toHaveBeenCalled();
    expect(req.usuario.rol).toBe("administrador");
  });
});

describe("permitirRoles", () => {
  test("403 si el rol no está permitido", () => {
    const res = crearRes();
    permitirRoles("administrador")({ usuario: { rol: "despacho" } }, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(403);
  });
  test("permite un rol autorizado", () => {
    const next = jest.fn();
    permitirRoles("administrador", "inventario")({ usuario: { rol: "inventario" } }, crearRes(), next);
    expect(next).toHaveBeenCalled();
  });
});
