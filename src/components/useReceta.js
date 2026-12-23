import { useCallback, useEffect, useState } from "react";
import apiReceta from "./api/apiRecetas";

// Carga una receta y descarta la respuesta si ya se pasó a otra.
const useReceta = (id) => {
  const [receta, setReceta] = useState(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(() => {
    if (!id) return;
    let vigente = true;
    setError(false);
    setReceta(null);
    apiReceta
      .getRecipeDetails(id)
      .then((res) => vigente && setReceta(res))
      .catch(() => vigente && setError(true));
    return () => {
      vigente = false;
    };
  }, [id]);

  useEffect(() => cargar(), [cargar]);

  return { receta, error, cargar };
};

export default useReceta;
