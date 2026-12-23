import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import apiReceta from "../components/api/apiRecetas";
import Aviso from "../components/Aviso";
import Encabezado from "../components/Encabezado";
import Icono from "../components/Icono";
import Plato from "../components/Plato";
import { formatearNumero } from "../utils/cantidades";
import { normalizar } from "../utils/lectura";

const rinde = ({ CantidadTotal }) => {
  try {
    const [cantidad, unidad] =
      typeof CantidadTotal === "string"
        ? JSON.parse(CantidadTotal)
        : CantidadTotal;
    return [formatearNumero(cantidad), unidad].filter(Boolean).join(" ");
  } catch {
    return "";
  }
};

const Recetas = () => {
  const { state } = useLocation();
  const [recetas, setrecetas] = useState(null);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [destacada, setDestacada] = useState(0);
  const [vueltas, setVueltas] = useState(0);

  const cargar = useCallback(() => {
    setError(false);
    apiReceta
      .getAll()
      .then((res) => {
        const lista = Array.isArray(res) ? res : [];
        setrecetas(lista);
        setDestacada(Math.floor(Math.random() * lista.length));
      })
      .catch(() => setError(true));
  }, []);

  useEffect(cargar, [cargar]);

  const elegirPorMi = () => {
    // Un salto de al menos uno, para que nunca repita la que ya se ve.
    const salto = 1 + Math.floor(Math.random() * (recetas.length - 1));
    setDestacada((destacada + salto) % recetas.length);
    setVueltas(vueltas + 1);
  };

  const visibles = (recetas || []).filter((receta) =>
    normalizar(receta.Nombre_receta).includes(normalizar(busqueda.trim()))
  );
  const principal = recetas?.[destacada];

  return (
    <div className="vista vista--inicio">
      <Encabezado>
        <Link to="/crear" className="boton boton--limon">
          <Icono nombre="mas" />
          Nueva receta
        </Link>
      </Encabezado>

      <main className="inicio">
        {state?.guardada && (
          <Aviso tipo="exito">Se guardó “{state.guardada}”.</Aviso>
        )}

        <section className="portada">
          <h1>¿Qué cocinamos hoy?</h1>
          {principal && (
            <Link
              to={`/detalleReceta/${principal._id}`}
              className="portada__plato"
            >
              <div style={{ transform: `rotate(${vueltas * 360}deg)` }}>
                <Plato img={principal.img} />
              </div>
              <span>{principal.Nombre_receta}</span>
            </Link>
          )}
          {recetas?.length > 0 && (
            <div className="portada__acciones">
              <label className="buscador">
                <Icono nombre="buscar" />
                <input
                  type="search"
                  aria-label="Buscar una receta"
                  placeholder="Buscar una receta"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </label>
              {recetas.length > 1 && (
                <button
                  type="button"
                  className="boton boton--grande boton--mantequilla"
                  onClick={elegirPorMi}
                >
                  <Icono nombre="azar" />
                  Elige por mí
                </button>
              )}
            </div>
          )}
        </section>

        {error && (
          <Aviso accion="Reintentar" onAccion={cargar}>
            No se pudieron cargar las recetas. Revisa tu conexión y vuelve a
            intentarlo.
          </Aviso>
        )}

        {!recetas && !error && (
          <div className="mesa" role="status" aria-label="Cargando recetas">
            {[0, 1, 2].map((i) => (
              <Plato key={i} className="plato--cargando" />
            ))}
          </div>
        )}

        {recetas?.length === 0 && (
          <div className="vacio">
            <h2>Todavía no hay recetas</h2>
            <p>Escribe la primera como te la sabes y la app la ordena.</p>
            <Link
              to="/crear"
              className="boton boton--grande boton--mantequilla"
            >
              Escribir la primera
            </Link>
          </div>
        )}

        {recetas?.length > 0 && visibles.length === 0 && (
          <div className="vacio" role="status">
            <h2>Ninguna receta se llama “{busqueda}”</h2>
            <button
              type="button"
              className="boton boton--mantequilla"
              onClick={() => setBusqueda("")}
            >
              Ver todas
            </button>
          </div>
        )}

        {visibles.length > 0 && (
          <ul className="mesa">
            {visibles.map((receta) => (
              <li key={receta._id}>
                <Link to={`/detalleReceta/${receta._id}`}>
                  <Plato img={receta.img} />
                  <h2>{receta.Nombre_receta}</h2>
                  <p>{rinde(receta)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};

export default Recetas;
