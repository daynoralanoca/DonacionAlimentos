import { estadoDeError, mensajeDeError } from '../../api/client.js';
import Boton from '../ui/Boton.jsx';

const MensajeError = ({ error, mensaje, onReintentar }) => {
  const estado = error ? estadoDeError(error) : 0;
  const texto = mensaje ?? (error ? mensajeDeError(error) : 'Ocurrió un error inesperado.');
  let titulo = 'Algo salió mal';
  if (estado === 403) titulo = 'Sin permiso';
  else if (error && !error.response) titulo = 'Sin conexión';

  return (
    <div className="aviso aviso--error" role="alert" style={{ display: 'grid', gap: '.6rem' }}>
      <strong>{titulo}</strong>
      <span>{texto}</span>
      {onReintentar && estado !== 403 && (
        <div><Boton variante="secundario" className="btn--sm" onClick={onReintentar}>Reintentar</Boton></div>
      )}
    </div>
  );
};

export default MensajeError;