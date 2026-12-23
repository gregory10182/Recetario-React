import Aviso from "./Aviso";
import Encabezado from "./Encabezado";

// Lo que se ve mientras una receta carga, o si no se pudo abrir.
const Espera = ({ error, onReintentar }) => (
  <div className="vista vista--inicio">
    <Encabezado />
    <main className="espera">
      {error ? (
        <Aviso accion="Reintentar" onAccion={onReintentar}>
          No se pudo abrir la receta. Revisa tu conexión y vuelve a intentarlo.
        </Aviso>
      ) : (
        <p role="status">Abriendo la receta…</p>
      )}
    </main>
  </div>
);

export default Espera;
