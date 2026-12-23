import { useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Cocinar from "./views/cocinar";
import CrearReceta from "./views/crearReceta";
import DetalleReceta from "./views/detalleReceta";
import Recetas from "./views/recetas";
import Encabezado from "./components/Encabezado";

const NoExiste = () => (
  <div className="vista vista--inicio">
    <Encabezado />
    <main className="espera">
      <h1>Esta página no existe</h1>
      <Link to="/" className="boton boton--mantequilla">
        Ver las recetas
      </Link>
    </main>
  </div>
);

function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Recetas />} />
      <Route path="/ver" element={<Navigate to="/" replace />} />
      <Route path="/crear" element={<CrearReceta />} />
      <Route path="/editarReceta/:id" element={<CrearReceta />} />
      <Route path="/detalleReceta/:id" element={<DetalleReceta />} />
      <Route path="/cocinar/:id" element={<Cocinar />} />
      <Route path="*" element={<NoExiste />} />
    </Routes>
  );
}

export default App;
