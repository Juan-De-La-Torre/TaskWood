const express = require("express");

const mongoose = require("mongoose");

const cors = require("cors");

const Producto = require("./models/Producto");

const app = express();

app.use(cors());

app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/taskwood")
.then(() => {

    console.log("MongoDB conectado correctamente");

})
.catch((error) => {

    console.log(error);

});

const PORT = 3000;


app.get("/", (req, res) => {

    res.send("Servidor Taskwood funcionando correctamente");

});

app.get("/productos", async (req, res) => {

    try {

        const productos = await Producto.find();

        res.json(productos);

    } catch (error) {

        res.status(500).json({
            mensaje: "Error al obtener los productos"
        });

    }

});

app.post("/productos", async (req, res) => {

    try {

        const producto = new Producto(req.body);

        await producto.save();

        res.status(201).json({
            mensaje: "Producto guardado correctamente"
        });

    } catch (error) {

        res.status(500).json({
            mensaje: "Error al guardar el producto"
        });

    }

});

app.listen(PORT, () => {

    console.log(`Servidor iniciado en http://localhost:${PORT}`);

});