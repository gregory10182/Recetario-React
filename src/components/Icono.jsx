const trazos = {
  mas: "M12 5v14M5 12h14",
  atras: "M19 12H5m6-6-6 6 6 6",
  siguiente: "M5 12h14m-6-6 6 6-6 6",
  cerrar: "M6 6l12 12M18 6 6 18",
  buscar: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 5 5",
  foto: "M4 8h3l2-3h6l2 3h3v11H4V8zm8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  reloj: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm0-12v4l3 2M9 2h6",
  azar: "M20 11a8 8 0 1 0-2 6M20 5v6h-6",
};

const Icono = ({ nombre }) => (
  <svg
    className="icono"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={trazos[nombre]} />
  </svg>
);

export default Icono;
