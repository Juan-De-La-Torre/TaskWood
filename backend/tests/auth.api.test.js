jest.mock("../src/models/Usuario");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../src/config/env");
const Usuario = require("../src/models/Usuario");
const app = require("../src/app");

const adminToken = "Bearer " + jwt.sign({ id: "a", rol: "administrador" }, env.jwtSecret);

beforeEach(() => jest.resetAllMocks());

describe("POST /auth/login", () => {
  const usuarioBD = async (extra = {}) => ({
    _id: "1", nombre: "Admin", correo: "admin@taskwood.com", rol: "administrador", activo: true,
    passwordHash: await bcrypt.hash("123456", 4), ...extra
  });

  test("200 con credenciales correctas y devuelve token", async () => {
    Usuario.findOne.mockReturnValue({ select: () => usuarioBD() });
    const res = await request(app).post("/auth/login").send({ correo: "admin@taskwood.com", password: "123456" });
    expect(res.status).toBe(200);
    expect(jwt.verify(res.body.token, env.jwtSecret).rol).toBe("administrador");
    expect(res.body.usuario.passwordHash).toBeUndefined();
  });
  test("401 con contraseña incorrecta", async () => {
    Usuario.findOne.mockReturnValue({ select: () => usuarioBD() });
    const res = await request(app).post("/auth/login").send({ correo: "admin@taskwood.com", password: "mala" });
    expect(res.status).toBe(401);
  });
  test("401 si el usuario está inactivo", async () => {
    Usuario.findOne.mockReturnValue({ select: () => usuarioBD({ activo: false }) });
    const res = await request(app).post("/auth/login").send({ correo: "admin@taskwood.com", password: "123456" });
    expect(res.status).toBe(401);
  });
  test("400 si faltan datos", async () => {
    const res = await request(app).post("/auth/login").send({});
    expect(res.status).toBe(400);
  });
});

describe("/usuarios (solo administrador)", () => {
  test("403 para otro rol", async () => {
    const t = "Bearer " + jwt.sign({ id: "x", rol: "comercial" }, env.jwtSecret);
    const res = await request(app).get("/usuarios").set("Authorization", t);
    expect(res.status).toBe(403);
  });
  test("201 crea usuario y guarda hash, no la contraseña", async () => {
    Usuario.ROLES = ["administrador", "comercial", "inventario", "produccion", "despacho"];
    Usuario.findOne.mockResolvedValue(null);
    Usuario.create.mockResolvedValue({ _id: "9" });
    const res = await request(app).post("/usuarios").set("Authorization", adminToken)
      .send({ nombre: "Ana", correo: "ana@taskwood.com", password: "secreta1", rol: "comercial" });
    expect(res.status).toBe(201);
    const guardado = Usuario.create.mock.calls[0][0];
    expect(guardado.passwordHash).not.toBe("secreta1");
    expect(guardado.password).toBeUndefined();
  });
  test("409 si el correo ya existe", async () => {
    Usuario.ROLES = ["administrador", "comercial"];
    Usuario.findOne.mockResolvedValue({ _id: "1" });
    const res = await request(app).post("/usuarios").set("Authorization", adminToken)
      .send({ nombre: "Ana", correo: "ana@taskwood.com", password: "secreta1", rol: "comercial" });
    expect(res.status).toBe(409);
  });
  test("400 con rol inválido", async () => {
    Usuario.ROLES = ["administrador"];
    const res = await request(app).post("/usuarios").set("Authorization", adminToken)
      .send({ nombre: "Ana", correo: "ana@taskwood.com", password: "secreta1", rol: "dios" });
    expect(res.status).toBe(400);
  });
});
