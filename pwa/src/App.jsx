import { BrowserRouter, Routes, Route } from "react-router-dom"
import Login from "./pages/login"
import Home from "./pages/home"
import Buscar from "./pages/buscar"
import Historial from "./pages/historial"
import Detalle from "./pages/detalle";
import Registro from "./pages/registro";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/buscar" element={<Buscar />} />
        <Route path="/historial" element={<Historial />} />
        <Route path="/historial/detalle/:id" element={<Detalle />} />
        <Route path="/registro" element={<Registro />} />
      </Routes>
    </BrowserRouter>
  )
}
