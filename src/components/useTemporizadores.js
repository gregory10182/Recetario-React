import { useCallback, useEffect, useRef, useState } from "react";

const restante = ({ fin, resta }, ahora) =>
  fin ? Math.max(0, Math.ceil((fin - ahora) / 1000)) : resta;

const sonar = (audio) => {
  if (!audio) return;
  [0, 0.4, 0.8].forEach((espera) => {
    const nota = audio.createOscillator();
    const volumen = audio.createGain();
    const inicio = audio.currentTime + espera;
    nota.frequency.value = 880;
    volumen.gain.setValueAtTime(0.25, inicio);
    volumen.gain.exponentialRampToValueAtTime(0.001, inicio + 0.3);
    nota.connect(volumen).connect(audio.destination);
    nota.start(inicio);
    nota.stop(inicio + 0.3);
  });
};

const HORA = 3600000;

// Los que terminaron hace rato ya no le sirven a nadie.
const recuperar = (llave) => {
  try {
    const guardados = JSON.parse(sessionStorage.getItem(llave)) || {};
    return Object.fromEntries(
      Object.entries(guardados).filter(([, { fin, resta }]) =>
        fin ? fin > Date.now() - HORA : resta > 0
      )
    );
  } catch {
    return {};
  }
};

// Varios temporizadores a la vez, cada uno con su clave. Guardan la hora en que
// terminan, así no se atrasan si el navegador frena la pestaña, y siguen
// corriendo si se sale un momento a mirar la receta.
const useTemporizadores = (receta) => {
  const llave = `temporizadores-${receta}`;
  const [relojes, setRelojes] = useState(() => recuperar(llave));
  const [ahora, setAhora] = useState(() => Date.now());
  const audio = useRef(null);
  const corriendo = Object.values(relojes).some(({ fin }) => fin);

  useEffect(() => {
    if (!corriendo) return;
    const intervalo = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(intervalo);
  }, [corriendo]);

  useEffect(() => {
    const listos = Object.keys(relojes).filter(
      (clave) => relojes[clave].fin && relojes[clave].fin <= ahora
    );
    if (listos.length === 0) return;
    sonar(audio.current);
    setRelojes((previos) => {
      const nuevos = { ...previos };
      listos.forEach((clave) => {
        nuevos[clave] = { ...nuevos[clave], fin: null, resta: 0 };
      });
      return nuevos;
    });
  }, [ahora, relojes]);

  useEffect(() => {
    try {
      sessionStorage.setItem(llave, JSON.stringify(relojes));
    } catch {
      // Sin almacenamiento los temporizadores solo duran mientras se cocina.
    }
  }, [llave, relojes]);

  useEffect(() => () => audio.current?.close(), []);

  const ver = useCallback(
    (clave, duracion) => {
      const reloj = relojes[clave];
      return {
        resta: reloj ? restante(reloj, ahora) : duracion,
        corre: Boolean(reloj?.fin),
      };
    },
    [relojes, ahora]
  );

  const alternar = (clave, duracion) => {
    // El navegador solo deja sonar si el audio se prepara con un toque.
    if (!audio.current && window.AudioContext) {
      audio.current = new window.AudioContext();
    }
    const momento = Date.now();
    setAhora(momento);
    setRelojes((previos) => {
      const reloj = previos[clave] || { fin: null, resta: duracion };
      const resta = restante(reloj, momento);
      return {
        ...previos,
        [clave]: reloj.fin
          ? { fin: null, resta }
          : { fin: momento + (resta || duracion) * 1000, resta },
      };
    });
  };

  const activos = Object.keys(relojes).filter(
    (clave) => relojes[clave].fin || relojes[clave].resta === 0
  );

  // Se borra aquí mismo porque la vista se cierra antes de guardar el cambio.
  const olvidar = () => {
    sessionStorage.removeItem(llave);
    setRelojes({});
  };

  return { ver, alternar, activos, olvidar };
};

export default useTemporizadores;
