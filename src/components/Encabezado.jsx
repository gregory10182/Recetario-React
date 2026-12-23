import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const Encabezado = ({ children }) => (
  <header className="encabezado">
    <Link to="/" className="encabezado__logo">
      <img
        src={logo}
        alt="Recetario PF, ir al inicio"
        width="241"
        height="260"
      />
    </Link>
    <nav>{children}</nav>
  </header>
);

export default Encabezado;
