import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import apiReceta from "./components/api/apiRecetas";

jest.mock("./components/api/apiRecetas", () => ({
  __esModule: true,
  default: {
    getAll: jest.fn(),
    getRecipeDetails: jest.fn(),
    createRecipe: jest.fn(),
    updateRecipe: jest.fn(),
  },
}));

const pan = {
  _id: "1",
  Nombre_receta: "Pan de campo",
  CantidadTotal: ["900", "g"],
  img: { secure_url: "pan.jpg" },
  ingredientes: [
    { Nombre: "harina", Cantidad: ["500", "g"], Texto: "500 g de harina" },
    { Nombre: "huevo", Cantidad: ["1", ""], Texto: "1 huevos" },
  ],
  pasos: [
    "Mezcla la harina y reposa 40 minutos",
    "Agrega el huevo",
    "Hornea 20 min y otros 25 min",
  ],
};

// Con act la receta ya está cargada y la página lista para recibir clics.
const abrir = (ruta) =>
  act(async () => {
    render(
      <MemoryRouter initialEntries={[ruta]}>
        <App />
      </MemoryRouter>
    );
  });

const escribir = (etiqueta, value) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value } });
const pulsar = (name) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  sessionStorage.clear();
  window.scrollTo = jest.fn();
  URL.createObjectURL = jest.fn(() => "blob:foto");
  URL.revokeObjectURL = jest.fn();
  apiReceta.getAll.mockResolvedValue([
    { ...pan, CantidadTotal: '["900","g"]' },
    { _id: "2", Nombre_receta: "Limonada", img: null },
  ]);
  apiReceta.getRecipeDetails.mockResolvedValue(pan);
  apiReceta.createRecipe.mockResolvedValue({ status: 201 });
  apiReceta.updateRecipe.mockResolvedValue({ status: 200 });
});

afterEach(() => jest.useRealTimers());

test("el inicio lista las recetas y permite buscarlas sin acentos", async () => {
  await abrir("/");
  expect(
    await screen.findByRole("heading", { name: "Pan de campo" })
  ).toBeInTheDocument();
  expect(screen.getByText("900 g")).toBeInTheDocument();
  escribir("Buscar una receta", "limón");
  expect(
    screen.queryByRole("heading", { name: "Pan de campo" })
  ).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Limonada" })).toBeInTheDocument();
});

test("elige por mí nunca repite la receta que ya se ve", async () => {
  await abrir("/");
  await screen.findByRole("heading", { name: "Limonada" });
  const destacada = () =>
    document.querySelector(".portada__plato span").textContent;
  const antes = destacada();
  pulsar("Elige por mí");
  expect(destacada()).not.toBe(antes);
});

test("si la lista falla se puede reintentar", async () => {
  apiReceta.getAll.mockRejectedValueOnce(new Error("red"));
  await abrir("/");
  fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
  expect(
    await screen.findByRole("heading", { name: "Pan de campo" })
  ).toBeInTheDocument();
});

test("ajusta la receta por total y por piezas, y vuelve al original", async () => {
  await abrir("/detalleReceta/1");
  fireEvent.click(await screen.findByRole("button", { name: "Doble" }));
  expect(screen.getByText("1000 g")).toBeInTheDocument();
  expect(screen.getByText("huevos")).toBeInTheDocument();

  pulsar("Por piezas");
  escribir("Cada pieza en g", "150");
  escribir("Piezas", "3");
  expect(screen.getByLabelText("Cantidad total en g")).toHaveValue(450);
  expect(screen.getByText("250 g")).toBeInTheDocument();
  pulsar("Una pieza más");
  expect(screen.getByLabelText("Cantidad total en g")).toHaveValue(600);

  // Borrar el campo mientras se escribe no deja la receta en cero.
  escribir("Cantidad total en g", "");
  expect(screen.getByText("333 g")).toBeInTheDocument();

  pulsar("Original");
  expect(screen.getByText("500 g")).toBeInTheDocument();
});

test("el modo cocina conserva la cantidad y muestra lo que usa cada paso", async () => {
  await abrir("/detalleReceta/1");
  fireEvent.click(await screen.findByRole("button", { name: "Doble" }));
  fireEvent.click(screen.getByRole("link", { name: "Empezar a cocinar" }));
  const usados = await screen.findByRole("list", {
    name: "Ingredientes de este paso",
  });
  expect(within(usados).getByText("1000 g")).toBeInTheDocument();
  expect(screen.getByRole("timer")).toHaveTextContent("40:00");
  pulsar("Siguiente");
  expect(screen.getByText("Paso 2 de 3")).toBeInTheDocument();
  expect(screen.queryByRole("timer")).not.toBeInTheDocument();
});

