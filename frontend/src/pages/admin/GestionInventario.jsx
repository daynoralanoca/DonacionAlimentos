import { useMemo, useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { donacionesApi } from '../../api/donacionesApi.js';
import { mensajeDeError } from '../../api/client.js';
import { useCarga } from '../../hooks/useCarga.js';
import { aLista, calcularAlerta, diasParaVencer, fechaSolo } from '../../utils/formato.js';
import Cargando from '../../components/feedback/Cargando.jsx';
import MensajeError from '../../components/feedback/MensajeError.jsx';
import EstadoVacio from '../../components/feedback/EstadoVacio.jsx';
import BadgeAlerta from '../../components/feedback/BadgeAlerta.jsx';
import Modal from '../../components/feedback/Modal.jsx';
import FormDonacion, { TIPOS_PRODUCTO } from '../../components/formularios/FormDonacion.jsx';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';
import '../../styles/vistas.css';

const ESTADOS = ['pendiente_recepcion', 'disponible', 'agotada', 'vencida'];

const GestionInventario = () => {
  const toast = useToast();
  const { datos, error, cargando, recargar } = useCarga(() => donacionesApi.listar(), []);
  const [filtros, setFiltros] = useState({ q: '', alerta: '', estado: '' });
  const [modal, setModal] = useState(null); // { tipo: 'crear'|'editar'|'eliminar', donacion? }
  const [eliminando, setEliminando] = useState(false);

  const filas = useMemo(
    () =>
      aLista(datos)
        .map((d) => ({ ...d, _alerta: d.alerta ?? calcularAlerta(d.fecha_vencimiento), _dias: d.dias_para_vencer ?? diasParaVencer(d.fecha_vencimiento) }))
        .filter((d) => (!filtros.q || `${d.producto} ${d.nombre_donante ?? ''}`.toLowerCase().includes(filtros.q.toLowerCase())))
        .filter((d) => !filtros.alerta || d._alerta === filtros.alerta)
        .filter((d) => !filtros.estado || d.estado === filtros.estado)
        .sort((a, b) => a._dias - b._dias),
    [datos, filtros],
  );

  const cambiarFiltro = (e) => setFiltros((f) => ({ ...f, [e.target.name]: e.target.value }));
  const cerrar = () => setModal(null);

  const crear = async (payload) => {
    await donacionesApi.crear(payload);
    toast.exito('Donación creada. Queda pendiente de recepción por un voluntario.');
    cerrar();
    recargar();
  };

  const editar = async (payload) => {
    await donacionesApi.actualizar(modal.donacion.id, payload);
    toast.exito('Donación actualizada.');
    cerrar();
    recargar();
  };

  const eliminar = async () => {
    setEliminando(true);
    try {
      await donacionesApi.eliminar(modal.donacion.id);
      toast.exito('Donación eliminada.');
      cerrar();
      recargar();
    } catch (e) {
      toast.error(mensajeDeError(e));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <section className="contenedor pagina">
      <div className="pagina__cab" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <span className="etiqueta">Administración</span>
          <h2 style={{ marginBottom: '.3rem' }}>Gestión del inventario</h2>
          <p style={{ margin: 0 }}>Donaciones con alertas de vencimiento. Lo que vence primero aparece arriba.</p>
        </div>
        <Boton onClick={() => setModal({ tipo: 'crear' })}>Nueva donación</Boton>
      </div>

      <div className="filtros">
        <Campo label="Buscar" nombre="q" value={filtros.q} onChange={cambiarFiltro} placeholder="Producto o donante" />
        <Campo label="Alerta" nombre="alerta" as="select" value={filtros.alerta} onChange={cambiarFiltro} opciones={[{ valor: '', texto: 'Todas' }, { valor: 'vencido', texto: 'Vencidos' }, { valor: 'por_vencer', texto: 'Por vencer' }, { valor: 'ok', texto: 'Vigentes' }]} />
        <Campo label="Estado" nombre="estado" as="select" value={filtros.estado} onChange={cambiarFiltro} opciones={[{ valor: '', texto: 'Todos' }, ...ESTADOS.map((e) => ({ valor: e, texto: e.replace('_', ' ') }))]} />
        <Boton variante="secundario" onClick={() => setFiltros({ q: '', alerta: '', estado: '' })}>Limpiar</Boton>
      </div>

      {cargando && <Cargando lineas={6} />}
      {error && <MensajeError error={error} onReintentar={recargar} />}
      {!cargando && !error && filas.length === 0 && <EstadoVacio titulo="No hay donaciones con esos filtros" mensaje="Prueba limpiando los filtros o crea una nueva donación." />}

      {!cargando && !error && filas.length > 0 && (
        <div className="tabla-wrap">
          <table className="tabla">
            <thead><tr><th>Producto</th><th>Tipo</th><th>Disponible / Total</th><th>Vence</th><th>Alerta</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {filas.map((d) => (
                <tr key={d.id}>
                  <td><strong>{d.producto}</strong><br /><small style={{ color: 'var(--texto-suave)' }}>{d.nombre_donante}</small></td>
                  <td>{d.tipo}</td>
                  <td>{d.cantidad_disponible} / {d.cantidad}</td>
                  <td>{fechaSolo(d.fecha_vencimiento)}</td>
                  <td><BadgeAlerta alerta={d._alerta} dias={d._dias} /></td>
                  <td><span className={`badge badge--${d.estado}`}>{String(d.estado).replace('_', ' ')}</span></td>
                  <td>
                    <div className="acciones">
                      <Boton variante="secundario" className="btn--sm" onClick={() => setModal({ tipo: 'editar', donacion: d })}>Editar</Boton>
                      <Boton variante="peligro" className="btn--sm" onClick={() => setModal({ tipo: 'eliminar', donacion: d })}>Eliminar</Boton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal abierto={modal?.tipo === 'crear'} titulo="Nueva donación" onCerrar={cerrar}>
        {modal?.tipo === 'crear' && <FormDonacion etiqueta="Crear donación" onGuardar={crear} onCancelar={cerrar} />}
      </Modal>
      <Modal abierto={modal?.tipo === 'editar'} titulo="Editar donación" onCerrar={cerrar}>
        {modal?.tipo === 'editar' && <FormDonacion inicial={modal.donacion} etiqueta="Guardar cambios" onGuardar={editar} onCancelar={cerrar} />}
      </Modal>
      <Modal abierto={modal?.tipo === 'eliminar'} titulo="Eliminar donación" onCerrar={cerrar}>
        {modal?.tipo === 'eliminar' && (
          <>
            <p>¿Seguro que quieres eliminar <strong>{modal.donacion.producto}</strong> ({modal.donacion.cantidad} unidades)? Esta acción no se puede deshacer.</p>
            <div className="modal__acciones">
              <Boton variante="secundario" onClick={cerrar}>Cancelar</Boton>
              <Boton variante="peligro" cargando={eliminando} onClick={eliminar}>Sí, eliminar</Boton>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
};

export { TIPOS_PRODUCTO };
export default GestionInventario;