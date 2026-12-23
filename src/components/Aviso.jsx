// Mensajes dentro de la página, en lugar de alert().
const Aviso = ({ tipo = "error", children, accion, onAccion }) => (
  <div
    className={`aviso aviso--${tipo}`}
    role={tipo === "error" ? "alert" : "status"}
  >
    <p>{children}</p>
    {accion && (
      <button type="button" className="boton boton--blanco" onClick={onAccion}>
        {accion}
      </button>
    )}
  </div>
);

export default Aviso;
