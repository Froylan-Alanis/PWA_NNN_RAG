import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import os from "os";
import pool from "./db.js";
import router from "./routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", router);

app.get("/", (req, res) => {
  res.json({ mensaje: "Backend funcionando correctamente" });
});

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (let iface in interfaces) {
    for (let net of interfaces[iface]) {
      if (net.family === "IPv4" && !net.internal) {
        return net.address;
      }
    }
  }
  return "localhost";
}

const PORT = process.env.PORT || 3000;

app.get("/test-db", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 + 1 AS resultado");
    res.json({ ok: true, resultado: rows[0].resultado });
  } catch (error) {
    res.json({ ok: false, error });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Servidor backend corriendo:");
  console.log(`  ➤ PC:      http://localhost:${PORT}`);
  console.log(`  ➤ Celular: http://${getLocalIP()}:${PORT}`);
});
