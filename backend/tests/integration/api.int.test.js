// Pruebas de integración: API + MongoDB REAL.
// Uso: MONGODB_URI_TEST=mongodb://127.0.0.1:27017/taskwood_test npm run test:integration
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../../src/app");
const Usuario = require("../../src/models/Usuario");
const Producto = require("../../src/models/Producto");
const { hashPassword } = require("../../src/services/auth.service");

const URI = process.env.MONGODB_URI_TEST;
const suite = URI ? describe : describe.skip;

suite("Integración con MongoDB", () => {
  let tokenAdmin, tokenDespacho, idProducto;

  beforeAll(async () => {
    await mongoose.connect(URI);
    await mongoose.connection.dropDatabase();
    await Usuario.create({ nombre: "Admin", correo: "admin@taskwood.com", rol: "administrador", passwordHash: await hashPassword("123456") });
    await Usuario.create({ nombre: "Despacho", correo: "desp@taskwood.com", rol: "despacho", passwordHash: await hashPassword("clave123") });
  });
  afterAll(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

  test("CU01 login administrador", async () => {
    const r = await request(app).post("/auth/login").send({ correo: "admin@taskwood.com", password: "123456" });
    expect(r.status).toBe(200);
    tokenAdmin = "Bearer " + r.body.token;
  });
  test("CU01 login con clave incorrecta -> 401", async () => {
    const r = await request(app).post("/auth/login").send({ correo: "admin@taskwood.com", password: "x" });
    expect(r.status).toBe(401);
  });
  test("CU01 admin crea usuario y el correo duplicado da 409", async () => {
    const body = { nombre: "Inv", correo: "inv@taskwood.com", password: "secreta1", rol: "inventario" };
    expect((await request(app).post("/usuarios").set("Authorization", tokenAdmin).send(body)).status).toBe(201);
    expect((await request(app).post("/usuarios").set("Authorization", tokenAdmin).send(body)).status).toBe(409);
    const guardado = await Usuario.findOne({ correo: "inv@taskwood.com" }).select("+passwordHash");
    expect(guardado.passwordHash).not.toBe("secreta1");
  });
  test("CU01 la lista de usuarios no expone el hash", async () => {
    const r = await request(app).get("/usuarios").set("Authorization", tokenAdmin);
    expect(r.status).toBe(200);
    expect(JSON.stringify(r.body)).not.toMatch(/passwordHash/);
  });
  test("CU01 usuario desactivado no puede ingresar", async () => {
    const u = await Usuario.findOne({ correo: "inv@taskwood.com" });
    await request(app).patch(`/usuarios/${u._id}`).set("Authorization", tokenAdmin).send({ activo: false });
    const r = await request(app).post("/auth/login").send({ correo: "inv@taskwood.com", password: "secreta1" });
    expect(r.status).toBe(401);
  });
  test("CU03 crear producto", async () => {
    const r = await request(app).post("/productos").set("Authorization", tokenAdmin).send({ nombre: "Tablero MDF", categoria: "Madera", stock: 4, minimo: 5 });
    expect(r.status).toBe(201);
    idProducto = r.body.producto._id;
  });
  test("CU03 datos inválidos -> 400 y no se guardan", async () => {
    const antes = await Producto.countDocuments();
    const r = await request(app).post("/productos").set("Authorization", tokenAdmin).send({ categoria: "Madera", stock: -1 });
    expect(r.status).toBe(400);
    expect(await Producto.countDocuments()).toBe(antes);
  });
  test("CU03 listar y consultar por id", async () => {
    expect((await request(app).get("/productos").set("Authorization", tokenAdmin)).body).toHaveLength(1);
    expect((await request(app).get(`/productos/${idProducto}`).set("Authorization", tokenAdmin)).body.nombre).toBe("Tablero MDF");
  });
  test("CU03 id mal formado -> 400; inexistente -> 404", async () => {
    expect((await request(app).get("/productos/abc").set("Authorization", tokenAdmin)).status).toBe(400);
    expect((await request(app).get(`/productos/${new mongoose.Types.ObjectId()}`).set("Authorization", tokenAdmin)).status).toBe(404);
  });
  test("CU03 actualizar stock", async () => {
    const r = await request(app).put(`/productos/${idProducto}`).set("Authorization", tokenAdmin).send({ stock: 30 });
    expect(r.status).toBe(200);
    expect(r.body.producto.stock).toBe(30);
  });
  test("Seguridad: sin token 401; rol despacho puede leer pero no borrar (403)", async () => {
    expect((await request(app).get("/productos")).status).toBe(401);
    const l = await request(app).post("/auth/login").send({ correo: "desp@taskwood.com", password: "clave123" });
    tokenDespacho = "Bearer " + l.body.token;
    expect((await request(app).get("/productos").set("Authorization", tokenDespacho)).status).toBe(200);
    expect((await request(app).delete(`/productos/${idProducto}`).set("Authorization", tokenDespacho)).status).toBe(403);
  });
  test("CU03 eliminar producto", async () => {
    expect((await request(app).delete(`/productos/${idProducto}`).set("Authorization", tokenAdmin)).status).toBe(200);
    expect(await Producto.countDocuments()).toBe(0);
  });
});
