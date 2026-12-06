import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import client, { datos, mensajeDeError, urlArchivo } from '../../api/client.js';

const iniciales = (u) => `${u?.nombre?.[0] || ''}${u?.apellido?.[0] || ''}`.toUpperCase() || '?';

const Avatar = ({ usuario }) =>
  usuario.foto_url ? (
    <img className="avatar" src={urlArchivo(usuario.foto_url)} alt="" />
  ) : (
    <span className="avatar" aria-hidden="true">{iniciales(usuario)}</span>
  );

const ROLES = { donador: 'Donador', voluntario: 'Voluntario', administrador: 'Administrador' };

const PerfilMini = () => {
  const { usuario, logout, actualizarUsuario } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const [stats, setStats] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const raiz = useRef(null);
  const archivo = useRef(null);
  const esAdmin = usuario.rol === 'administrador';

  useEffect(() => {
    if (!abierto || esAdmin) return undefined;
    let activo = true;
    client
      .get('/usuarios/me/estadisticas')
      .then((r) => activo && setStats(datos(r)))
      .catch(() => activo && setStats({}));
    return () => {
      activo = false;
    };
  }, [abierto, esAdmin]);

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => raiz.current && !raiz.current.contains(e.target) && setAbierto(false);
    const esc = (e) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fuera);
      document.removeEventListener('keydown', esc);
    };
  }, [abierto]);

  const cambiarFoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Selecciona un archivo de imagen.');
    if (file.size > 2 * 1024 * 1024) return toast.error('La imagen no debe superar 2 MB.');
    const form = new FormData();
    form.append('foto', file);
    setSubiendo(true);
    try {
      const respuesta = datos(await client.patch('/usuarios/me/foto', form));
      const foto = respuesta?.foto_url ?? respuesta?.usuario?.foto_url;
      if (foto) actualizarUsuario({ foto_url: foto });
      toast.exito('Foto actualizada.');
    } catch (error) {
      toast.error(mensajeDeError(error));
    } finally {
      setSubiendo(false);
    }
  };

  const cerrarSesion = () => {
    logout();
    setAbierto(false);
    toast.info('Sesión cerrada.');
    navigate('/');
  };

  return (
    <div className="perfil" ref={raiz}>
      <button type="button" className="perfil__boton" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)}>
        <Avatar usuario={usuario} />
        <span>{usuario.nombre}</span>
      </button>
      {abierto && (
        <div className="perfil__panel" role="dialog" aria-label="Perfil">
          <p className="perfil__nombre">{usuario.nombre} {usuario.apellido}</p>
          <p className="perfil__rol">{ROLES[usuario.rol] || usuario.rol}</p>
          {!esAdmin && (
            <div className="perfil__stats">
              <div className="perfil__stat">
                <strong>{stats ? stats.total_donaciones ?? 0 : '…'}</strong>
                <span>donaciones este año</span>
              </div>
              <div className="perfil__stat">
                <strong>{stats ? stats.total_unidades ?? 0 : '…'}</strong>
                <span>unidades donadas</span>
              </div>
            </div>
          )}
          <div className="perfil__acciones">
            <button type="button" disabled={subiendo} onClick={() => archivo.current?.click()}>
              {subiendo ? 'Subiendo…' : 'Cambiar foto'}
            </button>
            <button type="button" onClick={cerrarSesion}>Cerrar sesión</button>
          </div>
          <input ref={archivo} type="file" accept="image/*" hidden onChange={cambiarFoto} />
        </div>
      )}
    </div>
  );
};

export default PerfilMini;