import { useEffect, useRef, useState } from 'react';

const HeroArte = () => {
  const raiz = useRef(null);
  const [latidos, setLatidos] = useState([]);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return undefined;
    const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fino || reducido) return undefined;

    let raf = 0;
    const mover = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty('--py', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener('pointermove', mover);
    return () => {
      window.removeEventListener('pointermove', mover);
      cancelAnimationFrame(raf);
    };
  }, []);

  const alClic = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = `${Date.now()}-${Math.random()}`;
    const x = ((e.clientX - r.left) / r.width) * 520;
    const y = ((e.clientY - r.top) / r.height) * 480;
    setLatidos((l) => [...l.slice(-5), { id, x, y }]);
    setTimeout(() => setLatidos((l) => l.filter((h) => h.id !== id)), 1700);
  };

  return (
    <div className="hero__arte" ref={raiz}>
      <svg viewBox="0 0 520 480" aria-hidden="true" focusable="false" onClick={alClic}>
        <defs>
          <radialGradient id="haloArena">
            <stop offset="0" stopColor="#ffd2a5" stopOpacity=".95" />
            <stop offset="1" stopColor="#ffd2a5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="haloTurquesa">
            <stop offset="0" stopColor="#7cc5c5" stopOpacity=".55" />
            <stop offset="1" stopColor="#7cc5c5" stopOpacity="0" />
          </radialGradient>
          <symbol id="corazon" viewBox="0 0 24 24">
            <path d="M12 21s-7-4.6-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12C19 16.4 12 21 12 21z" />
          </symbol>
        </defs>

        <g className="p2"><circle cx="270" cy="250" r="230" fill="url(#haloArena)" /></g>
        <g className="p1"><circle cx="410" cy="140" r="130" fill="url(#haloTurquesa)" /></g>
        <g className="p2"><circle cx="90" cy="380" r="90" fill="url(#haloTurquesa)" /></g>

        <g className="p1">
          <g className="flota lento">
            <path d="M175 268C175 150 345 150 345 268" fill="none" stroke="#447c7c" strokeWidth="9" strokeLinecap="round" />
            <g className="item-arte">
              <circle cx="212" cy="246" r="34" fill="#f08f5b" />
              <path d="M212 214c0-10 4-16 10-20" stroke="#447c7c" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M222 200c10-8 20-4 22 2-8 6-18 6-22-2z" fill="#7cc5c5" />
            </g>
            <g className="item-arte">
              <ellipse cx="282" cy="236" rx="52" ry="28" fill="#ffb38a" />
              <path d="M256 222l12 28M282 214l12 36M308 222l10 26" stroke="#ffd2a5" strokeWidth="5" strokeLinecap="round" />
            </g>
            <g className="item-arte">
              <path d="M330 262c-18-30-10-62 16-78 12 30 8 60-16 78z" fill="#7cc5c5" />
              <path d="M330 262c4-26 14-50 16-78" stroke="#447c7c" strokeWidth="3" fill="none" />
            </g>
            <path d="M132 268h256l-30 134q-4 18-22 18H184q-18 0-22-18z" fill="#ffd2a5" />
            <path d="M150 300h220M158 336h204M168 372h184" stroke="#ffb38a" strokeWidth="5" strokeLinecap="round" />
            <path d="M205 270l-8 150M260 270v150M315 270l8 150" stroke="#ffb38a" strokeWidth="4" opacity=".7" />
            <rect x="118" y="254" width="284" height="28" rx="14" fill="#ffb38a" />
          </g>
        </g>

        <g className="p3"><g className="flota"><use href="#corazon" x="385" y="95" width="38" height="38" fill="#f08f5b" /></g></g>
        <g className="p2"><g className="flota lento retraso1"><use href="#corazon" x="95" y="130" width="28" height="28" fill="#7cc5c5" /></g></g>
        <g className="p3"><g className="flota retraso2"><use href="#corazon" x="425" y="260" width="22" height="22" fill="#ffb38a" /></g></g>
        <g className="p2"><g className="flota retraso1"><circle cx="70" cy="270" r="6" fill="#ffb38a" /><circle cx="455" cy="360" r="8" fill="#7cc5c5" /><circle cx="150" cy="70" r="5" fill="#f08f5b" /></g></g>

        {latidos.map((h) => (
          <g key={h.id} transform={`translate(${h.x} ${h.y})`}>
            <g className="latido"><use href="#corazon" x="-12" y="-12" width="24" height="24" fill="#f08f5b" /></g>
          </g>
        ))}
      </svg>
    </div>
  );
};

export default HeroArte;