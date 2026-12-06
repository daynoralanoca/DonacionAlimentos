import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { solicitudesApi } from '../../api/solicitudesApi.js';
import { usuariosApi } from '../../api/usuariosApi.js';
import { useCarga } from '../../hooks/useCarga.js';
import { useErrorFormulario } from '../../hooks/useErrorFormulario.js';
import { aLista, fechaHora, numero } from '../../utils/formato.js';
import Cargando from '../../components/feedback/Cargando.jsx';
import MensajeError from '../../components/feedback/MensajeError.jsx';
import EstadoVacio from '../../components/feedback/EstadoVacio.jsx';
import Modal from '../../components/feedback/Modal.jsx';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';
import '../../styles/vistas.css';

const ESTADOS = [['pendiente', 'Pendientes'], ['aprobada', 'Aprobadas'], ['rechazada', 'Rechazadas'], ['atendida', 'Atendidas']];

const FormAprobar = ({ solicitud, onHecho, onCerrar }) => {
  const toast = useToast();
  const voluntarios = useCarga(() => usuariosApi.listar({ rol: 'voluntario' }), []);
  const [voluntarioId, setVoluntarioId] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { aviso, limpiar, manejar } = useErrorFormulario();

  const aprobar = async (ev) => {
    ev.preventDefault();
    limpiar();
    setEnviando(true);
    try {
      await solicitudesApi.aprobar(solicitud.id, voluntarioId ? Number(voluntarioId) : undefined);
      toast.exito('Solicitud aprobada y asignada a un voluntario.');
      onHecho();
    } catch (e) {
      manejar(e);
    } finally {
      setEnviando(false);
    }
  };

  const opciones = [
    { valor: '', texto: 'Asignación automática (menos carga)' },
    ...aLista(voluntarios.datos).map((v) => ({ valor: v.id, texto: `${v.nombre} ${v.apellido}` })),
  ];

  return (
    <form className="formulario" onSubmit={aprobar}>
      <p style={{ margin: 0 }}>Aprobarás la solicitud de <strong>{solicitud.nombre}</strong> y se enviará al voluntario elegido.</p>
      {voluntarios.error && <MensajeError error={voluntarios.error} onReintentar={voluntarios.recargar} />}
      {aviso && <div className={`aviso aviso--${aviso.tipo}`} role="alert">{aviso.mensaje}</div>}
      <Campo label="Voluntario" nombre="voluntario_id" as="select" value={voluntarioId} onChange={(e) => setVoluntarioId(e.target.value)} opciones={opciones} disabled={voluntarios.cargando} />
      <div className="modal__acciones">
        <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
        <Boton type="submit" cargando={enviando}>Aceptar solicitud</Boton>
      </div>
    </form>
  );
};

