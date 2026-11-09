const mongoose = require("mongoose");

const productoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: [true, "El nombre es obligatorio"], trim: true, maxlength: 120 },
    categoria: {
      type: String,
      required: [true, "La categoría es obligatoria"],
      enum: ["Madera", "Herrajes", "Acabados", "Colchones"]
    },
    stock: { type: Number, required: [true, "El stock es obligatorio"], min: [0, "El stock no puede ser negativo"] },
    minimo: { type: Number, required: [true, "El stock mínimo es obligatorio"], min: [0, "El mínimo no puede ser negativo"] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Producto", productoSchema);
