import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '../components/layout/Layout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import Login from '../pages/auth/Login.jsx';
import Registro from '../pages/auth/Registro.jsx';
import OlvidePassword from '../pages/auth/OlvidePassword.jsx';
import DonacionForm from '../pages/formularios/DonacionForm.jsx';
import PostulacionForm from '../pages/formularios/PostulacionForm.jsx';

const Inicio = lazy(() => import('../pages/Inicio.jsx'));
const Entregas = lazy(() => import('../pages/voluntario/Entregas.jsx'));
const RegistroDonaciones = lazy(() => import('../pages/voluntario/RegistroDonaciones.jsx'));
const Peticiones = lazy(() => import('../pages/admin/Peticiones.jsx'));
const Reportes = lazy(() => import('../pages/admin/Reportes.jsx'));
const GestionInventario = lazy(() => import('../pages/admin/GestionInventario.jsx'));
const HistorialEntregas = lazy(() => import('../pages/admin/HistorialEntregas.jsx'));

const proteger = (elemento, roles) => <ProtectedRoute roles={roles}>{elemento}</ProtectedRoute>;

const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<Inicio />} />
      <Route path="login" element={<Login />} />
      <Route path="registro" element={<Registro />} />
      <Route path="olvide-password" element={<OlvidePassword />} />

      <Route path="donar" element={proteger(<DonacionForm />)} />
      <Route path="postular" element={proteger(<PostulacionForm />)} />

      <Route path="voluntario/entregas" element={proteger(<Entregas />, ['voluntario'])} />
      <Route path="voluntario/donaciones" element={proteger(<RegistroDonaciones />, ['voluntario'])} />

      <Route path="admin/peticiones" element={proteger(<Peticiones />, ['administrador'])} />
      <Route path="admin/reportes" element={proteger(<Reportes />, ['administrador'])} />
      <Route path="admin/inventario" element={proteger(<GestionInventario />, ['administrador'])} />
      <Route path="admin/historial" element={proteger(<HistorialEntregas />, ['administrador'])} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);

export default AppRoutes;