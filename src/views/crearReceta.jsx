import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import apiReceta from "../components/api/apiRecetas";
import Aviso from "../components/Aviso";
import Bol, { colorDe } from "../components/Bol";
import Espera from "../components/Espera";
import FotoPlato from "../components/FotoPlato";
import Icono from "../components/Icono";
import useReceta from "../components/useReceta";
import { mostrarIngrediente, sumarPesos } from "../utils/cantidades";
import {
  escribirIngredientes,
  escribirPasos,
  leerIngredientes,
  leerPasos,
  leerTiempos,
  tiempoCorto,
} from "../utils/lectura";

const redondear = (numero) => String(+numero.toFixed(1));

const Formulario = ({ id, receta }) => {
  const navigate = useNavigate();
  const ingredientesOriginales = receta?.ingredientes || [];
  const pasosOriginales = receta?.pasos || [];

  const [nombre, setNombre] = useState(receta?.Nombre_receta || "");
  const [textoIngredientes, setTextoIngredientes] = useState(() =>
    escribirIngredientes(ingredientesOriginales)
  );
  const [textoPasos, setTextoPasos] = useState(() =>
    escribirPasos(pasosOriginales)
  );
  const [img, setimg] = useState(receta?.img);
  // Mientras sea null, lo que rinde es la suma de los ingredientes.
  const [rindeEscrito, setRindeEscrito] = useState(
    receta?.CantidadTotal
      ? receta.CantidadTotal.slice(0, 2).map((x) => String(x ?? ""))
      : null
  );
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  const ingredientes = leerIngredientes(
    textoIngredientes,
    ingredientesOriginales
  );
  const pasos = leerPasos(textoPasos, pasosOriginales);
  const suma = sumarPesos(ingredientes);
  const [cantidad = "", unidad = ""] =
    rindeEscrito || (suma > 0 ? [redondear(suma), "g"] : ["", "g"]);
  const puedeSumar =
    rindeEscrito &&
    suma > 0 &&
    (cantidad !== redondear(suma) || unidad !== "g");
  const tiempos = pasos.flatMap((paso, i) =>
    leerTiempos(paso).map((tiempo) => `Paso ${i + 1}: ${tiempoCorto(tiempo)}`)
  );

  const validar = () => {
    const fallos = {};
    if (!nombre.trim()) fallos.nombre = "Escribe un nombre para la receta.";
    if (ingredientes.length === 0)
      fallos.ingredientes = "Escribe al menos un ingrediente.";
    if (pasos.length === 0) fallos.pasos = "Escribe al menos un paso.";
    if (!(parseFloat(cantidad) > 0) || !unidad.trim())
      fallos.rinde = "Escribe cuánto rinde y en qué unidad.";
    if (!img) fallos.foto = "Elige una foto para la receta.";
    return fallos;
  };

  const guardar = (e) => {
    e.preventDefault();
    const fallos = validar();
    setErrores(fallos);
    const [primero] = Object.keys(fallos);
    if (primero) {
      const campo = document.getElementById(primero);
      campo?.focus({ preventScroll: true });
      campo?.scrollIntoView?.({ block: "center" });
      return;
    }

    const datos = new FormData();
    datos.append("Nombre_receta", nombre.trim());
    datos.append("CantidadTotal", JSON.stringify([cantidad, unidad.trim()]));
    datos.append("ingredientes", JSON.stringify(ingredientes));
    datos.append("pasos", JSON.stringify(pasos));
    // Una foto nueva se envía como archivo; la que ya estaba, como sus datos.
    datos.append("img", img instanceof File ? img : JSON.stringify(img));

    setGuardando(true);
    const peticion = id
      ? apiReceta.updateRecipe(id, datos)
      : apiReceta.createRecipe(datos);
    peticion
      .then(() =>
        navigate(id ? `/detalleReceta/${id}` : "/", {
          state: { guardada: nombre.trim() },
        })
      )
      .catch(() => {
        setGuardando(false);
        setErrores({
          guardar:
            "No se pudo guardar. Lo que escribiste sigue aquí: revisa tu conexión y vuelve a intentarlo.",
        });
      });
  };

  const describir = (campo) => ({
    "aria-invalid": Boolean(errores[campo]),
    "aria-describedby": `ayuda-${campo}${
      errores[campo] ? ` error-${campo}` : ""
    }`,
  });
  const mostrarError = (campo) =>
    errores[campo] && (
      <p id={`error-${campo}`} className="campo-error">
        {errores[campo]}
      </p>
    );

  return (
    <form className="vista vista--escribir" onSubmit={guardar} noValidate>
      <div className="escribir__acciones">
        <Link
          to={id ? `/detalleReceta/${id}` : "/"}
          className="boton boton--celeste"
        >
          <Icono nombre="cerrar" />
          <span>
            Salir<span className="solo-ancho"> sin guardar</span>
          </span>
        </Link>
        <button
          type="submit"
          className="boton boton--grande boton--limon"
          disabled={guardando}
        >
          {guardando ? "Guardando…" : "Guardar receta"}
        </button>
      </div>

      <main className="escribir__texto">
        <h1 className="solo-lectores">
          {id ? "Editar receta" : "Nueva receta"}
        </h1>
        {errores.guardar && <Aviso>{errores.guardar}</Aviso>}

        <label htmlFor="nombre" className="escribir__etiqueta">
          Nombre de la receta
        </label>
        {/* Un textarea para que los nombres largos se lean enteros. */}
        <textarea
          id="nombre"
          className="escribir__nombre"
          rows={1}
          autoComplete="off"
          placeholder="Pan de campo"
          value={nombre}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={errores.nombre ? "error-nombre" : undefined}
          onChange={(e) => setNombre(e.target.value.replace(/\s*\n\s*/g, " "))}
        />
        {mostrarError("nombre")}

        <label htmlFor="ingredientes">Ingredientes</label>
        <p id="ayuda-ingredientes">
          Uno por línea, como te salga. También puedes pegar una lista.
        </p>
        <textarea
          id="ingredientes"
          rows={Math.max(6, textoIngredientes.split("\n").length + 1)}
          placeholder={"500 g de harina\n3 huevos\nsal al gusto"}
          value={textoIngredientes}
          {...describir("ingredientes")}
          onChange={(e) => setTextoIngredientes(e.target.value)}
        />
        {mostrarError("ingredientes")}

        <label htmlFor="pasos">Pasos</label>
        <p id="ayuda-pasos">
          Uno por línea. Si escribes un tiempo, se convierte en temporizador.
        </p>
        <textarea
          id="pasos"
          rows={Math.max(7, textoPasos.split("\n").length + 1)}
          placeholder={
            "Mezcla todo y deja reposar 40 minutos\nHornea 25 minutos"
          }
          value={textoPasos}
          {...describir("pasos")}
          onChange={(e) => setTextoPasos(e.target.value)}
        />
        {mostrarError("pasos")}
      </main>

      <aside className="escribir__resultado" aria-label="Así queda la receta">
        <div className="escribir__rinde">
          <FotoPlato img={img} onCambiar={setimg} error={errores.foto} />
          <div>
            <label htmlFor="rinde">Rinde</label>
            <div className="rinde">
              <input
                id="rinde"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="0"
                style={{
                  width: `${Math.max(2, cantidad.length) * 0.63 + 0.06}em`,
                }}
                value={cantidad}
                aria-invalid={Boolean(errores.rinde)}
                aria-describedby={errores.rinde ? "error-rinde" : undefined}
                onChange={(e) => setRindeEscrito([e.target.value, unidad])}
              />
              <input
                type="text"
                aria-label="Unidad de lo que rinde"
                autoCapitalize="none"
                style={{
                  width: `${Math.max(1, unidad.length) * 0.62 + 0.3}em`,
                }}
                value={unidad}
                onChange={(e) => setRindeEscrito([cantidad, e.target.value])}
              />
            </div>
            {puedeSumar && (
              <button
                type="button"
                className="enlace"
                onClick={() => setRindeEscrito(null)}
              >
                Usar la suma: {redondear(suma)} g
              </button>
            )}
            {mostrarError("rinde")}
          </div>
        </div>

        <Bol
          ingredientes={ingredientes}
          llenado={Math.min(3, suma / 900) || (ingredientes.length ? 0.6 : 0)}
        />

        <ul className="lectura">
          {ingredientes.map((ingrediente, i) => {
            const leido = mostrarIngrediente(ingrediente);
            return (
              <li key={i}>
                <i style={{ background: colorDe(i) }} />
                <span>{leido.nombre}</span>
                <strong>{leido.cantidad}</strong>
              </li>
            );
          })}
        </ul>
        {tiempos.length > 0 && (
          <ul className="tiempos" aria-label="Temporizadores">
            {tiempos.map((tiempo, i) => (
              <li key={i}>
                <Icono nombre="reloj" />
                {tiempo}
              </li>
            ))}
          </ul>
        )}
      </aside>
    </form>
  );
};

const CrearReceta = () => {
  const { id } = useParams();
  const { receta, error, cargar } = useReceta(id);

  if (id && !receta) return <Espera error={error} onReintentar={cargar} />;
  return <Formulario key={id || "nueva"} id={id} receta={receta} />;
};

export default CrearReceta;
