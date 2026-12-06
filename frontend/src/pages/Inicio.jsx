import { useAuth } from '../context/AuthContext.jsx';
import Hero from '../components/home/Hero.jsx';
import SeccionApoyo from '../components/home/SeccionApoyo.jsx';
import InicioVoluntario from './InicioVoluntario.jsx';
import InicioAdmin from './InicioAdmin.jsx';
import '../styles/vistas.css';

const Inicio = () => {
  const { usuario } = useAuth();
  if (usuario?.rol === 'voluntario') return <InicioVoluntario />;
  if (usuario?.rol === 'administrador') return <InicioAdmin />;
  return (
    <>
      <Hero />
      <div className="contenedor"><SeccionApoyo /></div>
    </>
  );
};

export default Inicio;