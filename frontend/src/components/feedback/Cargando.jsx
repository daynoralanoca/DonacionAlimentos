const Cargando = ({ lineas = 3, tarjetas = 0 }) => (
  <div role="status" aria-label="Cargando" style={{ display: 'grid', gap: '.8rem' }}>
    {tarjetas > 0 ? (
      <div className="grid-tarjetas">
        {Array.from({ length: tarjetas }, (_, i) => (
          <div key={i} className="skeleton" style={{ height: 150 }} />
        ))}
      </div>
    ) : (
      Array.from({ length: lineas }, (_, i) => (
        <div key={i} className="skeleton" style={{ height: 22, width: `${100 - i * 12}%` }} />
      ))
    )}
  </div>
);

export default Cargando;