import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi.js';
import { TOKEN_KEY, USER_KEY } from '../api/client.js';

const AuthContext = createContext(null);

const leerUsuario = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [usuario, setUsuario] = useState(leerUsuario);
  const [cargando, setCargando] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const guardarSesion = useCallback(({ token: nuevoToken, usuario: nuevoUsuario }) => {
    localStorage.setItem(TOKEN_KEY, nuevoToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  }, []);

  const limpiarSesion = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUsuario(null);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setCargando(false);
      return undefined;
    }
    let activo = true;
    authApi
      .me()
      .then((u) => {
        if (!activo) return;
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        setUsuario(u);
      })
      .catch((e) => {
        if (activo && e.response?.status === 401) limpiarSesion();
      })
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [limpiarSesion]);

  const login = useCallback(async (credenciales) => {
    const sesion = await authApi.login(credenciales);
    guardarSesion(sesion);
    return sesion.usuario;
  }, [guardarSesion]);

  const registrar = useCallback(async (datosRegistro) => {
    const sesion = await authApi.register(datosRegistro);
    guardarSesion(sesion);
    return sesion.usuario;
  }, [guardarSesion]);

  const cambiarRol = useCallback(async (rol) => {
    const sesion = await authApi.cambiarRol(rol);
    guardarSesion(sesion);
    return sesion.usuario;
  }, [guardarSesion]);

  const actualizarUsuario = useCallback((parcial) => {
    setUsuario((previo) => {
      const nuevo = { ...previo, ...parcial };
      localStorage.setItem(USER_KEY, JSON.stringify(nuevo));
      return nuevo;
    });
  }, []);

  const valor = useMemo(
    () => ({ usuario, token, cargando, login, registrar, logout: limpiarSesion, cambiarRol, actualizarUsuario }),
    [usuario, token, cargando, login, registrar, limpiarSesion, cambiarRol, actualizarUsuario],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
};