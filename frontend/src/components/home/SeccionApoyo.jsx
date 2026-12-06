import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { publicoApi } from '../../api/publicoApi.js';
import { useCarga } from '../../hooks/useCarga.js';
import { aLista } from '../../utils/formato.js';
import Boton from '../ui/Boton.jsx';
import Reveal from '../ui/Reveal.jsx';

const DatoCurioso = () => {
  const { datos } = useCarga(() => publicoApi.datosCuriosos(), []);
  const lista = aLista(datos).map((d) => (typeof d === 'string' ? d : d.texto)).filter(Boolean);
  const [indice, setIndice] = useState(0);
  const [visible, setVisible] = useState(true);
  const espera = useRef(0);

  useEffect(() => {
    if (lista.length < 2) return undefined;
    const ciclo = setInterval(() => {
      setVisible(false);
      espera.current = setTimeout(() => {
        setIndice((i) => (i + 1) % lista.length);
        setVisible(true);
      }, 450);
    }, 7000);
    return () => {
      clearInterval(ciclo);
      clearTimeout(espera.current);
    };
  }, [lista.length]);

  if (!lista.length) return null;
  return (
    <div className={`dato${visible ? '' : ' oculto'}`} aria-live="polite">
      <span className="dato__q">¿Sabías que…?</span>
      <p className="dato__t">{lista[indice % lista.length]}</p>
    </div>
  );
};

const SeccionApoyo = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const postular = () =>
    usuario ? navigate('/postular') : navigate('/login', { state: { from: { pathname: '/postular' } } });

  return (
    <section id="apoyo" className="apoyo">
      <Reveal className="apoyo__texto">
        <span className="etiqueta">Ayuda solidaria</span>
        <h2>¿Tu familia necesita una mano?</h2>
        <p>Cada día, familias de nuestra ciudad reciben alimentos gracias a personas como tú. Cuéntanos tu situación, te escuchamos sin juicios.</p>
        <Boton variante="secundario" onClick={postular}>Postular aquí</Boton>
      </Reveal>
      <Reveal retraso={150}><DatoCurioso /></Reveal>
    </section>
  );
};

export default SeccionApoyo;