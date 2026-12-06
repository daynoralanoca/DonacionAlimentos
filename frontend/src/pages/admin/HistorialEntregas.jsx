import { useState } from 'react';
import { Link } from 'react-router-dom';
import { entregasApi } from '../../api/entregasApi.js';
import { useCarga } from '../../hooks/useCarga.js';
import { fechaHora, numero } from '../../utils/formato.js';
import Cargando from '../../components/feedback/Cargando.jsx';
import MensajeError from '../../components/feedback/MensajeError.jsx';
import EstadoVacio from '../../components/feedback/EstadoVacio.jsx';
import Boton from '../../components/ui/Boton.jsx';
import '../../styles/vistas.css';

const LIMITE = 15;

const HistorialEntregas = () => {
  const [pagina, setPagina] = useState(1);
  const { datos, error, cargando, recargar } = useCarga(() => entregasApi.historial({ page: pagina, limit: LIMITE }), [pagina]);

  return (
    <section className="contenedor pagina">
      <div className="pagina__cab">
        <span className="etiqueta">Administración</span>
        <h2>Historial de entregas</h2>
        <p>Todo lo entregado: a qué familia, qué recibió y qué voluntario lo llevó. <Link to="/" className="enlace">Volver al panel</Link></p>
      </div>

      {cargando && <Cargando lineas={8} />}
      {error && <MensajeError error={error} onReintentar={recargar} />}
      {!cargando && !error && datos?.items.length === 0 && <EstadoVacio titulo="Aún no hay entregas registradas" />}

      {!cargando && !error && datos?.items.length > 0 && (
        <>
          <div className="tabla-wrap">
            <table className="tabla">
              <thead><tr><th>Fecha</th><th>Familia</th><th>Qué recibió</th><th>Cantidad</th><th>Entregó</th></tr></thead>
              <tbody>
                {datos.items.map((e) => (
                  <tr key={e.id}>
                    <td>{fechaHora(e.fecha)}</td>
                    <td><strong>{e.familia}</strong>{e.direccion && <><br /><small style={{ color: 'var(--texto-suave)' }}>{e.direccion}</small></>}</td>
                    <td>{e.producto}</td>
                    <td>{e.cantidad}</td>
                    <td>{e.voluntario}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="paginacion">
            <span style={{ fontSize: '.88rem' }}>{numero(datos.total)} registros · Página {pagina} de {datos.paginas}</span>
            <div className="acciones">
              <Boton variante="secundario" className="btn--sm" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>Anterior</Boton>
              <Boton variante="secundario" className="btn--sm" disabled={pagina >= datos.paginas} onClick={() => setPagina((p) => p + 1)}>Siguiente</Boton>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default HistorialEntregas;