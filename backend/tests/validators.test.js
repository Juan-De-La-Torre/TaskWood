const { validarProducto, validarCorreo } = require("../src/utils/validators");

describe("validarProducto", () => {
  const valido = { nombre: "Tablero MDF", categoria: "Madera", stock: 10, minimo: 3 };

  test("acepta un producto válido", () => {
    expect(validarProducto(valido)).toEqual([]);
  });
  test("rechaza cuando falta el nombre", () => {
    expect(validarProducto({ ...valido, nombre: "  " })).toContain("El nombre es obligatorio");
  });
  test("rechaza stock no numérico o negativo", () => {
    expect(validarProducto({ ...valido, stock: "abc" })).toHaveLength(1);
    expect(validarProducto({ ...valido, stock: -1 })).toHaveLength(1);
  });
  test("rechaza categoría fuera del catálogo", () => {
    expect(validarProducto({ ...valido, categoria: "Otra" })).toHaveLength(1);
  });
  test("cuerpo vacío genera 4 errores", () => {
    expect(validarProducto({})).toHaveLength(4);
  });
  test("modo parcial solo valida los campos enviados", () => {
    expect(validarProducto({ stock: 5 }, { parcial: true })).toEqual([]);
    expect(validarProducto({ stock: -5 }, { parcial: true })).toHaveLength(1);
  });
});

describe("validarCorreo", () => {
  test("formatos", () => {
    expect(validarCorreo("a@b.com")).toBe(true);
    expect(validarCorreo("sin-arroba")).toBe(false);
    expect(validarCorreo(null)).toBe(false);
  });
});
