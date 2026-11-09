const path = require("path");
const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const { noEncontrado, manejarErrores } = require("./middlewares/errorHandler");

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get("/salud", (req, res) => res.json({ estado: "ok", servicio: "Taskwood API" }));
app.use("/auth", require("./routes/auth.routes"));
app.use("/productos", require("./routes/productos.routes"));
app.use("/usuarios", require("./routes/usuarios.routes"));

// El mismo servicio entrega el frontend (un solo despliegue, una sola URL)
app.use(express.static(path.join(__dirname, "../../frontend")));

app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;
