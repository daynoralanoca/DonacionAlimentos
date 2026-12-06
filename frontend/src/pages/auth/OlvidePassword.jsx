import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../api/authApi.js';
import { erroresDeCampos, mensajeDeError } from '../../api/client.js';
import { Logo } from '../../components/layout/Header.jsx';
import Campo from '../../components/ui/Campo.jsx';
import Boton from '../../components/ui/Boton.jsx';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const OlvidePassword = () => {
  const [correo, setCorreo] = useState('');
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (ev) => {
    ev.preventDefault();
    setAviso('');
    if (!CORREO.test(correo.trim())) {
      setErrores({ correo: 'Ingresa un correo válido' });
      return;
    }
    setErrores({});
    setEnviando(true);
    try {
      const mensaje = await authApi.forgotPassword(correo.trim());
      setConfirmacion(mensaje || 'Si el correo está registrado, te enviamos una contraseña temporal.');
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
        <h2 style={{ textAlign: 'center', fontSize: '1.5rem' }}>¿Olvidaste tu contraseña?</h2>
        <p style={{ textAlign: 'center', color: 'var(--texto-suave)' }}>
          Escribe el correo de tu cuenta y te enviaremos una contraseña temporal.
        </p>
        {confirmacion ? (
          <div className="aviso aviso--exito" role="status">{confirmacion} Revisa también tu carpeta de spam.</div>
        ) : (
          <form className="formulario" onSubmit={enviar} noValidate>
            {aviso && <div className="aviso aviso--error" role="alert">{aviso}</div>}
            <Campo label="Correo" nombre="correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} error={errores.correo} autoComplete="email" />
            <Boton type="submit" cargando={enviando}>Enviar contraseña temporal</Boton>
          </form>
        )}
        <div className="auth__pie">
          <Link to="/login" className="enlace">Volver a iniciar sesión</Link>
        </div>
      </div>
    </section>
  );
};

export default OlvidePassword;