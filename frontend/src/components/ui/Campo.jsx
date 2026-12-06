const Campo = ({ label, nombre, error, ayuda, as: Control = 'input', opciones = [], className = '', ...props }) => {
  const id = `campo-${nombre}`;
  const descripcion = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
  const comunes = {
    id,
    name: nombre,
    className: 'campo__control',
    'aria-invalid': Boolean(error),
    'aria-describedby': descripcion,
    ...props,
  };

  return (
    <div className={`campo${error ? ' campo--error' : ''} ${className}`.trim()}>
      <label htmlFor={id}>{label}</label>
      {Control === 'select' ? (
        <select {...comunes}>
          {opciones.map((o) => (
            <option key={o.valor ?? o} value={o.valor ?? o}>
              {o.texto ?? o}
            </option>
          ))}
        </select>
      ) : (
        <Control {...comunes} />
      )}
      {ayuda && !error && <small id={`${id}-ayuda`} className="campo__ayuda">{ayuda}</small>}
      {error && <small id={`${id}-error`} className="campo__error" role="alert">{error}</small>}
    </div>
  );
};

export default Campo;