import { useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import Aviso from "../components/Aviso";
import Bol, { colorDe } from "../components/Bol";
import Cantidad from "../components/Cantidad";
import Encabezado from "../components/Encabezado";
import Espera from "../components/Espera";
import Icono from "../components/Icono";
import Plato from "../components/Plato";
import useReceta from "../components/useReceta";
import { mostrarIngrediente } from "../utils/cantidades";
import { leerTiempos, tiempoCorto } from "../utils/lectura";

const contar = (n, singular, plural) => `${n} ${n === 1 ? singular : plural}`;

// El título ocupa todo lo que puede sin que se corte su palabra más larga.
const letrasDe = (nombre) =>
  Math.max(5, nombre.length / 3, ...nombre.split(/\s+/).map((x) => x.length));

const Detalle = ({ id, receta }) => {
  const { state } = useLocation();
  const [parametros, setParametros] = useSearchParams();
  const [marcados, setMarcados] = useState({});

  const [cantidad, unidad] = receta.CantidadTotal || [];
  const base = parseFloat(cantidad) || 0;
  const pedido = parseFloat(parametros.get("total"));
  const total = pedido > 0 && base > 0 ? pedido : base;
  const factor = base > 0 ? total / base : 1;

  // La cantidad va en la dirección: sobrevive a recargar y pasa al modo cocina.
  const cambiarTotal = (nuevo) =>
    setParametros(Math.abs(nuevo - base) < 0.001 ? {} : { total: nuevo }, {
      replace: true,
      state,
    });

  const cocinar = `/cocinar/${id}${factor === 1 ? "" : `?total=${total}`}`;
  const conPaso = (paso) => `${cocinar}${factor === 1 ? "?" : "&"}paso=${paso}`;

  return (
    <div className="vista vista--receta">
      <div className="cartel">
        <Encabezado>
          <Link to={`/editarReceta/${id}`} className="boton boton--blanco">
            Editar
          </Link>
          <Link to="/" className="boton boton--blanco solo-ancho">
            Todas las recetas
          </Link>
        </Encabezado>
        <div className="cartel__texto">
          {state?.guardada && (
            <Aviso tipo="exito">Se guardaron los cambios.</Aviso>
          )}
          <h1 style={{ "--letras": letrasDe(receta.Nombre_receta) }}>
            {receta.Nombre_receta}
          </h1>
          <p>
            {contar(receta.ingredientes.length, "ingrediente", "ingredientes")},{" "}
            {contar(receta.pasos.length, "paso", "pasos")}
          </p>
          {receta.pasos.length > 0 && (
            <Link to={cocinar} className="boton boton--grande boton--azul">
              Empezar a cocinar
              <Icono nombre="siguiente" />
            </Link>
          )}
        </div>
        <Plato
          img={receta.img}
          alt={receta.Nombre_receta}
          className="cartel__plato"
        />
      </div>

      <main>
        {base > 0 && (
          <Cantidad
            base={base}
            unidad={unidad}
            total={total}
            onCambiar={cambiarTotal}
          />
        )}

        {receta.ingredientes.length > 0 && (
          <section className="mezcla" aria-labelledby="titulo-ingredientes">
            <Bol ingredientes={receta.ingredientes} llenado={factor} />
            <div>
              <h2 id="titulo-ingredientes">Ingredientes</h2>
              <ul className="ingredientes">
                {receta.ingredientes.map((ingrediente, i) => {
                  const { cantidad, nombre } = mostrarIngrediente(
                    ingrediente,
                    factor
                  );
                  return (
                    <li key={i}>
                      <label>
                        <input
                          type="checkbox"
                          style={{ "--color": colorDe(i) }}
                          checked={Boolean(marcados[i])}
                          onChange={(e) =>
                            setMarcados({ ...marcados, [i]: e.target.checked })
                          }
                        />
                        <span className="ingredientes__nombre">{nombre}</span>
                        <span
                          className={`ingredientes__cantidad${
                            cantidad.length > 9 ? " larga" : ""
                          }`}
                        >
                          {cantidad}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {receta.pasos.length > 0 && (
          <section className="pasos" aria-labelledby="titulo-pasos">
            <h2 id="titulo-pasos">Pasos</h2>
            <ol>
              {receta.pasos.map((paso, i) => {
                const tiempos = leerTiempos(paso);
                return (
                  <li key={i}>
                    <span className="pasos__numero" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <p>{paso}</p>
                      {tiempos.length > 0 && (
                        <Link
                          to={conPaso(i + 1)}
                          className="boton boton--blanco"
                        >
                          <Icono nombre="reloj" />
                          <span className="solo-lectores">Temporizador: </span>
                          {tiempos.map(tiempoCorto).join(" + ")}
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </main>
    </div>
  );
};

const DetalleReceta = () => {
  const { id } = useParams();
  const { receta, error, cargar } = useReceta(id);

  if (!receta) return <Espera error={error} onReintentar={cargar} />;
  return <Detalle key={id} id={id} receta={receta} />;
};

export default DetalleReceta;
