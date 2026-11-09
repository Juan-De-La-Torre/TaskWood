const mongoose = require("mongoose");
const env = require("./src/config/env");
const app = require("./src/app");

mongoose
  .connect(env.mongoUri)
  .then(() => {
    console.log("MongoDB conectado correctamente");
    app.listen(env.port, () => console.log(`Servidor iniciado en http://localhost:${env.port}`));
  })
  .catch((error) => {
    console.error("No fue posible conectar con MongoDB:", error.message);
    process.exit(1);
  });
