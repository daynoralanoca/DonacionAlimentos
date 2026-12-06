import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { mensajeDeError } from '../../api/client.js';
import PerfilMini from './PerfilMini.jsx';

export const Logo = ({ onClick }) => (
  <Link to="/" className="logo" onClick={onClick} aria-label="Banco Alimentario, ir al inicio">
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 21s-7-4.6-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12C19 16.4 12 21 12 21z" />
    </svg>
    <span>Banco Alimentario</span>
  </Link>
);

const ItemNav = ({ to, activo, onClick, children }) => {
  const clase = `nav__item${activo ? ' activo' : ''}`;
  return to ? (
    <Link to={to} className={clase} onClick={onClick}>{children}</Link>
  ) : (
    <button type="button" className={clase} onClick={onClick}>{children}</button>
  );
};

const Header = () => {
  const { usuario, cambiarRol } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const [menu, setMenu] = useState(false);
  const rol = usuario?.rol;

  useEffect(() => setMenu(false), [pathname, hash]);

  const irAlInicio = (e) => {
    e.preventDefault();
    setMenu(false);
    if (pathname === '/' && !hash) window.scrollTo({ top: 0, behavior: 'smooth' });
    else navigate('/');
  };

  const irAApoyo = () => {
    setMenu(false);
    const el = document.getElementById('apoyo');
    if (pathname === '/' && el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else navigate('/#apoyo');
  };

  const hacerseVoluntario = async () => {
    if (!usuario) {
      navigate('/login');
      return;
    }
    try {
      await cambiarRol('voluntario');
      toast.exito('¡Ahora eres voluntario! Ya puedes registrar donaciones y entregas.');
      navigate('/');
    } catch (error) {
      toast.error(mensajeDeError(error));
    }
  };

  const volverADonador = async () => {
    try {
      await cambiarRol('donador');
      toast.info('Volviste a la vista de donador.');
      navigate('/');
    } catch (error) {
      toast.error(mensajeDeError(error));
    }
  };

  const activoEn = (ruta) => pathname.startsWith(ruta);
  const apoyo = (
    <ItemNav onClick={irAApoyo} activo={pathname === '/' && hash === '#apoyo'}>Ayuda solidaria</ItemNav>
  );

  return (
    <header className="header">
      <div className="contenedor header__fila">
        <Logo onClick={irAlInicio} />
        <button
          type="button"
          className="header__toggle"
          aria-label="Abrir menú"
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          {menu ? '✕' : '☰'}
        </button>
        <nav className={`nav${menu ? ' abierto' : ''}`} aria-label="Principal">
          {!usuario && (
            <>
              <ItemNav to="/login" activo={activoEn('/login')}>Iniciar sesión</ItemNav>
              {apoyo}
              <ItemNav onClick={hacerseVoluntario}>Ser voluntario</ItemNav>
            </>
          )}
          {rol === 'donador' && (
            <>
              {apoyo}
              <ItemNav onClick={hacerseVoluntario}>Ser voluntario</ItemNav>
            </>
          )}
          {rol === 'voluntario' && (
            <>
              <ItemNav to="/voluntario/entregas" activo={activoEn('/voluntario/entregas')}>Entregas</ItemNav>
              <ItemNav to="/voluntario/donaciones" activo={activoEn('/voluntario/donaciones')}>Registro de donaciones</ItemNav>
              <ItemNav onClick={volverADonador}>Donador</ItemNav>
            </>
          )}
          {rol === 'administrador' && (
            <>
              {apoyo}
              <ItemNav to="/admin/peticiones" activo={activoEn('/admin/peticiones')}>Peticiones</ItemNav>
              <ItemNav to="/admin/reportes" activo={activoEn('/admin/reportes')}>Reportes</ItemNav>
              <ItemNav to="/admin/inventario" activo={activoEn('/admin/inventario')}>Gestión del inventario</ItemNav>
            </>
          )}
          {usuario && <PerfilMini />}
        </nav>
      </div>
    </header>
  );
};

export default Header;