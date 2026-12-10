import { useState, useMemo, useEffect, useRef } from "react";
import { Github, Instagram, Facebook, Linkedin, ArrowUp } from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
import { localizedPath, LOCALES, LOCALE_META } from '../i18n/routes';
import { trackLead } from '../data/track.js';
import { BUSINESS } from '../data/seo';

/**
 * TikTok, como SVG propio: Lucide retiró los iconos de marca y no lo trae.
 *
 * Va relleno y no de trazo como sus vecinos porque el logotipo de TikTok es una
 * forma sólida — dibujarlo en contorno lo vuelve irreconocible a 24 px. Recibe
 * `size` para responder a la misma llamada que los iconos de Lucide, y hereda
 * el color del botón con `currentColor`.
 */
const FRASES = {
  es: { lema: 'Que la tecnología deje de ser de unos pocos. Hasta el último rincón.', boton: 'Platícanos tu caso por WhatsApp' },
  en: { lema: 'Technology should not belong to a few. To the last corner.', boton: 'Tell us your case on WhatsApp' },
  pt: { lema: 'Que a tecnologia deixe de ser de poucos. Até o último canto.', boton: 'Conte seu caso no WhatsApp' },
};

function TiktokIcon({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 1 1 .77-5.06v-3.13a5.7 5.7 0 0 0-.77-.05A5.66 5.66 0 1 0 15.54 15.4V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.28 4.28 0 0 1-3.24-1.48Z" />
    </svg>
  );
}

// --- DISPERSIÓN DE TEXTO (mismo patrón que el logo del Navbar) ---
function DisperseFooterText({ text, isHovered }) {
  const scatterMap = useMemo(() => {
    return text.split("").map(() => ({
      x: (Math.random() - 0.5) * 25,
      y: (Math.random() - 0.5) * 25,
      r: (Math.random() - 0.5) * 45,
    }));
  }, [text]);

  return (
    <span style={{ display: "inline-block" }}>
      {text.split("").map((letter, index) => (
        <span
          key={index}
          style={{
            display: "inline-block",
            transition: "all 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
            transform: isHovered
              ? `translate(${scatterMap[index].x}px, ${scatterMap[index].y}px) rotate(${scatterMap[index].r}deg)`
              : "translate(0,0) rotate(0deg)",
            opacity: isHovered ? 0.5 : 1,
            color: isHovered ? "var(--accent-text)" : "inherit"
          }}
        >
          {letter === " " ? " " : letter}
        </span>
      ))}
    </span>
  );
}