test("un temporizador sigue corriendo al cambiar de paso y avisa al terminar", async () => {
  jest.useFakeTimers();
  await abrir("/cocinar/1");
  pulsar("Iniciar");
  act(() => jest.advanceTimersByTime(60000));
  expect(screen.getByRole("timer")).toHaveTextContent("39:00");

  pulsar("Pausar");
  act(() => jest.advanceTimersByTime(60000));
  expect(screen.getByRole("timer")).toHaveTextContent("39:00");
  pulsar("Seguir");

  pulsar("Siguiente");
  expect(
    screen.getByRole("button", { name: "Paso 1: 39:00" })
  ).toBeInTheDocument();
  act(() => jest.advanceTimersByTime(39 * 60000 + 500));
  expect(screen.getByText("Terminó el tiempo del paso 1.")).toBeInTheDocument();
  pulsar("Paso 1: ¡listo!");
  expect(screen.getByRole("timer")).toHaveTextContent("0:00");
});

test("salir a mirar la receta no pierde el temporizador, terminar sí", async () => {
  await abrir("/cocinar/1?paso=3");
  pulsar("Iniciar");
  await act(async () =>
    fireEvent.click(screen.getByRole("link", { name: "Salir" }))
  );
  await act(async () =>
    fireEvent.click(screen.getByRole("link", { name: "Empezar a cocinar" }))
  );
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: /^Paso 3: \d+:\d+/ }))
  );
  expect(screen.getByRole("button", { name: "Pausar" })).toBeInTheDocument();

  await act(async () =>
    fireEvent.click(screen.getByRole("link", { name: "Listo, a comer" }))
  );
  await act(async () =>
    fireEvent.click(screen.getByRole("link", { name: "Empezar a cocinar" }))
  );
  expect(
    screen.queryByRole("button", { name: /^Paso 3:/ })
  ).not.toBeInTheDocument();
});

test("un paso con dos tiempos ofrece un temporizador para cada uno", async () => {
  await abrir("/cocinar/1?paso=3");
  expect(await screen.findByRole("timer")).toHaveTextContent("20:00");
  pulsar("25 min");
  expect(screen.getByRole("timer")).toHaveTextContent("25:00");
});

test("crea una receta escribiéndola en texto libre", async () => {
  await abrir("/crear");
  pulsar("Guardar receta");
  expect(
    screen.getByText("Escribe un nombre para la receta.")
  ).toBeInTheDocument();
  expect(apiReceta.createRecipe).not.toHaveBeenCalled();

  const foto = new File(["x"], "galletas.png", { type: "image/png" });
  escribir("Nombre de la receta", "Galletas");
  escribir("Ingredientes", "300 g de harina\n2 huevos\nsal al gusto");
  escribir("Pasos", "Mezclar\nHornear 12 minutos");
  fireEvent.change(document.getElementById("foto"), {
    target: { files: [foto] },
  });
  expect(screen.getByLabelText("Rinde")).toHaveValue(300);
  expect(screen.getByText("Paso 2: 12 min")).toBeInTheDocument();
  escribir("Rinde", "24");
  escribir("Unidad de lo que rinde", "galletas");
  pulsar("Guardar receta");

  expect(await screen.findByText("Se guardó “Galletas”.")).toBeInTheDocument();
  const enviado = Object.fromEntries(apiReceta.createRecipe.mock.calls[0][0]);
  expect(enviado.Nombre_receta).toBe("Galletas");
  expect(JSON.parse(enviado.CantidadTotal)).toEqual(["24", "galletas"]);
  expect(JSON.parse(enviado.ingredientes)).toEqual([
    { Nombre: "harina", Cantidad: ["300", "g"], Texto: "300 g de harina" },
    { Nombre: "huevos", Cantidad: ["2", ""], Texto: "2 huevos" },
    { Nombre: "sal al gusto", Cantidad: ["", ""], Texto: "sal al gusto" },
  ]);
  expect(JSON.parse(enviado.pasos)).toEqual(["Mezclar", "Hornear 12 minutos"]);
  expect(enviado.img).toBeInstanceOf(File);
});

test("editar conserva la foto y lo escrito si falla al guardar", async () => {
  apiReceta.updateRecipe.mockRejectedValueOnce(new Error("red"));
  await abrir("/editarReceta/1");
  await screen.findByDisplayValue("Pan de campo");
  escribir("Nombre de la receta", "Pan rústico");
  pulsar("Guardar receta");
  expect(await screen.findByText(/No se pudo guardar/)).toBeInTheDocument();

  pulsar("Guardar receta");
  await waitFor(() => expect(apiReceta.updateRecipe).toHaveBeenCalledTimes(2));
  const [id, datos] = apiReceta.updateRecipe.mock.calls[1];
  expect(id).toBe("1");
  expect(datos.get("Nombre_receta")).toBe("Pan rústico");
  expect(JSON.parse(datos.get("ingredientes"))).toEqual(pan.ingredientes);
  expect(JSON.parse(datos.get("CantidadTotal"))).toEqual(["900", "g"]);
  expect(JSON.parse(datos.get("img"))).toEqual(pan.img);
  expect(
    await screen.findByText("Se guardaron los cambios.")
  ).toBeInTheDocument();
});
