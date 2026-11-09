// Pruebas de la capa HTTP + controlador con el modelo simulado (sin base de datos real).
jest.mock("../src/models/Producto");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const env = require("../src/config/env");
const Producto = require("../src/models/Producto");
const app = require("../src/app");

const token = (rol) => "Bearer " + jwt.sign({ id: "u1", rol }, env.jwtSecret);
const valido = { nombre: "Bisagra", categoria: "Herrajes", stock: 20, minimo: 5 };

beforeEach(() => jest.resetAllMocks());

describe("GET /productos", () => {
  test("401 sin token", async () => {
    const res = await request(app).get("/productos");
    expect(res.status).toBe(401);
  });
  test("200 lista productos para cualquier rol autenticado", async () => {
    Producto.find.mockReturnValue({ sort: () => Promise.resolve([{ ...valido, _id: "1" }]) });
    const res = await request(app).get("/productos").set("Authorization", token("despacho"));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});

describe("POST /productos", () => {
  test("201 crea con rol inventario", async () => {
    Producto.create.mockResolvedValue({ ...valido, _id: "1" });
    const res = await request(app).post("/productos").set("Authorization", token("inventario")).send(valido);
    expect(res.status).toBe(201);
    expect(Producto.create).toHaveBeenCalledWith(valido);
  });
  test("400 con datos inválidos (ya no responde 500)", async () => {
    const res = await request(app).post("/productos").set("Authorization", token("administrador")).send({ categoria: "Madera" });
    expect(res.status).toBe(400);
    expect(res.body.errores.length).toBeGreaterThan(0);
    expect(Producto.create).not.toHaveBeenCalled();
  });
  test("403 con rol sin permiso", async () => {
    const res = await request(app).post("/productos").set("Authorization", token("comercial")).send(valido);
    expect(res.status).toBe(403);
  });
  test("ignora campos no permitidos", async () => {
    Producto.create.mockResolvedValue({ _id: "1" });
    await request(app).post("/productos").set("Authorization", token("administrador")).send({ ...valido, rol: "hack" });
    expect(Producto.create).toHaveBeenCalledWith(valido);
  });
});

describe("PUT y DELETE /productos/:id", () => {
  test("PUT 200 actualiza", async () => {
    Producto.findByIdAndUpdate.mockResolvedValue({ ...valido, stock: 50 });
    const res = await request(app).put("/productos/1").set("Authorization", token("administrador")).send({ stock: 50 });
    expect(res.status).toBe(200);
  });
  test("PUT 404 si no existe", async () => {
    Producto.findByIdAndUpdate.mockResolvedValue(null);
    const res = await request(app).put("/productos/1").set("Authorization", token("administrador")).send({ stock: 50 });
    expect(res.status).toBe(404);
  });
  test("DELETE 200 elimina", async () => {
    Producto.findByIdAndDelete.mockResolvedValue({ _id: "1" });
    const res = await request(app).delete("/productos/1").set("Authorization", token("inventario"));
    expect(res.status).toBe(200);
  });
  test("DELETE 404 si no existe", async () => {
    Producto.findByIdAndDelete.mockResolvedValue(null);
    const res = await request(app).delete("/productos/1").set("Authorization", token("inventario"));
    expect(res.status).toBe(404);
  });
});

describe("rutas generales", () => {
  test("GET /salud responde servidor activo", async () => {
    const res = await request(app).get("/salud");
    expect(res.body.estado).toBe("ok");
  });
  test("404 en ruta inexistente", async () => {
    const res = await request(app).get("/clientes");
    expect(res.status).toBe(404);
  });
});
