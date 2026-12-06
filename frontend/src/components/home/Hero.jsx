import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Boton from '../ui/Boton.jsx';
import Reveal from '../ui/Reveal.jsx';
import HeroArte from './HeroArte.jsx';
import Contador from './Contador.jsx';

const Hero = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const apoyar = () =>
    usuario ? navigate('/donar') : navigate('/login', { state: { from: { pathname: '/donar' } } });

  return (
    <section className="contenedor hero">
      <div className="hero__texto">
        <Reveal><span className="etiqueta">Banco Alimentario</span></Reveal>
        <Reveal retraso={80}><h1>Tu mesa puede ser la de otra familia</h1></Reveal>
        <Reveal retraso={160}>
          <p className="hero__sub">Cada alimento que donas llega a un hogar que lo necesita. Nosotros cuidamos que nada se pierda y todo llegue a tiempo.</p>
        </Reveal>
        <Reveal retraso={240}><Boton onClick={apoyar}>¿Quieres apoyar?</Boton></Reveal>
        <Reveal retraso={320}><Contador /></Reveal>
      </div>
      <HeroArte />
    </section>
  );
};

export default Hero;