const FormRechazar = ({ solicitud, onHecho, onCerrar }) => {
  const toast = useToast();
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { campos, aviso, limpiar, manejar, fijarCampos } = useErrorFormulario();

  const rechazar = async (ev) => {
    ev.preventDefault();
    limpiar();
    if (motivo.trim().length < 10) {
      fijarCampos({ motivo: 'Escribe una respuesta de al menos 10 caracteres' });
      return;
    }
    setEnviando(true);
    try {
      await solicitudesApi.rechazar(solicitud.id, motivo.trim());
      toast.exito(`Respuesta enviada al correo de ${solicitud.nombre}.`);
      onHecho();
    } catch (e) {
      manejar(e);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="formulario" onSubmit={rechazar} noValidate>
      <p style={{ margin: 0 }}>Esta respuesta llegará al correo <strong>{solicitud.correo}</strong>.</p>
      {aviso && <div className={`aviso aviso--${aviso.tipo}`} role="alert">{aviso.mensaje}</div>}
      <Campo label="Respuesta para el postulante" nombre="motivo" as="textarea" value={motivo} onChange={(e) => setMotivo(e.target.value)} error={campos.motivo} ayuda="Explica con respeto el motivo (mínimo 10 caracteres)" />
      <div className="modal__acciones">
        <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
        <Boton type="submit" variante="peligro" cargando={enviando}>Rechazar y enviar respuesta</Boton>
      </div>
    </form>
  );
};

const Peticiones = () => {
  const [estado, setEstado] = useState('pendiente');
  const { datos, error, cargando, recargar } = useCarga(() => solicitudesApi.listar(estado), [estado]);
  const [accion, setAccion] = useState(null);
  const lista = aLista(datos);

  const cerrar = () => setAccion(null);
  const terminar = () => {
    cerrar();
    recargar();
  };

  return (
    <section className="contenedor pagina">
      <div className="pagina__cab">
        <span className="etiqueta">Administración</span>
        <h2>Peticiones de apoyo</h2>
        <p>Revisa cada solicitud. Al aceptar se asigna a un voluntario; al rechazar, el postulante recibe tu respuesta por correo.</p>
      </div>

      <div className="chips" role="tablist">
        {ESTADOS.map(([valor, texto]) => (
          <button key={valor} type="button" role="tab" aria-selected={estado === valor} className={`chip${estado === valor ? ' activo' : ''}`} onClick={() => setEstado(valor)}>
            {texto}
          </button>
        ))}
      </div>

      {cargando && <Cargando tarjetas={2} />}
      {error && <MensajeError error={error} onReintentar={recargar} />}
      {!cargando && !error && lista.length === 0 && <EstadoVacio titulo="No hay solicitudes en este estado" />}

      {!cargando && !error && lista.length > 0 && (
        <div className="grid-tarjetas grupo-tarjetas">
          {lista.map((s) => (
            <article key={s.id} className="tarjeta">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.6rem', alignItems: 'start' }}>
                <h3>{s.nombre}</h3>
                <span className={`badge badge--${s.estado}`}>{s.estado}</span>
              </div>
              <dl className="detalle">
                <div><dt>Dirección</dt><dd>{s.direccion}</dd></div>
                <div><dt>Correo</dt><dd>{s.correo}</dd></div>
                <div><dt>Personas en el hogar</dt><dd>{s.miembros_familia}</dd></div>
                <div><dt>Ingreso mensual</dt><dd>{numero(s.ingreso_mensual)}</dd></div>
                <div className="completo"><dt>Condiciones</dt><dd>{s.condiciones}</dd></div>
                <div className="completo"><dt>Alimentos que necesita</dt><dd>{s.alimentos_necesarios}</dd></div>
                {s.creado_en && <div className="completo"><dt>Recibida</dt><dd>{fechaHora(s.creado_en)}</dd></div>}
                {s.estado === 'rechazada' && s.motivo_rechazo && <div className="completo"><dt>Respuesta enviada</dt><dd>{s.motivo_rechazo}</dd></div>}
                {s.estado === 'aprobada' && (s.voluntario_nombre || s.voluntario_id) && <div className="completo"><dt>Voluntario asignado</dt><dd>{s.voluntario_nombre ?? `#${s.voluntario_id}`}</dd></div>}
              </dl>
              {s.estado === 'pendiente' && (
                <div className="acciones">
                  <Boton onClick={() => setAccion({ tipo: 'aprobar', solicitud: s })}>Aceptar</Boton>
                  <Boton variante="peligro" onClick={() => setAccion({ tipo: 'rechazar', solicitud: s })}>Rechazar</Boton>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Modal abierto={accion?.tipo === 'aprobar'} titulo="Aceptar solicitud" onCerrar={cerrar}>
        {accion?.tipo === 'aprobar' && <FormAprobar solicitud={accion.solicitud} onHecho={terminar} onCerrar={cerrar} />}
      </Modal>
      <Modal abierto={accion?.tipo === 'rechazar'} titulo="Rechazar solicitud" onCerrar={cerrar}>
        {accion?.tipo === 'rechazar' && <FormRechazar solicitud={accion.solicitud} onHecho={terminar} onCerrar={cerrar} />}
      </Modal>
    </section>
  );
};

export default Peticiones;