import { Link } from "react-router-dom";
import "../styles.css";

export default function Resultados(props) {
  const datos = props.location?.state?.datos || [];

  return (
    <div className="container-centered">

      <div className="header-menu">
        <Link to="/historial">RESULTADOS</Link>
        <Link to="/">SALIR</Link>
      </div>

      <h3>RESULTADOS DE LA BÚSQUEDA</h3>

      {datos.map((r, i) => (
        <div className="card" key={i}>
          <b>DIAGNÓSTICO</b> | {r.libro}
        </div>
      ))}

    </div>
  );
}
