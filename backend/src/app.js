const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const { noEncontrado, manejarErrores } = require("./middlewares/errorHandler");

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get("/", (req, res) => res.send("Servidor Taskwood funcionando correctamente"));
app.use("/auth", require("./routes/auth.routes"));
app.use("/productos", require("./routes/productos.routes"));
app.use("/usuarios", require("./routes/usuarios.routes"));

app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;
