import { useCallback, useState } from 'react';
import { erroresDeCampos, estadoDeError, mensajeDeError } from '../api/client.js';

export const useErrorFormulario = () => {
  const [campos, setCampos] = useState({});
  const [aviso, setAviso] = useState(null);

  const limpiar = useCallback(() => {
    setCampos({});
    setAviso(null);
  }, []);

  const manejar = useCallback((error) => {
    const porCampo = erroresDeCampos(error);
    setCampos(porCampo);
    const hayCampos = estadoDeError(error) === 400 && Object.keys(porCampo).length > 0;
    setAviso({ tipo: 'error', mensaje: hayCampos ? 'Revisa los campos marcados.' : mensajeDeError(error) });
  }, []);

  return { campos, aviso, limpiar, manejar, fijarCampos: setCampos };
};