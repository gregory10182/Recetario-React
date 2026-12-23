// La foto de la receta servida en un plato. Sin foto queda el plato vacío.
const Plato = ({ img, alt = "", className = "" }) => (
  <div className={`plato ${className}`}>
    {img?.secure_url && <img src={img.secure_url} alt={alt} loading="lazy" />}
  </div>
);

export default Plato;
