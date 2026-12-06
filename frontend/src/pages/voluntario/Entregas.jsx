import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { solicitudesApi } from '../../api/solicitudesApi.js';
import { inventarioApi } from '../../api/inventarioApi.js';
import { entregasApi } from '../../api/entregasApi.js';
import { useCarga } from '../../hooks/useCarga.js';
import { useErrorFormulario } from '../../hooks/useErrorFormulario.js';
import { aLista, calcularAlerta, diasParaVencer, fechaHora, fechaSolo } from '../../utils/formato.js';
import Cargando from '../../components/feedback/Cargando.jsx';
import MensajeError from '../../components/feedback/MensajeError.jsx';
import EstadoVacio from '../../components/feedback/EstadoVacio.jsx';
import BadgeAlerta from '../../components/feedback/BadgeAlerta.jsx';
import Modal from '../../components/feedback/Modal.jsx';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';
import '../../styles/vistas.css';

const FormEntrega = ({ solicitud, productos, onHecho, onCerrar }) => {
  const toast = useToast();
  const [donacionId, setDonacionId] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [observacion, setObservacion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { campos, aviso, limpiar, manejar, fijarCampos } = useErrorFormulario();
  const producto = productos.find((p) => String(p.id) === String(donacionId));
  const alerta = producto ? producto.alerta ?? calcularAlerta(producto.fecha_vencimiento) : null;

  const enviar = async (ev) => {
    ev.preventDefault();
    limpiar();
    const e = {};
    if (!donacionId) e.donacion_id = 'Selecciona un producto';
    const c = Number(cantidad);
    if (!Number.isInteger(c) || c < 1) e.cantidad = 'La cantidad debe ser un entero mayor a 0';
    if (Object.keys(e).length) {
      fijarCampos(e);
      return;
    }
    setEnviando(true);
    try {
      await entregasApi.crear({
        beneficiario_id: solicitud.beneficiario_id,
        donacion_id: Number(donacionId),
        cantidad: c,
        solicitud_id: solicitud.id,
        observacion: observacion.trim() || undefined,
      });
      toast.exito('Entrega registrada correctamente.');
      onHecho();
    } catch (error) {
      manejar(error);
    } finally {
      setEnviando(false);
    }
  };

  const opciones = [
    { valor: '', texto: 'Selecciona un producto…' },
    ...productos.map((p) => {
      const a = p.alerta ?? calcularAlerta(p.fecha_vencimiento);
      return {
        valor: p.id,
        texto: `${p.producto} · ${p.cantidad_disponible} disp. · vence ${fechaSolo(p.fecha_vencimiento)}${a === 'vencido' ? ' · VENCIDO' : ''}`,
      };
    }),
  ];

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <p style={{ margin: 0 }}><strong>{solicitud.nombre}</strong> · {solicitud.direccion}<br /><span style={{ color: 'var(--texto-suave)' }}>Necesita: {solicitud.alimentos_necesarios}</span></p>
      {!solicitud.beneficiario_id && <div className="aviso aviso--error">Esta solicitud aún no tiene un beneficiario vinculado, no se puede registrar la entrega.</div>}
      {aviso && <div className={`aviso aviso--${aviso.tipo}`} role="alert">{aviso.mensaje}</div>}
      <Campo label="Producto" nombre="donacion_id" as="select" value={donacionId} onChange={(e) => setDonacionId(e.target.value)} error={campos.donacion_id} opciones={opciones} />
      {producto && (
        <p style={{ margin: 0, display: 'flex', gap: '.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          Stock disponible: <strong>{producto.cantidad_disponible}</strong>
          <BadgeAlerta alerta={alerta} dias={producto.dias_para_vencer ?? diasParaVencer(producto.fecha_vencimiento)} />
        </p>
      )}
      <Campo label="Cantidad a entregar" nombre="cantidad" type="number" min="1" step="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} error={campos.cantidad} />
      <Campo label="Observación (opcional)" nombre="observacion" as="textarea" value={observacion} onChange={(e) => setObservacion(e.target.value)} error={campos.observacion} />
      <div className="modal__acciones">
        <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
        <Boton type="submit" cargando={enviando} disabled={!solicitud.beneficiario_id}>Registrar entrega</Boton>
      </div>
    </form>
  );
};

const Entregas = () => {
  const asignadas = useCarga(() => solicitudesApi.asignadas(), []);
  const inventario = useCarga(() => inventarioApi.listar(), []);
  const mias = useCarga(() => entregasApi.mias(), []);
  const [seleccionada, setSeleccionada] = useState(null);

  const pendientes = aLista(asignadas.datos).filter((s) => !s.estado || s.estado === 'aprobada');
  const productos = aLista(inventario.datos).filter((p) => Number(p.cantidad_disponible) > 0 && (!p.estado || p.estado === 'disponible' || p.estado === 'vencida'));

  const terminar = () => {
    setSeleccionada(null);
    asignadas.recargar();
    inventario.recargar();
    mias.recargar();
  };

  return (
    <section className="contenedor pagina">
      <div className="pagina__cab">
        <span className="etiqueta">Voluntariado</span>
        <h2>Entregas</h2>
        <p>Solicitudes aprobadas y asignadas a ti. Registra cada entrega cuando llegues a la familia.</p>
      </div>

      {asignadas.cargando && <Cargando tarjetas={3} />}
      {asignadas.error && <MensajeError error={asignadas.error} onReintentar={asignadas.recargar} />}
      {!asignadas.cargando && !asignadas.error && pendientes.length === 0 && (
        <EstadoVacio titulo="No tienes entregas pendientes" mensaje="Cuando el administrador te asigne una familia, la verás aquí." />
      )}
      {pendientes.length > 0 && (
        <div className="grid-tarjetas grupo-tarjetas">
          {pendientes.map((s) => (
            <article key={s.id} className="tarjeta">
              <h3>{s.nombre}</h3>
              <dl className="detalle">
                <div><dt>Dirección</dt><dd>{s.direccion}</dd></div>
                <div><dt>Personas en el hogar</dt><dd>{s.miembros_familia}</dd></div>
                <div className="completo"><dt>Alimentos que necesita</dt><dd>{s.alimentos_necesarios}</dd></div>
                <div className="completo"><dt>Condiciones</dt><dd>{s.condiciones}</dd></div>
              </dl>
              <Boton onClick={() => setSeleccionada(s)}>Registrar entrega</Boton>
            </article>
          ))}
        </div>
      )}

      <div className="cab-seccion"><h3>Mis entregas realizadas</h3></div>
      {mias.cargando && <Cargando lineas={4} />}
      {mias.error && <MensajeError error={mias.error} onReintentar={mias.recargar} />}
      {!mias.cargando && !mias.error && mias.datos?.length === 0 && <EstadoVacio titulo="Aún no registras entregas" />}
      {mias.datos?.length > 0 && (
        <div className="tabla-wrap">
          <table className="tabla">
            <thead><tr><th>Fecha</th><th>Familia</th><th>Producto</th><th>Cantidad</th></tr></thead>
            <tbody>
              {mias.datos.map((e) => (
                <tr key={e.id}><td>{fechaHora(e.fecha)}</td><td>{e.familia}</td><td>{e.producto}</td><td>{e.cantidad}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal abierto={Boolean(seleccionada)} titulo="Registrar entrega" onCerrar={() => setSeleccionada(null)}>
        {seleccionada && (
          inventario.error ? (
            <MensajeError error={inventario.error} onReintentar={inventario.recargar} />
          ) : (
            <FormEntrega solicitud={seleccionada} productos={productos} onHecho={terminar} onCerrar={() => setSeleccionada(null)} />
          )
        )}
      </Modal>
    </section>
  );
};

export default Entregas;