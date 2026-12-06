import { Link } from 'react-router-dom';

const Boton = ({ variante = 'primario', to, cargando = false, disabled, type = 'button', className = '', children, ...props }) => {
  const clases = `btn btn--${variante} ${className}`.trim();
  if (to) {
    return (
      <Link to={to} className={clases} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={clases} disabled={disabled || cargando} {...props}>
      {cargando ? 'Procesando…' : children}
    </button>
  );
};

export default Boton;