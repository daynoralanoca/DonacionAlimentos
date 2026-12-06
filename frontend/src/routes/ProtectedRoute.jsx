import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ProtectedRoute = ({ roles, children }) => {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <div className="pantalla-carga">Cargando…</div>;
  if (!usuario) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace />;
  return children;
};

export default ProtectedRoute;