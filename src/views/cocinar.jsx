import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { colorDe } from "../components/Bol";
import Espera from "../components/Espera";
import Icono from "../components/Icono";
import Plato from "../components/Plato";
import useReceta from "../components/useReceta";
import useTemporizadores from "../components/useTemporizadores";
import { mostrarIngrediente } from "../utils/cantidades";
import {
  ingredientesDelPaso,
  leerTiempos,
  reloj,
  tiempoCorto,
} from "../utils/lectura";

// Mantiene la pantalla encendida mientras se cocina, donde el navegador lo permita.
const usePantallaEncendida = () => {
  useEffect(() => {
    if (!navigator.wakeLock) return;
    let bloqueo;
    let montado = true;
    const pedir = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock
        .request("screen")
        .then((nuevo) => {
          if (montado) bloqueo = nuevo;
          else nuevo.release();
        })
        .catch(() => {});
    };
    pedir();
    // El navegador lo suelta al cambiar de pestaña: hay que volver a pedirlo.
    document.addEventListener("visibilitychange", pedir);
    return () => {
      montado = false;
      document.removeEventListener("visibilitychange", pedir);
      bloqueo?.release();
    };
  }, []);
};

const Temporizador = ({ duracion, resta, corre, onAlternar }) => (
  <div className="temporizador">
    <div className="temporizador__esfera">
      <svg viewBox="0 0 440 440" aria-hidden="true">
        <circle cx="220" cy="220" r="196" />
        <circle
          cx="220"
          cy="220"
          r="196"
          pathLength="100"
          className="temporizador__arco"
          strokeDasharray={`${(resta / duracion) * 100} 100`}
          transform="rotate(-90 220 220)"
          visibility={resta > 0 ? "visible" : "hidden"}
        />
      </svg>
      <span role="timer" className={resta >= 3600 ? "con-horas" : undefined}>
        {reloj(resta)}
      </span>
    </div>
    <button
      type="button"
      className="boton boton--grande boton--limon"
      onClick={onAlternar}
    >
      {corre
        ? "Pausar"
        : resta === 0
        ? "Repetir"
        : resta < duracion
        ? "Seguir"
        : "Iniciar"}
    </button>
  </div>
);

const Cocina = ({ id, receta }) => {
  const [parametros] = useSearchParams();
  const { pasos, ingredientes } = receta;
  const [actual, setActual] = useState(() => {
    const pedido = parseInt(parametros.get("paso"), 10) || 1;
    return Math.min(Math.max(pedido, 1), pasos.length) - 1;
  });
  const [elegido, setElegido] = useState(0);
  const { ver, alternar, activos, olvidar } = useTemporizadores(id);
  const textoRef = useRef(null);
  usePantallaEncendida();

  const base = parseFloat(receta.CantidadTotal?.[0]) || 0;
  const total = parseFloat(parametros.get("total"));
  const factor = base > 0 && total > 0 ? total / base : 1;
  const volver = `/detalleReceta/${id}${factor === 1 ? "" : `?total=${total}`}`;

  const paso = pasos[actual];
  const tiempos = leerTiempos(paso);
  const usados = ingredientesDelPaso(paso, ingredientes);
  const clave = `${actual}-${elegido}`;
  const otros = activos.filter((x) => x !== clave);

  const ir = (destino, tiempo = 0) => {
    setActual(destino);
    setElegido(tiempo);
    textoRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };

  return (
    <main className="vista vista--cocina">
      <div className="cocina__cabecera">
        <strong>{receta.Nombre_receta}</strong>
        <Link to={volver} className="boton boton--noche">
          <Icono nombre="cerrar" />
          Salir
        </Link>
      </div>

      <nav className="cocina__barras" aria-label="Pasos">
        {pasos.map((_, i) => (
          <button
            type="button"
            key={i}
            aria-label={`Ir al paso ${i + 1}`}
            aria-current={i === actual ? "step" : undefined}
            className={i < actual ? "hecho" : undefined}
            onClick={() => ir(i)}
          />
        ))}
      </nav>

      {otros.length > 0 && (
        <div className="cocina__otros">
          {otros.map((otra) => {
            const [p, t] = otra.split("-").map(Number);
            const { resta } = ver(otra);
            return (
              <button
                type="button"
                key={otra}
                className={
                  resta === 0 ? "boton boton--limon" : "boton boton--noche"
                }
                onClick={() => ir(p, t)}
              >
                <Icono nombre="reloj" />
                Paso {p + 1}: {resta === 0 ? "¡listo!" : reloj(resta)}
              </button>
            );
          })}
        </div>
      )}

      <div className="cocina__paso">
        <div>
          <p className="cocina__numero">
            Paso {actual + 1} de {pasos.length}
          </p>
          <h1
            ref={textoRef}
            tabIndex={-1}
            className={paso.length > 160 ? "largo" : undefined}
          >
            {paso}
          </h1>
          {usados.length > 0 && (
            <ul
              className="cocina__usados"
              aria-label="Ingredientes de este paso"
            >
              {usados.map((ingrediente, i) => {
                const { cantidad, nombre } = mostrarIngrediente(
                  ingrediente,
                  factor
                );
                return (
                  <li key={i}>
                    <i
                      style={{
                        background: colorDe(ingredientes.indexOf(ingrediente)),
                      }}
                    />
                    <strong>{cantidad}</strong> {nombre}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          {tiempos.length > 1 && (
            <div
              className="alternador"
              role="group"
              aria-label="Temporizadores"
            >
              {tiempos.map((tiempo, i) => (
                <button
                  type="button"
                  key={i}
                  aria-pressed={i === elegido}
                  onClick={() => setElegido(i)}
                >
                  {tiempoCorto(tiempo)}
                </button>
              ))}
            </div>
          )}
          {tiempos.length > 0 ? (
            <Temporizador
              duracion={tiempos[elegido]}
              {...ver(clave, tiempos[elegido])}
              onAlternar={() => alternar(clave, tiempos[elegido])}
            />
          ) : (
            <Plato img={receta.img} className="cocina__plato" />
          )}
          <p className="solo-lectores" role="status">
            {activos
              .filter((x) => ver(x).resta === 0)
              .map((x) => `Terminó el tiempo del paso ${parseInt(x, 10) + 1}.`)
              .join(" ")}
          </p>
        </div>
      </div>

      <div className="cocina__pie">
        {actual > 0 && (
          <button
            type="button"
            className="boton boton--enorme boton--noche"
            onClick={() => ir(actual - 1)}
          >
            <Icono nombre="atras" />
            Anterior
          </button>
        )}
        {actual < pasos.length - 1 ? (
          <button
            type="button"
            className="boton boton--enorme boton--mantequilla"
            onClick={() => ir(actual + 1)}
          >
            Siguiente
            <Icono nombre="siguiente" />
          </button>
        ) : (
          <Link
            to={volver}
            className="boton boton--enorme boton--limon"
            onClick={olvidar}
          >
            Listo, a comer
          </Link>
        )}
      </div>
    </main>
  );
};

const Cocinar = () => {
  const { id } = useParams();
  const { receta, error, cargar } = useReceta(id);

  if (!receta) return <Espera error={error} onReintentar={cargar} />;
  if (receta.pasos.length === 0) {
    return (
      <main className="vista vista--cocina">
        <h1>Esta receta todavía no tiene pasos</h1>
        <Link
          to={`/editarReceta/${id}`}
          className="boton boton--grande boton--limon"
        >
          Escribir los pasos
        </Link>
      </main>
    );
  }
  return <Cocina key={id} id={id} receta={receta} />;
};

export default Cocinar;
