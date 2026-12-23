import {
  escribirIngredientes,
  ingredientesDelPaso,
  leerIngrediente,
  leerIngredientes,
  leerPasos,
  leerTiempos,
  reloj,
  tiempoCorto,
} from "./lectura";

test.each([
  ["500 g de harina de fuerza", "harina de fuerza", ["500", "g"]],
  ["100g masa madre", "masa madre", ["100", "g"]],
  ["3 huevos", "huevos", ["3", ""]],
  ["1 limón", "limón", ["1", ""]],
  ["2 lentejas", "lentejas", ["2", ""]],
  ["1,5 kg papas", "papas", ["1.5", "kg"]],
  ["1/2 taza de leche", "leche", ["0.5", "taza"]],
  ["1 1/2 cucharadas de aceite", "aceite", ["1.5", "cucharadas"]],
  ["½ cdta. de sal", "sal", ["0.5", "cdta"]],
  ["2½ tazas de avena", "avena", ["2.5", "tazas"]],
  ["sal al gusto", "sal al gusto", ["", ""]],
])("lee «%s»", (linea, Nombre, Cantidad) => {
  expect(leerIngrediente(linea)).toMatchObject({ Nombre, Cantidad });
});

test("ignora viñetas y líneas vacías", () => {
  expect(leerIngredientes("- 500 g harina\n\n• sal")).toHaveLength(2);
  expect(leerPasos("1. Mezclar\n2) Hornear\n\n")).toEqual([
    "Mezclar",
    "Hornear",
  ]);
});

test("editar sin tocar una línea conserva el ingrediente tal como estaba", () => {
  const originales = [
    {
      Nombre: "galletas",
      Cantidad: ["2", "paquete"],
      Texto: "2 paquete de galletas",
    },
    { Nombre: "huevo", Cantidad: ["1", ""], Texto: "1 huevos" },
  ];
  const texto = escribirIngredientes(originales);
  expect(leerIngredientes(texto, originales)).toEqual(originales);
  expect(leerIngredientes(`${texto}\n10 g de sal`, originales)[2].Nombre).toBe(
    "sal"
  );
});

test.each([
  ["Deja reposar 40 minutos.", [2400]],
  ["Fermenta 4 horas, con un pliegue cada hora.", [14400]],
  ["Hornea 1 hora y 20 minutos", [4800]],
  ["Hornea 1 hora y media", [5400]],
  ["Espera media hora", [1800]],
  ["Hornea a 240 °C durante 20 min y baja a 200 °C otros 25 min", [1200, 1500]],
  ["Cocina 20-25 minutos", [1200]],
  ["Agrega 3 huevos y 200 ml de leche", []],
])("encuentra los tiempos de «%s»", (paso, tiempos) => {
  expect(leerTiempos(paso)).toEqual(tiempos);
});

test("muestra los tiempos", () => {
  expect(tiempoCorto(5400)).toBe("1 h 30 min");
  expect(reloj(2400)).toBe("40:00");
  expect(reloj(3605)).toBe("1:00:05");
});

test("reconoce los ingredientes que nombra cada paso", () => {
  const lista = [
    "harina de fuerza",
    "agua",
    "masa madre",
    "sal",
    "huevo",
    "aceite de oliva",
  ].map((Nombre) => ({ Nombre }));
  const nombres = (paso) =>
    ingredientesDelPaso(paso, lista).map((x) => x.Nombre);
  expect(nombres("Mezcla la harina con el agua")).toEqual([
    "harina de fuerza",
    "agua",
  ]);
  expect(nombres("Bate los huevos con la salsa")).toEqual(["huevo"]);
  expect(nombres("Estira la masa")).toEqual([]);
  expect(nombres("Agrega la masa madre y la sal")).toEqual([
    "masa madre",
    "sal",
  ]);
});
