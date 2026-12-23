// Lee lo que la persona escribe en texto libre: ingredientes, pasos y tiempos.
import { textoIngrediente } from "./cantidades";

const UNIDAD =
  "kilos?|kg|gramos?|grs?|g|mililitros?|ml|cc|litros?|lt|l|tazas?|" +
  "cucharaditas?|cdtas?|cucharadas?|cdas?|pizcas?|oz|lb";
const NUMERO =
  "\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:[.,]\\d+)?\\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔]";
const LINEA = new RegExp(
  `^(${NUMERO})\\s*(?:(${UNIDAD})(?![\\p{L}\\d])\\.?)?\\s*(?:de\\s+)?(\\S.*)$`,
  "iu"
);
const FRACCIONES = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };

const leerNumero = (texto) => {
  let total = 0;
  const resto = texto.replace(/[½¼¾⅓⅔]/, (x) => {
    total += FRACCIONES[x];
    return " ";
  });
  resto
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .forEach((parte) => {
      const [a, b] = parte.replace(",", ".").split("/").map(Number);
      total += b === undefined ? a : b ? a / b : 0;
    });
  return String(+total.toFixed(3));
};

const lineas = (texto) =>
  texto
    .split("\n")
    .map((linea) => linea.replace(/^\s*[-•*]\s+/, "").trim())
    .filter(Boolean);

export const leerIngrediente = (linea) => {
  const partes = LINEA.exec(linea);
  const ingrediente = partes
    ? {
        Nombre: partes[3].trim(),
        Cantidad: [leerNumero(partes[1]), partes[2] || ""],
      }
    : { Nombre: linea, Cantidad: ["", ""] };
  return { ...ingrediente, Texto: textoIngrediente(ingrediente) };
};

const enUnaLinea = (texto = "") => texto.replace(/\s*\n\s*/g, " ").trim();

const lineaDeIngrediente = ({ Nombre, Cantidad = [], Texto }) => {
  const [cantidad, unidad] = Cantidad;
  if (!cantidad) return enUnaLinea(Nombre || Texto);
  return enUnaLinea(`${cantidad} ${unidad ? `${unidad} de ` : ""}${Nombre}`);
};

export const escribirIngredientes = (ingredientes) =>
  ingredientes.map(lineaDeIngrediente).join("\n");

export const escribirPasos = (pasos) => pasos.map(enUnaLinea).join("\n");

// `originales` evita reinterpretar las líneas que no se tocaron al editar.
export const leerIngredientes = (texto, originales = []) => {
  const conocidos = new Map(originales.map((x) => [lineaDeIngrediente(x), x]));
  return lineas(texto).map(
    (linea) => conocidos.get(linea) || leerIngrediente(linea)
  );
};

export const leerPasos = (texto, originales = []) => {
  const conocidos = new Map(originales.map((x) => [enUnaLinea(x), x]));
  return lineas(texto).map(
    (linea) => conocidos.get(linea) || linea.replace(/^\d+\s*[.)]\s+/, "")
  );
};

const TIEMPO =
  /(?:(\d+(?:[.,]\d+)?)(?:\s*(?:-|a)\s*\d+)?|\b(media))\s*(horas?|hrs?|h|minutos?|mins?)(?![\p{L}\d])(?:\s+y\s+(?:(\d+)\s*(?:minutos?|mins?)(?![\p{L}\d])|(media)(?![\p{L}\d])))?/giu;

// Los tiempos que menciona un paso, en segundos: "1 hora y 20 minutos" -> [4800]
export const leerTiempos = (paso) =>
  [...paso.matchAll(TIEMPO)]
    .flatMap(([, numero, media, unidad, minutos, yMedia]) => {
      const valor = media ? 0.5 : parseFloat(numero.replace(",", "."));
      const enHoras = /^h/i.test(unidad);
      const base = valor * (enHoras ? 3600 : 60);
      const extra = minutos ? Number(minutos) * 60 : 0;
      if (enHoras) return [base + extra + (yMedia ? 1800 : 0)];
      return extra ? [base, extra] : [base];
    })
    .map(Math.round)
    .filter((segundos) => segundos > 0);

export const tiempoCorto = (segundos) => {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.round((segundos % 3600) / 60);
  return [horas && `${horas} h`, minutos && `${minutos} min`]
    .filter(Boolean)
    .join(" ");
};

export const reloj = (segundos) => {
  const dos = (n) => String(n).padStart(2, "0");
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  return `${horas ? `${horas}:${dos(minutos)}` : minutos}:${dos(
    segundos % 60
  )}`;
};

export const normalizar = (texto = "") =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// "huevos" y "huevo" deben encontrarse entre sí.
const raices = (texto) =>
  (normalizar(texto).match(/[a-z]+/g) || []).map((palabra) =>
    palabra.replace(/s$/, "").replace(/e$/, "").replace(/z$/, "c")
  );

// Los ingredientes que nombra un paso. Basta con la cosa en sí: "harina" para
// "harina de fuerza", "masa madre" para "masa madre activa".
export const ingredientesDelPaso = (paso, ingredientes) => {
  const palabras = ` ${raices(paso).join(" ")} `;
  return ingredientes.filter(({ Nombre }) => {
    const cosa = raices((Nombre || "").split(/\s+de\s+/i)[0]);
    if (cosa.length === 0) return false;
    // Con dos palabras se piden las dos: "masa" sola no es "masa madre".
    return palabras.includes(` ${cosa.slice(0, 2).join(" ")} `);
  });
};
