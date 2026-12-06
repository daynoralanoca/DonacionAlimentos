import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { solicitudesApi } from '../api/solicitudesApi.js';
import { useCarga } from '../hooks/useCarga.js';
import { aLista } from '../utils/formato.js';
import Cargando from '../components/feedback/Cargando.jsx';
import MensajeError from '../components/feedback/MensajeError.jsx';
import EstadoVacio from '../components/feedback/EstadoVacio.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import '../styles/vistas.css';

const PASOS = [
  { n: '1', titulo: 'Confirma las donaciones que llegan', texto: 'Cuando un donador entregue sus productos, confírmalos para que entren al inventario.', to: '/voluntario/donaciones' },
  { n: '2', titulo: 'Revisa tus entregas asignadas', texto: 'El administrador te asigna las familias aprobadas. Ahí verás qué necesita cada una.', to: '/voluntario/entregas' },
  { n: '3', titulo: 'Registra cada entrega', texto: 'Elige el producto y la cantidad. Nosotros cuidamos que no esté vencido ni se repita.', to: '/voluntario/entregas' },
];

const InicioVoluntario = () => {
  const { usuario } = useAuth();
  const { datos, error, cargando, recargar } = useCarga(() => solicitudesApi.asignadas(), []);
  const pendientes = aLista(datos).filter((s) => !s.estado || s.estado === 'aprobada');

  return (
    <section className="contenedor pagina">
      <div className="pagina__cab">
        <span className="etiqueta">Voluntariado</span>
        <h1>Tus primeros pasos</h1>
        <p>Hola, {usuario.nombre}. Gracias por sumarte. Así funciona tu día como voluntario.</p>
      </div>

      <div className="pasos grupo-tarjetas">
        {PASOS.map((p, i) => (
          <Reveal key={p.n} retraso={i * 90}>
            <Link to={p.to} className="tarjeta paso">
              <span className="paso__num">{p.n}</span>
              <h3>{p.titulo}</h3>
              <p style={{ margin: 0, color: 'var(--texto-suave)' }}>{p.texto}</p>
            </Link>
          </Reveal>
        ))}
      </div>

      <div className="cab-seccion">
        <h3>Solicitudes asignadas pendientes</h3>
        <Link to="/voluntario/entregas" className="enlace">Ir a entregas</Link>
      </div>
      {cargando && <Cargando lineas={3} />}
      {error && <MensajeError error={error} onReintentar={recargar} />}
      {!cargando && !error && pendientes.length === 0 && (
        <EstadoVacio titulo="Sin entregas pendientes" mensaje="Cuando el administrador apruebe una familia para ti, aparecerá aquí." />
      )}
      {!cargando && !error && pendientes.length > 0 && (
        <div className="grid-tarjetas grupo-tarjetas">
          {pendientes.map((s) => (
            <article key={s.id} className="tarjeta">
              <h3>{s.nombre}</h3>
              <p style={{ margin: 0 }}>{s.direccion}</p>
              <p style={{ margin: '.4rem 0 0', color: 'var(--texto-suave)' }}>Necesita: {s.alimentos_necesarios}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default InicioVoluntario;