import { reportesApi } from '../../api/reportesApi.js';
import { useCarga } from '../../hooks/useCarga.js';
import { aLista, fechaSolo, numero } from '../../utils/formato.js';
import Cargando from '../../components/feedback/Cargando.jsx';
import MensajeError from '../../components/feedback/MensajeError.jsx';
import EstadoVacio from '../../components/feedback/EstadoVacio.jsx';
import BadgeAlerta from '../../components/feedback/BadgeAlerta.jsx';
import Reveal from '../../components/ui/Reveal.jsx';
import '../../styles/vistas.css';

const ETIQUETAS = {
  total_donaciones: 'Donaciones registradas',
  total_unidades: 'Unidades recibidas',
  unidades_disponibles: 'Unidades disponibles',
  total_entregas: 'Entregas realizadas',
  total_beneficiarios: 'Familias beneficiarias',
  solicitudes_pendientes: 'Solicitudes pendientes',
  productos_por_vencer: 'Productos por vencer',
  productos_vencidos: 'Productos vencidos',
};

const humanizar = (clave) => ETIQUETAS[clave] ?? clave.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

const Resumen = () => {
  const { datos, error, cargando, recargar } = useCarga(() => reportesApi.resumen(), []);
  if (cargando) return <Cargando tarjetas={4} />;
  if (error) return <MensajeError error={error} onReintentar={recargar} />;
  const entradas = Object.entries(datos || {}).filter(([, v]) => v !== null && v !== '' && !Number.isNaN(Number(v)));
  if (!entradas.length) return <EstadoVacio titulo="Sin datos para resumir" />;
  return (
    <div className="cifras grupo-tarjetas">
      {entradas.map(([clave, valor]) => (
        <div key={clave} className="tarjeta"><strong>{numero(valor)}</strong><span>{humanizar(clave)}</span></div>
      ))}
    </div>
  );
};

const PorVencer = () => {
  const { datos, error, cargando, recargar } = useCarga(() => reportesApi.porVencer(), []);
  if (cargando) return <Cargando lineas={4} />;
  if (error) return <MensajeError error={error} onReintentar={recargar} />;
  const lista = aLista(datos);
  if (!lista.length) return <EstadoVacio titulo="Nada por vencer pronto" mensaje="Buen trabajo: no hay productos en riesgo." />;
  return (
    <div className="tabla-wrap">
      <table className="tabla">
        <thead><tr><th>Producto</th><th>Disponible</th><th>Vence</th><th>Alerta</th></tr></thead>
        <tbody>
          {lista.map((p) => (
            <tr key={p.id ?? `${p.producto}-${p.fecha_vencimiento}`}>
              <td>{p.producto}</td>
              <td>{p.cantidad_disponible ?? p.cantidad}</td>
              <td>{fechaSolo(p.fecha_vencimiento)}</td>
              <td><BadgeAlerta alerta={p.alerta ?? 'por_vencer'} dias={p.dias_para_vencer} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const EntregasPorMes = () => {
  const { datos, error, cargando, recargar } = useCarga(() => reportesApi.entregasPorMes(), []);
  if (cargando) return <Cargando lineas={5} />;
  if (error) return <MensajeError error={error} onReintentar={recargar} />;
  const filas = aLista(datos).map((r) => ({
    mes: String(r.mes ?? r.periodo ?? '').slice(0, 7),
    total: Number(r.total ?? r.entregas ?? r.cantidad ?? r.count ?? 0),
  }));
  if (!filas.length) return <EstadoVacio titulo="Aún no hay entregas para graficar" />;
  const max = Math.max(...filas.map((f) => f.total), 1);
  return (
    <div className="tarjeta">
      <div className="barras" role="img" aria-label="Entregas por mes">
        {filas.map((f) => (
          <div key={f.mes} className="barra-col">
            <strong>{f.total}</strong>
            <div className="barra" style={{ '--h': `${Math.max((f.total / max) * 100, 2)}%` }} />
            <span>{f.mes}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Reportes = () => (
  <section className="contenedor pagina">
    <div className="pagina__cab">
      <span className="etiqueta">Administración</span>
      <h2>Reportes</h2>
      <p>Una mirada rápida a lo que entra, lo que sale y lo que está por vencer.</p>
    </div>
    <Reveal><Resumen /></Reveal>
    <div className="cab-seccion"><h3>Productos por vencer</h3></div>
    <Reveal><PorVencer /></Reveal>
    <div className="cab-seccion"><h3>Entregas por mes</h3></div>
    <Reveal><EntregasPorMes /></Reveal>
  </section>
);

export default Reportes;