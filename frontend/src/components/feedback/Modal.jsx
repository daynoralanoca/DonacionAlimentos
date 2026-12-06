import { useEffect, useRef } from 'react';

const Modal = ({ abierto, titulo, onCerrar, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const esc = (e) => e.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', esc);
    ref.current?.focus();
    return () => document.removeEventListener('keydown', esc);
  }, [abierto, onCerrar]);

  if (!abierto) return null;
  return (
    <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref}>
        <div className="modal__cab">
          <h3>{titulo}</h3>
          <button type="button" className="modal__cerrar" aria-label="Cerrar" onClick={onCerrar}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;