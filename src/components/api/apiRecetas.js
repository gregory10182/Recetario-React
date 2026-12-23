import axios from "axios";
const baseUrl = `${process.env.REACT_APP_API_URL}/receta/`;

// Los errores se propagan para que cada vista muestre qué pasó y cómo seguir.
const getAll = () => axios.get(baseUrl).then((response) => response.data);

const getRecipeDetails = (id) =>
  axios.get(baseUrl + id).then(({ data }) => ({
    ...data,
    CantidadTotal: JSON.parse(data.CantidadTotal),
    ingredientes: JSON.parse(data.ingredientes),
    pasos: JSON.parse(data.pasos),
  }));

const createRecipe = (recipe) => axios.post(baseUrl, recipe);

const updateRecipe = (id, recipe) => axios.put(`${baseUrl}${id}`, recipe);

const apiReceta = { getAll, getRecipeDetails, createRecipe, updateRecipe };

export default apiReceta;
