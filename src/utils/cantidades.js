const formato = (decimales) =>
  new Intl.NumberFormat("es", {
    maximumFractionDigits: decimales,
    useGrouping: false,
  });

// Cuanto más pequeña es la cantidad, más importa el decimal: 1250 g, 12,5 g, 0,25 g.
export const formatearNumero = (valor) => {
  const numero = parseFloat(valor);
  if (!Number.isFinite(numero)) return "";
  if (numero >= 100) return formato(0).format(numero);
  if (numero >= 10) return formato(1).format(numero);
  return formato(2).format(numero);
};

const pluralizarPalabra = (palabra) => {
  if (/s$/i.test(palabra)) return palabra;
  if (/[aeiouáéó]$/i.test(palabra)) return `${palabra}s`;
  // limón -> limones, nuez -> nueces
  return `${palabra.replace(/ón$/i, "on").replace(/z$/i, "c")}es`;
};

// "diente de ajo" -> "dientes de ajo", "huevo grande" -> "huevos grandes"
const pluralizar = (nombre) => {
  const [cosa, ...resto] = nombre.split(/(?=\s+de\s)/i);
  return cosa.split(" ").map(pluralizarPalabra).join(" ") + resto.join("");
};

// El texto que se guarda junto a cada ingrediente.
export const textoIngrediente = ({ Nombre, Cantidad: [cantidad, unidad] }) => {
  if (cantidad === "") return Nombre;
  if (unidad) return `${cantidad} ${unidad} de ${Nombre}`;
  return `${cantidad} ${
    parseFloat(cantidad) > 1 ? pluralizar(Nombre) : Nombre
  }`;
};

// Devuelve cantidad y nombre por separado para poder alinearlos. La receta
// original nunca se modifica, así se puede ajustar varias veces sin error.
export const mostrarIngrediente = (ingrediente, factor = 1) => {
  const [cantidad, unidad] = ingrediente.Cantidad || [];
  const numero = parseFloat(cantidad);
  if (!Number.isFinite(numero)) {
    return { cantidad: "", nombre: ingrediente.Nombre || ingrediente.Texto };
  }
  const ajustada = numero * factor;
  return {
    cantidad: [formatearNumero(ajustada), unidad].filter(Boolean).join(" "),
    nombre:
      !unidad && ajustada > 1
        ? pluralizar(ingrediente.Nombre)
        : ingrediente.Nombre,
  };
};

const GRAMOS = {
  g: 1,
  gr: 1,
  grs: 1,
  gramo: 1,
  gramos: 1,
  kg: 1000,
  kilo: 1000,
  kilos: 1000,
};
const MILILITROS = {
  ml: 1,
  cc: 1,
  l: 1000,
  lt: 1000,
  litro: 1000,
  litros: 1000,
};
// Solo sirven para dibujar el bol, no para sumar lo que rinde la receta.
const APROXIMADAS = {
  taza: 240,
  tazas: 240,
  cucharada: 15,
  cucharadas: 15,
  cda: 15,
  cdas: 15,
  cucharadita: 5,
  cucharaditas: 5,
  cdta: 5,
  cdtas: 5,
  oz: 28,
  lb: 454,
};

const EXACTAS = { ...GRAMOS, ...MILILITROS };
const normalizarUnidad = (unidad = "") =>
  unidad.trim().toLowerCase().replace(/\.$/, "");

export const esPesoOVolumen = (unidad) => normalizarUnidad(unidad) in EXACTAS;

const medir = (ingrediente, tabla) => {
  const [cantidad, unidad] = ingrediente.Cantidad || [];
  return (parseFloat(cantidad) || 0) * (tabla[normalizarUnidad(unidad)] || 0);
};

export const pesoAproximado = (ingrediente) =>
  medir(ingrediente, { ...EXACTAS, ...APROXIMADAS });

export const sumarPesos = (ingredientes) =>
  ingredientes.reduce((suma, x) => suma + medir(x, EXACTAS), 0);
