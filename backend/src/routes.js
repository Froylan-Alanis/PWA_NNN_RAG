import express from "express";
import { crearUsuario, obtenerUsuarios } from "./controllers/usuarios.controller.js";
import { login } from "./controllers/auth.controller.js";
import { buscarRAG } from "./controllers/rag.controller.js";
import { obtenerHistorial } from "./controllers/historial.controller.js";
import { obtenerDetalleBusqueda } from "./controllers/historial.controller.js";
import { validarSesion } from "./middlewares/sesion.middleware.js";

const router = express.Router();
// Usuarios
router.post("/usuarios", crearUsuario);
router.get("/usuarios", obtenerUsuarios);

// Login (sin middleware)
router.post("/login", login);

// RAG (protegido)
router.post("/rag/buscar", validarSesion, buscarRAG);

// Historial (protegido)
router.get("/historial/:id_usuario", validarSesion, obtenerHistorial);
router.get("/historial/detalle/:id", validarSesion, obtenerDetalleBusqueda);
export default router;
