import { useEffect, useState } from 'react';
import { publicoApi } from '../../api/publicoApi.js';
import { useCarga } from '../../hooks/useCarga.js';
import { numero } from '../../utils/formato.js';

const useConteo = (objetivo, duracion = 1400) => {
  const [valor, setValor] = useState(0);
  useEffect(() => {
    const meta = Number(objetivo) || 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValor(meta);
      return undefined;
    }
    let raf = 0;
    const inicio = performance.now();
    const paso = (t) => {
      const p = Math.min((t - inicio) / duracion, 1);
      setValor(Math.round(meta * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [objetivo, duracion]);
  return valor;
};

const Cifra = ({ valor, etiqueta, grande }) => {
  const v = useConteo(valor);
  return (
    <div className={`contador__item${grande ? ' grande' : ''}`}>
      <span className="contador__num">{numero(v)}</span>
      <span className="contador__etq">{etiqueta}</span>
    </div>
  );
};

const Contador = () => {
  const { datos, error, cargando, recargar } = useCarga(() => publicoApi.estadisticas(), []);

  if (cargando) return <div className="skeleton" style={{ height: 56, width: '70%', marginTop: '2.5rem' }} />;
  if (error || !datos) {
    return (
      <p className="contador" style={{ fontSize: '.88rem' }}>
        No pudimos cargar las cifras.&nbsp;
        <button type="button" className="enlace" onClick={recargar}>Reintentar</button>
      </p>
    );
  }
  return (
    <div className="contador">
      <Cifra grande valor={datos.personas_en_calle} etiqueta="personas en situación de calle en nuestra ciudad" />
      <Cifra valor={datos.familias_ayudadas} etiqueta="familias ayudadas" />
      <Cifra valor={datos.donaciones_recibidas} etiqueta="donaciones recibidas" />
    </div>
  );
};

export default Contador;