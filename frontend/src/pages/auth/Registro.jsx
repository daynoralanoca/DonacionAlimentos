import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { erroresDeCampos, mensajeDeError } from '../../api/client.js';
import { Logo } from '../../components/layout/Header.jsx';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Registro = () => {
  const { usuario, registrar } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', apellido: '', correo: '', password: '' });
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario && !enviando) return <Navigate to="/" replace />;

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!form.apellido.trim()) e.apellido = 'El apellido es obligatorio';
    if (!CORREO.test(form.correo.trim())) e.correo = 'Ingresa un correo válido';
    if (form.password.length < 8) e.password = 'Mínimo 8 caracteres';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) e.password = 'Debe incluir al menos una letra y un número';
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
      await registrar({
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: form.correo.trim(),
        password: form.password,
      });
      toast.exito('¡Cuenta creada! Bienvenido a Banco Alimentario.');
      navigate('/', { replace: true });
    } catch (error) {
      setErrores(erroresDeCampos(error));
      setAviso(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="contenedor pagina">
      <div className="auth tarjeta">
        <div className="auth__logo"><Logo /></div>
        <h2 style={{ textAlign: 'center', fontSize: '1.5rem' }}>Crear cuenta</h2>
        <form className="formulario" onSubmit={enviar} noValidate>
          {aviso && <div className="aviso aviso--error" role="alert">{aviso}</div>}
          <div className="form-grid">
            <Campo label="Nombre" nombre="nombre" value={form.nombre} onChange={cambiar} error={errores.nombre} autoComplete="given-name" />
            <Campo label="Apellido" nombre="apellido" value={form.apellido} onChange={cambiar} error={errores.apellido} autoComplete="family-name" />
          </div>
          <Campo label="Correo" nombre="correo" type="email" value={form.correo} onChange={cambiar} error={errores.correo} autoComplete="email" />
          <Campo label="Contraseña" nombre="password" type="password" value={form.password} onChange={cambiar} error={errores.password} ayuda="Mínimo 8 caracteres, con letras y números" autoComplete="new-password" />
          <Boton type="submit" cargando={enviando}>Registrar</Boton>
        </form>
        <div className="auth__pie">
          <span>¿Ya tienes cuenta? <Link to="/login" className="enlace" style={{ color: 'var(--texto-fuerte)', fontWeight: 600 }}>Inicia sesión</Link></span>
        </div>
      </div>
    </section>
  );
};

export default Registro;