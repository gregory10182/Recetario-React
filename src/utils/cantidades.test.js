import {
  esPesoOVolumen,
  formatearNumero,
  mostrarIngrediente,
  sumarPesos,
  textoIngrediente,
} from "./cantidades";

const ing = (Nombre, cantidad, unidad = "") => ({
  Nombre,
  Cantidad: [cantidad, unidad],
});

test("ajusta sin perder los decimales pequeños", () => {
  expect(mostrarIngrediente(ing("levadura", "7", "g"), 0.5).cantidad).toBe(
    "3,5 g"
  );
  expect(mostrarIngrediente(ing("harina", "500", "g"), 1.5).cantidad).toBe(
    "750 g"
  );
});

test("no modifica el ingrediente original", () => {
  const harina = ing("harina", "500", "g");
  mostrarIngrediente(harina, 2);
  expect(harina).toEqual(ing("harina", "500", "g"));
});

test("pluraliza solo cuando no hay unidad y hay más de uno", () => {
  expect(mostrarIngrediente(ing("huevo", "1"), 3)).toEqual({
    cantidad: "3",
    nombre: "huevos",
  });
  expect(textoIngrediente(ing("huevo", "1"))).toBe("1 huevo");
  expect(textoIngrediente(ing("limón", "2"))).toBe("2 limones");
  expect(textoIngrediente(ing("diente de ajo", "2"))).toBe("2 dientes de ajo");
  expect(textoIngrediente(ing("huevo grande", "2"))).toBe("2 huevos grandes");
  expect(textoIngrediente(ing("harina", "500", "g"))).toBe("500 g de harina");
});

test("muestra el nombre si la cantidad no es un número", () => {
  expect(mostrarIngrediente(ing("sal al gusto", ""), 2)).toEqual({
    cantidad: "",
    nombre: "sal al gusto",
  });
  expect(formatearNumero("")).toBe("");
});

test("suma solo pesos y volúmenes exactos", () => {
  expect(
    sumarPesos([
      ing("harina", "1", "kg"),
      ing("agua", "350", "ml"),
      ing("azúcar", "2", "tazas"),
      ing("huevo", "3"),
    ])
  ).toBe(1350);
  expect(esPesoOVolumen("Kg")).toBe(true);
  expect(esPesoOVolumen("galletas")).toBe(false);
});
