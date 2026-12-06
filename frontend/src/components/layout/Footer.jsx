const REDES = [
  {
    nombre: 'Instagram',
    url: 'https://www.instagram.com/',
    icono: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    nombre: 'Facebook',
    url: 'https://www.facebook.com/',
    icono: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6.5v3H9v9h3v-9h2.5l.5-3H12V6.5c0-.3.2-.5.5-.5H15z" />
      </svg>
    ),
  },
  {
    nombre: 'YouTube',
    url: 'https://www.youtube.com/',
    icono: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" />
      </svg>
    ),
  },
];

const Footer = () => (
  <footer className="footer">
    <div className="contenedor footer__fila">
      <div className="footer__redes">
        {REDES.map((r) => (
          <a key={r.nombre} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nombre}>
            {r.icono}
          </a>
        ))}
      </div>
      <p style={{ margin: 0 }}>Compartir un plato también es compartir esperanza.</p>
      <p style={{ margin: 0 }}><strong>Banco Alimentario</strong> · © 2026</p>
    </div>
  </footer>
);

export default Footer;