export default function GeckFooter({ lang, pageKey }) {
  const { t } = useLanguage(lang);
  const [hoveredIcon, setHoveredIcon] = useState(null);
  const [atBottom, setAtBottom] = useState(false);
  const footerRef = useRef(null);
  const currentYear = new Date().getFullYear();

  // Mostrar el footer cuando entra en vista. Usamos IntersectionObserver en
  // lugar de calcular scrollHeight: en móvil las barras dinámicas del navegador
  // cambian innerHeight y el cálculo manual a veces no se cumplía → el footer
  // nunca aparecía.
  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const reveal = () => setAtBottom(true);

    // El footer está SIEMPRE al fondo de la página: cualquier asomo significa
    // que el usuario ya llegó. Por eso revelamos en cuanto intersecta (sin
    // umbral): el footer puede ser más alto que el viewport y exigir 0.85 (o
    // incluso 0.25) hacía que en la home —altísima— nunca se cumpliera.
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) reveal(); },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);

    // Respaldo 1: al tocar el fondo real del documento.
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120) reveal();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Respaldo 2: si al montar el footer ya está (parcialmente) en pantalla
    // —con client:visible se hidrata justo al entrar al viewport, así que esto
    // dispara el reveal de inmediato—, revélalo.
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight) reveal();

    // Aparición como los paneles de la home: el panel crece a lo ancho y el
    // contenido sube escalonado cuando ya casi está completo.
    const card = el.querySelector('.footer-card');
    let raf = 0;
    const grow = () => {
      raf = 0;
      if (!card) return;
      const vh = window.innerHeight, rr = card.getBoundingClientRect();
      const p = rr.top > vh ? 0.04 : Math.max(0.04, Math.min(1, (vh - rr.top) / (vh * 0.8)));
      card.style.setProperty('--p', p.toFixed(3));
      if (p >= 0.97) card.classList.add('rv'); else if (p < 0.85) card.classList.remove('rv');
    };
    const onGrow = () => { if (!raf) raf = requestAnimationFrame(grow); };
    if (card) card.classList.add('js');
    grow();
    window.addEventListener('scroll', onGrow, { passive: true });
    window.addEventListener('resize', onGrow);

    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('scroll', onGrow); window.removeEventListener('resize', onGrow); };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* Las direcciones salen de `data/seo.ts` y ya no se escriben aquí. Estaban
     duplicadas, y duplicadas se desincronizan: el Instagram de este pie llevaba
     pegado un `?igsh=…` de rastreo que el de `seo.ts` no tiene, así que el
     sitio enseñaba una dirección y el JSON-LD declaraba otra. Para un buscador
     que cruza esos perfiles para confirmar la identidad de la empresa, dos
     versiones de la misma cuenta es una señal más débil que una sola. */
  const socialLinks = [
    { Icon: Github,      name: 'github',    label: 'GitHub',    url: BUSINESS.github },
    { Icon: Instagram,   name: 'instagram', label: 'Instagram', url: BUSINESS.instagram },
    { Icon: TiktokIcon,  name: 'tiktok',    label: 'TikTok',    url: BUSINESS.tiktok },
    { Icon: Facebook,    name: 'facebook',  label: 'Facebook',  url: BUSINESS.facebook },
    { Icon: Linkedin,    name: 'linkedin',  label: 'LinkedIn',  url: BUSINESS.linkedin },
    // TikTok retirado: apuntaba a '#'. Un perfil enlazado a ningún lado resta
    // confianza y no suma al sameAs del schema. Restaurar cuando exista la URL.
  ];

  return (
    <footer className="geck-footer" ref={footerRef}>
      <div className={`footer-card ${atBottom ? 'show' : ''}`}>
      <div className="footer-inner">
        <div className="footer-cta">
          <p className="footer-lema">{FRASES[lang]?.lema || FRASES.es.lema}</p>
          <a
            className="footer-wa"
            href="https://wa.me/526271745436"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackLead('whatsapp', 'footer-cta')}
          >
            {FRASES[lang]?.boton || FRASES.es.boton}
          </a>
        </div>

        {/* ══════════════════════════════════════════════════════════
            NAVEGACIÓN + NAP
            Los enlaces internos del footer reparten autoridad hacia las
            páginas comerciales, y el bloque de contacto repite el NAP
            (nombre, dirección, teléfono) exactamente igual que el JSON-LD:
            esa coincidencia literal es lo que consolida la entidad en la
            búsqueda local y en los motores con IA.
        ══════════════════════════════════════════════════════════ */}
        <div className="footer-nav">
          <div className="footer-col footer-col--brand">
            <p className="footer-brand">Geck Codex</p>
            <p className="footer-tagline">{t.footer.tagline}</p>
          </div>

          <nav className="footer-col" aria-label={t.footer.navTitle}>
            <p className="footer-col__title">{t.footer.navTitle}</p>
            <ul className="footer-list">
              <li><a href={localizedPath("home", lang)}>{t.nav.home}</a></li>
              {/* Sin sublista: /servicios/a-medida/ subió al hub y la sección
                  de módulos se retiró hasta que los productos estén listos.
                  Cuando vuelva, su enlace va AQUÍ y no solo en el Navbar: el
                  menú del Navbar se pinta cuando el usuario lo abre, así que
                  sus enlaces nunca llegan al HTML inicial, y este es el enlace
                  interno que cada página del idioma le da a una sección. */}
              <li><a href={localizedPath("services", lang)}>{t.nav.services}</a></li>
              <li><a href={localizedPath("portfolio", lang)}>{t.nav.portfolio}</a></li>
              {/* Ganova, el producto estrella: pagina propia y solo en español
                  (su mercado son ranchos del norte de Mexico). El nombre no se
                  traduce. Es el enlace interno que la saca de depender del
                  sitemap, igual que el del blog. */}
              <li><a href="/ganova/">Ganova</a></li>
              {/* Mi Caja, igual que Ganova: pagina propia en /mi-caja/, solo en español. */}
              <li><a href="/mi-caja/">Mi Caja</a></li>
              <li><a href={localizedPath("about", lang)}>{t.nav.about}</a></li>
              {/* El blog va SIN localizedPath porque solo existe en español y no
                  está en SLUGS —ver src/i18n/blog.js—. Y va aquí, no solo en el
                  menú del Navbar: ese menú se pinta cuando el usuario lo abre,
                  así que su enlace nunca llega al HTML inicial. Sin esta línea
                  el blog se queda sin un solo enlace interno y depende del
                  sitemap, que es la señal más débil que hay para descubrirlo. */}
              <li><a href="/blog/">{t.nav.blog}</a></li>
              <li><a href={localizedPath("contact", lang)}>{t.nav.contact}</a></li>
            </ul>
          </nav>


          <div className="footer-col">
            <p className="footer-col__title">{t.footer.contactTitle}</p>
            <ul className="footer-list">
              {/* Estos dos si cuentan.
                  Eran enlaces mudos: quien escribia desde el pie no aparecia en
                  ningun reporte, asi que el pie parecia no traer a nadie cuando
                  en realidad nadie lo estaba midiendo. `onClick` no interfiere
                  con la navegacion del enlace —trackLead no bloquea— y si la
                  analitica no esta cargada, el clic sigue funcionando igual. */}
              <li>
                <a
                  href="https://wa.me/526271745436"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackLead('whatsapp', 'footer')}
                >
                  +52 627 174 5436
                </a>
              </li>
              <li>
                <a
                  href="mailto:contacto@geckcodex.com"
                  onClick={() => trackLead('email', 'footer')}
                >
                  contacto@geckcodex.com
                </a>
              </li>
              <li>
                <address className="footer-address">
                  Hidalgo del Parral, Chihuahua, México
                </address>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <p className="footer-col__title">{t.footer.legalTitle}</p>
            <ul className="footer-list">
              {/* Por ruta localizada y no fijas: cuando estaban escritas a
                  mano, el pie de /en/ y /pt/ mandaba a las versiones en
                  español y el visitante caía en un documento que no leía. */}
              <li><a href={localizedPath('privacy', lang)}>{t.footer.privacy}</a></li>
              <li><a href={localizedPath('terms', lang)}>{t.footer.terms}</a></li>
            </ul>
          </div>

          {/* Los idiomas, como enlaces de verdad.
              El selector del nav es un <button> que navega con
              window.location, y ademas vive dentro del menu, que solo se
              monta al abrirlo: en el HTML que recibe un rastreador no habia
              NADA que llevara a /en/ ni a /pt/. Diez de las diecisiete URLs
              del sitemap eran huerfanas, anunciadas por hreflang pero sin un
              solo enlace detras, y Google manda eso al fondo de la cola.
              Aqui salen siempre, server-rendered, sin depender de React.
              Apuntan a la misma pagina en el otro idioma —no a la portada—
              para que coincidan con el hreflang del head. */}
          <nav className="footer-col" aria-label={t.language}>
            <p className="footer-col__title">{t.language}</p>
            <ul className="footer-list">
              {LOCALES.map((code) => (
                <li key={code}>
                  <a
                    href={pageKey ? localizedPath(pageKey, code) : localizedPath('home', code)}
                    hrefLang={LOCALE_META[code].htmlLang}
                    aria-current={code === lang ? 'true' : undefined}
                    className={code === lang ? 'is-current' : undefined}
                  >
                    {LOCALE_META[code].name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* REDES SOCIALES — control segmentado navy (mismo estilo que el selector de idioma del nav) */}
        <div className="footer-social-group">
          {socialLinks.map(({ Icon, name, label, url }) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              onMouseEnter={() => setHoveredIcon(name)}
              onMouseLeave={() => setHoveredIcon(null)}
              className={`footer-social-btn ${hoveredIcon === name ? 'active' : ''}`}
            >
              <Icon size={24} />
            </a>
          ))}
        </div>

        {/* BOTTOM BAR */}
        <div className="footer-bottom">
          <div
            onMouseEnter={() => setHoveredIcon('copy')}
            onMouseLeave={() => setHoveredIcon(null)}
            style={{ cursor: 'default', fontWeight: 500, letterSpacing: '1px' }}
          >
            <DisperseFooterText
              text={`© ${currentYear} Geck Codex`}
              isHovered={hoveredIcon === 'copy'}
            />
          </div>

          <button
            onClick={scrollToTop}
            onMouseEnter={() => setHoveredIcon('top')}
            onMouseLeave={() => setHoveredIcon(null)}
            className="footer-up-btn"
          >
            UP <ArrowUp size={18} style={{ animation: hoveredIcon === 'top' ? 'footerBounce 0.8s infinite' : 'none' }} />
          </button>
        </div>
      </div>
      </div>

      <style>{`
        :root { --navy-deep: #061327; }

        .geck-footer {
          position: relative;
          background: transparent;
          padding: 48px 2rem 40px;
          margin-top: auto;
        }

        /* Sin contenedor: los elementos flotan (como el nav).
           Oculto hasta llegar al fondo: aparece deslizándose desde arriba */
        .footer-card {
          max-width: 1280px;
          margin: 0 auto;
          background: transparent;
          opacity: 0;
          transform: translateY(-70px);
          transition: opacity 0.6s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1);
        }
        .footer-card.show {
          opacity: 1;
          transform: translateY(0);
        }

        .footer-inner {
          max-width: 1200px; margin: 0 auto;
          display: flex; flex-direction: column; align-items: center; gap: 40px;
        }

        /* ── Navegación + NAP ── */
        .footer-nav {
          width: 100%;
          display: grid;
          grid-template-columns: 1.6fr 1fr 1.3fr 1fr 0.8fr;
          gap: 2.5rem;
          padding-bottom: 2.5rem;
          border-bottom: 1px solid var(--border);
          text-align: left;
        }

        .footer-brand {
          font-family: var(--font-display, inherit);
          font-size: 1.15rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: var(--text);
          margin: 0 0 0.6rem;
        }

        .footer-tagline {
          font-size: 0.88rem;
          line-height: 1.6;
          color: var(--text-muted);
          margin: 0;
          max-width: 32ch;
        }

        /* El idioma en el que ya estas: sigue siendo enlace —quitarlo
           romperia el conjunto— pero sin invitar al clic. */
        .footer-list a.is-current {
          color: var(--accent-text);
          opacity: 0.75;
          cursor: default;
        }

        .footer-col__title {
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          font-weight: 700;
          color: var(--accent-text);
          margin: 0 0 1rem;
        }

        .footer-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .footer-list a,
        .footer-address {
          font-size: 0.88rem;
          line-height: 1.5;
          color: var(--text-muted);
          font-style: normal;
          transition: color 0.3s ease;
        }

        .footer-list a:hover { color: var(--accent-text); }

        /* Los dos caminos cuelgan de "Servicios": un filete corto a la
           izquierda y medio punto menos de tamano bastan para que se lean como
           hijos y no como dos entradas mas de la lista. */
        .footer-list__sub {
          padding-left: 0.7rem;
          border-left: 1px solid var(--border);
          margin-left: 0.15rem;
        }
        .footer-list__sub a { font-size: 0.8rem; }

        @media (max-width: 860px) {
          .footer-nav {
            grid-template-columns: repeat(2, 1fr);
            gap: 2rem 1.5rem;
          }
          .footer-col--brand { grid-column: 1 / -1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .footer-list a { transition: none; }
        }

        /* ── Grupo de redes (track navy) ── */
        .footer-social-group {
          display: flex; gap: 0.9rem;
          padding: 0.7rem;
          border-radius: 999px;
          background: var(--navy-deep);
        }
        .footer-social-btn {
          position: relative;
          display: flex; align-items: center; justify-content: center;
          width: 58px; height: 58px;
          border-radius: 50%;
          color: var(--gold);
          background: transparent;
          border: none; text-decoration: none;
          transition: background 0.45s cubic-bezier(0.22,1,0.36,1), color 0.45s ease, transform 0.45s cubic-bezier(0.22,1,0.36,1), box-shadow 0.45s ease;
        }
        .footer-social-btn:hover, .footer-social-btn.active {
          background: var(--navy-light);
          color: var(--gold);
          transform: translateY(-5px) scale(1.06);
        }

        .footer-tooltip {
          position: absolute; bottom: 125%;
          padding: 7px 14px;
          background: var(--navy-light);
          color: var(--white-soft);
          font-size: 0.78rem; font-weight: 600;
          border-radius: 10px;
          white-space: nowrap; pointer-events: none;
          opacity: 0; transform: translateY(10px);
          transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.22,1,0.36,1);
        }
        .footer-tooltip.show { opacity: 1; transform: translateY(0); }

        /* ── Bottom bar ── */
        .footer-bottom {
          width: 100%;
          display: flex; justify-content: space-between; align-items: center;
          color: var(--text-muted);
          font-size: 0.95rem;
        }

        .footer-up-btn {
          display: flex; align-items: center; gap: 0.7rem;
          padding: 0.85rem 1.6rem;
          border-radius: 999px;
          background: var(--navy-light);
          color: var(--gold);
          border: none; cursor: pointer;
          font-size: 0.9rem; font-weight: 700; letter-spacing: 0.05em;
          transition: transform 0.45s cubic-bezier(0.22,1,0.36,1);
        }
        .footer-up-btn:hover {
          transform: translateY(-3px);
        }

        @keyframes footerBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @media (max-width: 600px) {
          .footer-bottom { flex-direction: column; gap: 1.25rem; text-align: center; }
          .footer-social-btn { width: 50px; height: 50px; }
        }


        /* ── Panel marfil (misma familia que la home) ── */
        /* Aparición: panel que crece + contenido que sube (como la home) */
        .footer-card, .footer-card.show { opacity: 1; transform: none; transition: none; background: transparent; }
        .footer-card::after {
          content: ""; position: absolute; inset: 0; z-index: -2; background: #F5F1E8;
          border-radius: clamp(20px, 2.6vw, 36px);
          transform: scaleX(var(--p, 1)); transform-origin: 50% 50%; will-change: transform;
        }
        @media (scripting: enabled) { .footer-card { --p: .04; } .footer-card .footer-inner > * { opacity: 0; transform: translateY(18px); transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1); } }
        .footer-card.rv .footer-inner > * { opacity: 1; transform: none; }
        .footer-card .footer-inner > :nth-child(2) { transition-delay: .1s; }
        .footer-card .footer-inner > :nth-child(3) { transition-delay: .2s; }
        .footer-card .footer-inner > :nth-child(4) { transition-delay: .3s; }
        .footer-card::before { opacity: calc(0.08 * var(--p, 1)); }
        @media (prefers-reduced-motion: reduce) {
          .footer-card .footer-inner > * { opacity: 1; transform: none; transition: none; }
          .footer-card::after { transform: none; }
        }

        .footer-card {
          --text: #1F1F1E; --text-muted: #5C5546; --accent-text: #6F5A3A;
          --border: rgba(149,121,82,0.35); --gold: #957952;
          position: relative; overflow: hidden; isolation: isolate;
          color: #1F1F1E;
          border-radius: clamp(20px, 2.6vw, 36px);
          padding: clamp(28px, 5vw, 64px) clamp(20px, 4vw, 56px);
        }
        .footer-card::before {
          content: ""; position: absolute; right: -6%; bottom: -14%; width: min(46vw, 420px); aspect-ratio: 1;
          background: url('/assets/image/logo-gc.svg') center / contain no-repeat;
          opacity: 0.08; z-index: -1; pointer-events: none;
        }
        .geck-footer { padding: 48px clamp(8px, 1.6vw, 24px) 24px; }
        .footer-cta { order: 0; width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 22px; }
        .footer-lema {
          margin: 0; max-width: 18ch; font-family: var(--font-display, inherit); font-weight: 700;
          font-size: clamp(2rem, 5.2vw, 4rem); line-height: 1.05; letter-spacing: -0.02em; color: #1F1F1E;
        }
        .footer-wa {
          display: inline-flex; align-items: center; min-height: 52px; padding: 0 28px; border-radius: 999px;
          background: #C3AD85; color: #1F1F1E; font-weight: 600; font-size: 16px; text-decoration: none;
          transition: background 0.2s;
        }
        .footer-wa:hover { background: #D6C29B; }
        .footer-inner { align-items: stretch; }
        .footer-social-group { order: 1; align-self: flex-start; background: transparent; padding: 0; gap: 12px; flex-wrap: wrap; }
        .footer-nav { order: 2; }
        .footer-bottom { order: 3; }
        .footer-social-btn {
          width: 48px; height: 48px; color: #1F1F1E; border: 1.5px solid #957952; background: transparent;
        }
        .footer-social-btn:hover, .footer-social-btn.active { background: #C3AD85; color: #1F1F1E; transform: translateY(-3px); }
        .footer-up-btn { background: #1F1F1E; color: #C3AD85; }
        .footer-brand { display: none; }
        .footer-col--brand { display: none; }
        .footer-nav { grid-template-columns: 1.3fr 1fr 1fr 0.7fr; }
        @media (max-width: 860px) {
          .footer-nav { grid-template-columns: repeat(2, 1fr); }
        }

        @media (prefers-reduced-motion: reduce) {
          .footer-social-btn, .footer-up-btn, .footer-tooltip, .footer-card { transition: none !important; }
          .footer-up-btn svg { animation: none !important; }
        }
      `}</style>
    </footer>
  );
}
