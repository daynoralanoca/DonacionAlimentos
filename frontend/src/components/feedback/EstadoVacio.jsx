const EstadoVacio = ({ titulo = 'Aún no hay nada por aquí', mensaje, children }) => (
  <div className="tarjeta" style={{ textAlign: 'center', padding: '2.2rem 1.4rem' }}>
    <h3>{titulo}</h3>
    {mensaje && <p style={{ color: 'var(--texto-suave)', marginBottom: children ? '1rem' : 0 }}>{mensaje}</p>}
    {children}
  </div>
);

export default EstadoVacio;