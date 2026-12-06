import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { erroresDeCampos, mensajeDeError } from '../../api/client.js';
import { Logo } from '../../components/layout/Header.jsx';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';

const Login = () => {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ usuario: '', password: '' });
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const origen = location.state?.from;
  const destino = origen?.pathname ? `${origen.pathname}${origen.hash || ''}` : '/';

  if (usuario && !enviando) return <Navigate to="/" replace />;

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validar = () => {
    const e = {};
    if (!form.usuario.trim()) e.usuario = 'Ingresa tu usuario o correo';
    if (!form.password) e.password = 'Ingresa tu contraseña';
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
      await login({ usuario: form.usuario.trim(), password: form.password });
      navigate(destino, { replace: true });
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
        <h2 style={{ textAlign: 'center', fontSize: '1.5rem' }}>Iniciar sesión</h2>
        <form className="formulario" onSubmit={enviar} noValidate>
          {aviso && <div className="aviso aviso--error" role="alert">{aviso}</div>}
          <Campo label="Usuario" nombre="usuario" value={form.usuario} onChange={cambiar} error={errores.usuario} autoComplete="username" placeholder="correo o usuario" />
          <Campo label="Contraseña" nombre="password" tipo="password" type="password" value={form.password} onChange={cambiar} error={errores.password} autoComplete="current-password" />
          <Boton type="submit" cargando={enviando}>Entrar</Boton>
        </form>
        <div className="auth__pie">
          <Link to="/olvide-password" className="enlace">¿Olvidaste tu contraseña?</Link>
          <span>¿No tienes cuenta? <Link to="/registro" className="enlace" style={{ color: 'var(--texto-fuerte)', fontWeight: 600 }}>Regístrate</Link></span>
        </div>
      </div>
    </section>
  );
};

export default Login;