import { useEffect, useState } from "react";
import Icono from "./Icono";

const FotoPlato = ({ img, onCambiar, error }) => {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!(img instanceof File)) {
      setUrl(img?.secure_url || "");
      return;
    }
    const temporal = URL.createObjectURL(img);
    setUrl(temporal);
    return () => URL.revokeObjectURL(temporal);
  }, [img]);

  return (
    <div className="foto">
      <input
        id="foto"
        type="file"
        className="solo-lectores"
        accept="image/*"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "error-foto" : undefined}
        onChange={(e) => e.target.files[0] && onCambiar(e.target.files[0])}
      />
      <label
        htmlFor="foto"
        className={url ? "foto__plato foto__plato--lista" : "foto__plato"}
      >
        {url && <img src={url} alt="Foto elegida" />}
        <span>
          <Icono nombre="foto" />
          {url ? "Cambiar" : "Poner foto"}
        </span>
      </label>
      {error && (
        <p id="error-foto" className="campo-error">
          {error}
        </p>
      )}
    </div>
  );
};

export default FotoPlato;
