import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

/**
 * ÚNICA conexión de base de datos para TODO el backend.
 * Se exporta como 'pool' para que todos los módulos lo usen igual.
 */
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "nnn",
});

export const db = pool;
export default pool;
