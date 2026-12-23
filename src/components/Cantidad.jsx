import { useState } from "react";
import { esPesoOVolumen } from "../utils/cantidades";

const ATAJOS = [
  { factor: 0.5, texto: "Media" },
  { factor: 1, texto: "Original" },
  { factor: 2, texto: "Doble" },
  { factor: 3, texto: "Triple" },
];

const aTexto = (numero) => String(+numero.toFixed(2));

// Paso del deslizador según el tamaño: de 10 en 10 gramos, de 1 en 1 galletas.
const pasoPara = (base) => (base >= 100 ? 10 : base >= 10 ? 1 : 0.25);

const Cantidad = ({ base, unidad, total, onCambiar }) => {
  const [texto, setTexto] = useState(aTexto(total));
  const [porPiezas, setPorPiezas] = useState(false);
  const [piezas, setPiezas] = useState("1");
  const [porPieza, setPorPieza] = useState("");
  const paso = pasoPara(base);

  const cambiar = (nuevo) => {
    setTexto(nuevo);
    const numero = parseFloat(nuevo);
    // Un campo vacío a medio escribir no debe dejar la receta en cero.
    if (!(numero > 0)) return;
    onCambiar(numero);
    if (parseFloat(piezas) > 0)
      setPorPieza(aTexto(numero / parseFloat(piezas)));
  };

  const cambiarPiezas = (nuevasPiezas, nuevoPorPieza) => {
    setPiezas(nuevasPiezas);
    setPorPieza(nuevoPorPieza);
    const numero = parseFloat(nuevasPiezas) * parseFloat(nuevoPorPieza);
    if (!(numero > 0)) return;
    setTexto(aTexto(numero));
    onCambiar(numero);
  };

  const abrirPiezas = () => {
    const n = parseFloat(piezas) > 0 ? parseFloat(piezas) : 1;
    setPiezas(String(n));
    setPorPieza(aTexto(total / n));
    setPorPiezas(true);
  };

  const sumarPieza = (cuantas) => {
    const n = Math.max(1, (Math.round(parseFloat(piezas)) || 1) + cuantas);
    const cada = parseFloat(porPieza) > 0 ? porPieza : aTexto(total / n);
    cambiarPiezas(String(n), cada);
  };

  return (
    <section className="cantidad" aria-labelledby="titulo-cantidad">
      <div>
        {esPesoOVolumen(unidad) && (
          <div
            className="alternador"
            role="group"
            aria-label="Forma de ajustar"
          >
            <button
              type="button"
              aria-pressed={!porPiezas}
              onClick={() => setPorPiezas(false)}
            >
              Por peso
            </button>
            <button
              type="button"
              aria-pressed={porPiezas}
              onClick={abrirPiezas}
            >
              Por piezas
            </button>
          </div>
        )}
        <h2 id="titulo-cantidad">Voy a preparar</h2>
        <div className="cantidad__total">
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            aria-label={`Cantidad total${unidad ? ` en ${unidad}` : ""}`}
            style={{ width: `${Math.max(2, texto.length) * 0.63 + 0.06}em` }}
            value={texto}
            onChange={(e) => cambiar(e.target.value)}
          />
          <span>{unidad}</span>
        </div>
        {porPiezas && (
          <div className="piezas">
            <button
              type="button"
              className="redondo"
              aria-label="Una pieza menos"
              disabled={!(parseFloat(piezas) > 1)}
              onClick={() => sumarPieza(-1)}
            >
              −
            </button>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              aria-label="Piezas"
              value={piezas}
              onChange={(e) => cambiarPiezas(e.target.value, porPieza)}
            />
            <button
              type="button"
              className="redondo"
              aria-label="Una pieza más"
              onClick={() => sumarPieza(1)}
            >
              +
            </button>
            <label>
              piezas de
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                aria-label={`Cada pieza en ${unidad}`}
                value={porPieza}
                onChange={(e) => cambiarPiezas(piezas, e.target.value)}
              />
              {unidad}
            </label>
          </div>
        )}
      </div>

      <div>
        <input
          type="range"
          aria-label="Deslizar para cambiar la cantidad"
          min={paso}
          max={Math.max(base * 3, total)}
          step={paso}
          value={total}
          onChange={(e) => cambiar(e.target.value)}
        />
        <div className="atajos" role="group" aria-label="Multiplicar la receta">
          {ATAJOS.map(({ factor, texto: nombre }) => (
            <button
              type="button"
              key={factor}
              aria-pressed={Math.abs(total - base * factor) < 0.01}
              onClick={() => cambiar(aTexto(base * factor))}
            >
              {nombre}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Cantidad;
