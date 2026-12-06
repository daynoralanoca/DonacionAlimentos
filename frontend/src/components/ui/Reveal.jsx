import { useEffect, useRef, useState } from 'react';

const Reveal = ({ as: Tag = 'div', retraso = 0, className = '', children, ...props }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) {
        setVisible(true);
        observador.disconnect();
      }
    }, { threshold: 0.12 });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal${visible ? ' visible' : ''} ${className}`.trim()}
      style={{ '--retraso': `${retraso}ms` }}
      {...props}
    >
      {children}
    </Tag>
  );
};

export default Reveal;