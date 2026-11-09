jest.mock("../src/models/Producto");
jest.mock("../src/models/Usuario");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const env = require("../src/config/env");
const Producto = require("../src/models/Producto");
const Usuario = require("../src/models/Usuario");
const app = require("../src/app");
const { manejarErrores } = require("../src/middlewares/errorHandler");

const admin = "Bearer " + jwt.sign({ id: "a", rol: "administrador" }, env.jwtSecret);
beforeEach(() => jest.resetAllMocks());

const res = () => { const r = {}; r.status = jest.fn().mockReturnValue(r); r.json = jest.fn(); return r; };

describe("manejarErrores", () => {
  test.each([
    [{ name: "CastError" }, 400],
    [{ name: "ValidationError", message: "x" }, 400],
    [{ type: "entity.parse.failed" }, 400],
    [new Error("boom"), 500]
  ])("mapea %p a %i", (err, codigo) => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const r = res();
    manejarErrores(err, {}, r, jest.fn());
    expect(r.status).toHaveBeenCalledWith(codigo);
  });
});

describe("rutas con errores internos y búsquedas", () => {
  test("GET /productos devuelve 500 si falla la BD", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    Producto.find.mockImplementation(() => { throw new Error("db"); });
    const r = await request(app).get("/productos").set("Authorization", admin);
    expect(r.status).toBe(500);
  });
  test("GET /productos/:id 200 y 404", async () => {
    Producto.findById.mockResolvedValueOnce({ _id: "1" }).mockResolvedValueOnce(null);
    expect((await request(app).get("/productos/1").set("Authorization", admin)).status).toBe(200);
    expect((await request(app).get("/productos/2").set("Authorization", admin)).status).toBe(404);
  });
  test("JSON mal formado devuelve 400", async () => {
    const r = await request(app).post("/productos").set("Authorization", admin).set("Content-Type", "application/json").send("{mal");
    expect(r.status).toBe(400);
  });
  test("GET /usuarios lista", async () => {
    Usuario.find.mockReturnValue({ sort: () => Promise.resolve([{ nombre: "A" }]) });
    const r = await request(app).get("/usuarios").set("Authorization", admin);
    expect(r.body).toHaveLength(1);
  });
  test("PATCH /usuarios/:id asigna rol, valida y 404", async () => {
    Usuario.ROLES = ["administrador", "comercial"];
    Usuario.findByIdAndUpdate.mockResolvedValueOnce({ rol: "comercial" }).mockResolvedValueOnce(null);
    expect((await request(app).patch("/usuarios/1").set("Authorization", admin).send({ rol: "comercial", activo: false })).status).toBe(200);
    expect((await request(app).patch("/usuarios/1").set("Authorization", admin).send({ rol: "x" })).status).toBe(400);
    expect((await request(app).patch("/usuarios/9").set("Authorization", admin).send({ activo: true })).status).toBe(404);
  });
});
