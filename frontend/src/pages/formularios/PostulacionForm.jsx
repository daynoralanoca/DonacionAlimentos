import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { erroresDeCampos, mensajeDeError } from '../../api/client.js';
import { solicitudesApi } from '../../api/solicitudesApi.js';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PostulacionForm = () => {
  const { usuario } = useAuth();
  const toast = useToast();
  const vacio = {
    nombre: `${usuario.nombre} ${usuario.apellido}`.trim(),
    direccion: '',
    correo: usuario.correo || '',
    condiciones: '',
    miembros_familia: '',
    ingreso_mensual: '',
    alimentos_necesarios: '',
  };
  const [form, setForm] = useState(vacio);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!form.direccion.trim()) e.direccion = 'Escribe el nombre de tu calle';
    if (!CORREO.test(form.correo.trim())) e.correo = 'Ingresa un correo válido';
    if (!form.condiciones.trim()) e.condiciones = 'Cuéntanos en qué condiciones vives';
    else if (form.condiciones.length > 500) e.condiciones = 'Máximo 500 caracteres';
    const miembros = Number(form.miembros_familia);
    if (!Number.isInteger(miembros) || miembros < 1) e.miembros_familia = 'Indica cuántas personas viven contigo (mínimo 1)';
    const ingreso = Number(form.ingreso_mensual);
    if (form.ingreso_mensual === '' || Number.isNaN(ingreso) || ingreso < 0) e.ingreso_mensual = 'Ingresa un monto mayor o igual a 0';
    if (!form.alimentos_necesarios.trim()) e.alimentos_necesarios = 'Indica qué alimentos necesitas';
    else if (form.alimentos_necesarios.length > 500) e.alimentos_necesarios = 'Máximo 500 caracteres';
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
      await solicitudesApi.crear({
        nombre: form.nombre.trim(),
        direccion: form.direccion.trim(),
        correo: form.correo.trim(),
        condiciones: form.condiciones.trim(),
        miembros_familia: Number(form.miembros_familia),
        ingreso_mensual: Number(form.ingreso_mensual),
        alimentos_necesarios: form.alimentos_necesarios.trim(),
      });
      toast.exito('Recibimos tu solicitud.');
      setEnviada(true);
    } catch (error) {
      setErrores(erroresDeCampos(error));
      setAviso(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  if (enviada) {
    return (
      <section className="contenedor pagina formulario-ancho">
        <span className="etiqueta">Solicitud enviada</span>
        <h2>Gracias por contarnos tu situación</h2>
        <div className="aviso aviso--exito" role="status">
          Recibimos tu solicitud. Un administrador la revisará y te responderemos al correo {form.correo}.
        </div>
        <div style={{ marginTop: '1.5rem' }}>
          <Boton variante="secundario" to="/">Volver al inicio</Boton>
        </div>
      </section>
    );
  }

  return (
    <section className="contenedor pagina formulario-ancho">
      <span className="etiqueta">Postular aquí</span>
      <h2>Cuéntanos tu situación, aquí estamos</h2>
      <p style={{ color: 'var(--texto-suave)' }}>Tu información se usa solo para evaluar la ayuda. Sin mapas: solo el nombre de tu calle.</p>
      <form className="formulario tarjeta" onSubmit={enviar} noValidate>
        {aviso && <div className="aviso aviso--error" role="alert">{aviso}</div>}
        <div className="form-grid">
          <Campo label="Nombre" nombre="nombre" value={form.nombre} onChange={cambiar} error={errores.nombre} />
          <Campo label="Correo" nombre="correo" type="email" value={form.correo} onChange={cambiar} error={errores.correo} />
          <Campo label="Dirección (nombre de la calle)" nombre="direccion" value={form.direccion} onChange={cambiar} error={errores.direccion} className="span-2" />
          <Campo label="¿Cuántas personas viven contigo?" nombre="miembros_familia" type="number" min="1" step="1" value={form.miembros_familia} onChange={cambiar} error={errores.miembros_familia} />
          <Campo label="Ingreso mensual del hogar" nombre="ingreso_mensual" type="number" min="0" step="any" value={form.ingreso_mensual} onChange={cambiar} error={errores.ingreso_mensual} />
        </div>
        <Campo label="Condiciones en las que vives" nombre="condiciones" as="textarea" value={form.condiciones} onChange={cambiar} error={errores.condiciones} ayuda="Máximo 500 caracteres" />
        <Campo label="Alimentos que necesitas" nombre="alimentos_necesarios" as="textarea" value={form.alimentos_necesarios} onChange={cambiar} error={errores.alimentos_necesarios} ayuda="Máximo 500 caracteres" />
        <Boton type="submit" cargando={enviando}>Enviar formulario</Boton>
      </form>
    </section>
  );
};

export default PostulacionForm;