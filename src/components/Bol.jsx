import { useId } from "react";
import { pesoAproximado } from "../utils/cantidades";

const COLORES = [
  "#fcd886",
  "#8fc1de",
  "#ee8e4c",
  "#fff6dc",
  "#f6e500",
  "#e76658",
  "#9cc48a",
  "#c9a3d4",
];
export const colorDe = (indice) => COLORES[indice % COLORES.length];

const CUERPO = "M34 118C40 290 150 436 238 436H362C450 436 560 290 566 118";
const CAPA =
  "M-60 14Q-10 -8 40 14T140 14T240 14T340 14T440 14T540 14T640 14V520H-60Z";
const FONDO = 436;
const ALTO_MAXIMO = 300;
const CAPA_MINIMA = 13;

// Dónde empieza cada capa: el alto total crece con la cantidad (sin rebalsar
// nunca) y se reparte según lo que pesa cada ingrediente.
const apilar = (ingredientes, llenado) => {
  const capas = ingredientes
    .map((ingrediente, i) => ({ i, peso: pesoAproximado(ingrediente) }))
    .filter(({ peso }) => peso > 0);
  const suma = capas.reduce((total, { peso }) => total + peso, 0);
  const alto = ALTO_MAXIMO * (1 - Math.exp(-1.05 * llenado));
  const altos = capas.map(({ peso }) =>
    Math.max(CAPA_MINIMA, (alto * peso) / suma)
  );
  const ocupado = altos.reduce((total, x) => total + x, 0);
  const ajuste = Math.min(1, ALTO_MAXIMO / ocupado);

  let y = FONDO;
  return capas.map(({ i }, k) => {
    y -= altos[k] * ajuste;
    return { i, y: y - 7 };
  });
};

const Bol = ({ ingredientes, llenado = 1 }) => {
  const recorte = useId();
  const capas = apilar(ingredientes, llenado);

  return (
    <svg
      className="bol"
      viewBox="0 -100 600 565"
      role="img"
      aria-label="Bol con los ingredientes en proporción"
    >
      <defs>
        <clipPath id={recorte}>
          <path d={`${CUERPO}Z`} />
        </clipPath>
      </defs>
      <g stroke="#001a3b" strokeWidth="8" strokeLinejoin="round">
        <ellipse cx="300" cy="118" rx="266" ry="44" fill="#fff" />
        <g transform="rotate(24 400 160)" fill="none" strokeWidth="6">
          <path d="M400 20C330 120 340 250 400 262C460 250 470 120 400 20Z" />
          <path d="M400 20C370 120 374 240 400 262C426 240 430 120 400 20Z" />
          <path d="M400 20V262" />
          <rect
            x="383"
            y="-112"
            width="34"
            height="136"
            rx="16"
            fill="#e76658"
          />
          <path d="M394 -92v70" stroke="#f7b3a6" strokeLinecap="round" />
        </g>
        <path d={`${CUERPO}Z`} fill="#fff" fillOpacity=".82" stroke="none" />
        <g clipPath={`url(#${recorte})`} strokeWidth="5">
          {/* De arriba hacia abajo: cada capa tapa el sobrante de la anterior. */}
          {[...capas].reverse().map(({ i, y }) => (
            <path
              key={i}
              className="bol__capa"
              d={CAPA}
              fill={colorDe(i)}
              style={{ transform: `translate(${i % 2 ? -30 : 0}px, ${y}px)` }}
            />
          ))}
        </g>
        <path d={CUERPO} fill="none" />
        <path
          d="M34 118C60 176 540 176 566 118"
          fill="none"
          strokeWidth="4"
          strokeOpacity=".28"
        />
        <path
          d="M74 196C96 282 138 348 184 386"
          fill="none"
          stroke="#fff"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d="M226 436h148v14a10 10 0 0 1-10 10H236a10 10 0 0 1-10-10z"
          fill="#fff"
        />
      </g>
    </svg>
  );
};

export default Bol;
