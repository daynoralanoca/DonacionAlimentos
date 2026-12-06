import { useCallback, useEffect, useRef, useState } from 'react';

export const useCarga = (funcion, deps = []) => {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);
  const fnRef = useRef(funcion);
  const idRef = useRef(0);
  fnRef.current = funcion;

  const cargar = useCallback(async () => {
    idRef.current += 1;
    const id = idRef.current;
    setCargando(true);
    setError(null);
    try {
      const resultado = await fnRef.current();
      if (id === idRef.current) setDatos(resultado);
    } catch (e) {
      if (id === idRef.current) setError(e);
    } finally {
      if (id === idRef.current) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    return () => {
      idRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { datos, error, cargando, recargar: cargar };
};