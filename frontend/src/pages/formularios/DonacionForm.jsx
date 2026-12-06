import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import client, { datos, erroresDeCampos, mensajeDeError } from '../../api/client.js';
import { donacionesApi } from '../../api/donacionesApi.js';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';

const TIPOS = ['Granos y cereales', 'Enlatados', 'Lácteos', 'Aceites y grasas', 'Frutas y verduras', 'Panadería', 'Bebidas', 'Otros'];

const hoyISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const DonacionForm = () => {
  const { usuario } = useAuth();
  const toast = useToast();
  const vacio = {
    nombre_donante: `${usuario.nombre} ${usuario.apellido}`.trim(),
    producto: '',
    tipo: '',
    cantidad: '',
    fecha_vencimiento: '',
    descripcion: '',
  };
  const [form, setForm] = useState(vacio);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [registrada, setRegistrada] = useState(false);
  const [sedes, setSedes] = useState({ cargando: false, lista: [], error: '' });

  useEffect(() => {
    if (!registrada) return undefined;
    let activo = true;
    setSedes({ cargando: true, lista: [], error: '' });
    client
      .get('/publico/sedes')
      .then((r) => activo && setSedes({ cargando: false, lista: datos(r) || [], error: '' }))
      .catch((e) => activo && setSedes({ cargando: false, lista: [], error: mensajeDeError(e) }));
    return () => {
      activo = false;
    };
  }, [registrada]);

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validar = () => {
    const e = {};
    if (!form.nombre_donante.trim()) e.nombre_donante = 'El nombre del donante es obligatorio';
    if (!form.producto.trim()) e.producto = 'Indica qué producto donarás';
    if (!form.tipo) e.tipo = 'Selecciona el tipo de producto';
    const cantidad = Number(form.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1) e.cantidad = 'La cantidad debe ser un entero mayor a 0';
    if (!form.fecha_vencimiento) e.fecha_vencimiento = 'La fecha de vencimiento es obligatoria';
    else if (form.fecha_vencimiento < hoyISO()) e.fecha_vencimiento = 'No puede ser anterior a hoy';
    if (form.descripcion.length > 300) e.descripcion = 'Máximo 300 caracteres';
    return e;
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    setAviso('');
    if (Object.keys(e).length) return;
    setEnviando(true);
    try {
      await donacionesApi.crear({
        nombre_donante: form.nombre_donante.trim(),
        producto: form.producto.trim(),
        tipo: form.tipo,
        cantidad: Number(form.cantidad),
        fecha_vencimiento: form.fecha_vencimiento,
        descripcion: form.descripcion.trim() || undefined,
      });
      toast.exito('Tu donación quedó registrada, gracias por colaborar.');
      setRegistrada(true);
    } catch (error) {
      setErrores(erroresDeCampos(error));
      setAviso(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  const otra = () => {
    setForm(vacio);
    setErrores({});
    setRegistrada(false);
  };

  if (registrada) {
    return (
      <section className="contenedor pagina formulario-ancho">
        <span className="etiqueta">Donación registrada</span>
        <h2>Tu donación quedó registrada, gracias por colaborar.</h2>
        <p style={{ color: 'var(--texto-suave)' }}>Llévala a cualquiera de nuestras sedes para que un voluntario confirme la recepción.</p>
        {sedes.cargando && <div className="skeleton" style={{ height: 96 }} />}
        {sedes.error && <div className="aviso aviso--error">{sedes.error}</div>}
        {!sedes.cargando && !sedes.error && sedes.lista.length === 0 && <div className="aviso aviso--info">Pronto publicaremos nuestras sedes.</div>}
        <div className="grid-tarjetas grupo-tarjetas" style={{ margin: '1.5rem 0' }}>
          {sedes.lista.map((s) => (
            <article key={s.id ?? s.nombre} className="tarjeta">
              <h3>{s.nombre}</h3>
              <p style={{ margin: 0 }}>{s.direccion}</p>
              {s.horario && <p style={{ margin: '.3rem 0 0', color: 'var(--texto-suave)' }}>{s.horario}</p>}
              {s.telefono && <p style={{ margin: '.3rem 0 0', color: 'var(--texto-suave)' }}>{s.telefono}</p>}
            </article>
          ))}
        </div>
        <Boton variante="secundario" onClick={otra}>Registrar otra donación</Boton>
      </section>
    );
  }

  return (
    <section className="contenedor pagina formulario-ancho">
      <span className="etiqueta">Donar</span>
      <h2>Gracias por abrirle la puerta a otra familia</h2>
      <p style={{ color: 'var(--texto-suave)' }}>Cuéntanos qué vas a donar y dónde llevarlo te lo mostramos al terminar.</p>
      <form className="formulario tarjeta" onSubmit={enviar} noValidate>
        {aviso && <div className="aviso aviso--error" role="alert">{aviso}</div>}
        <Campo label="Nombre del donante" nombre="nombre_donante" value={form.nombre_donante} onChange={cambiar} error={errores.nombre_donante} />
        <div className="form-grid">
          <Campo label="Producto que deseas donar" nombre="producto" value={form.producto} onChange={cambiar} error={errores.producto} placeholder="Ej.: Arroz" />
          <Campo label="Tipo" nombre="tipo" as="select" value={form.tipo} onChange={cambiar} error={errores.tipo} opciones={[{ valor: '', texto: 'Selecciona…' }, ...TIPOS]} />
          <Campo label="Cantidad" nombre="cantidad" type="number" min="1" step="1" value={form.cantidad} onChange={cambiar} error={errores.cantidad} />
          <Campo label="Fecha de vencimiento" nombre="fecha_vencimiento" type="date" min={hoyISO()} value={form.fecha_vencimiento} onChange={cambiar} error={errores.fecha_vencimiento} />
        </div>
        <Campo label="Descripción (opcional)" nombre="descripcion" as="textarea" value={form.descripcion} onChange={cambiar} error={errores.descripcion} ayuda="Marca, presentación, estado… máximo 300 caracteres" />
        <Boton type="submit" cargando={enviando}>Registrar donación</Boton>
      </form>
    </section>
  );
};

export default DonacionForm;