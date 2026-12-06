const ETIQUETAS = { vencido: 'Vencido', por_vencer: 'Por vencer', ok: 'Vigente' };

const BadgeAlerta = ({ alerta, dias }) => (
  <span className={`badge badge--${alerta}`}>
    {ETIQUETAS[alerta] ?? alerta}
    {alerta === 'por_vencer' && typeof dias === 'number' ? ` · ${dias} d` : ''}
  </span>
);

export default BadgeAlerta;