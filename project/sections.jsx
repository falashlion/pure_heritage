// Pure Heritage — section components
// Hero, About, Menu, Beverages, Visit, Footer, Reservation strip.
// All inline SVG icons (no external icon dep).

const { useState, useEffect, useRef, useMemo: useMemoSec } = React;

/* ─── Inline icons ─── */
const Icon = ({ d, size = 24, stroke = 1.5, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...rest}>
    {d}
  </svg>
);
const I = {
  pin:   <Icon d={<><path d="M20 10c0 7-8 13-8 13S4 17 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>} />,
  clock: <Icon d={<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>} />,
  phone: <Icon d={<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />} />,
  flame: <Icon d={<path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c3 0 6-2.4 6-7-2 1-3.7-1-3-3 .5-1.5-.5-3-2.5-3-3.5 0-7 4-7 8a4 4 0 0 0 4 4Z" />} />,
  leaf:  <Icon d={<path d="M11 20A7 7 0 0 1 4 13a8 8 0 0 1 8-8 8 8 0 0 1 8 8c0 7-12 14-12 8" />} />,
  crown: <Icon d={<path d="M3 7l4 4 5-7 5 7 4-4 1 11H2L3 7Z" />} />,
  spark: <Icon d={<path d="M12 3v6m0 6v6m9-9h-6m-6 0H3m13.5-6.5L15 8m-6 8l-1.5 1.5M21 17l-4-2M3 7l4 2" />} />,
  glass: <Icon d={<><path d="M5 3h14l-2 8a5 5 0 0 1-10 0L5 3Z" /><path d="M12 16v5" /><path d="M8 21h8" /></>} />,
  fork:  <Icon d={<><path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18" /><path d="M16 3v7c0 1.7 1.3 3 3 3v8" /></>} />,
  arrow: <Icon d={<><path d="M5 12h14" /><path d="M13 5l7 7-7 7" /></>} stroke={2} />,
  ig:    <Icon d={<><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></>} />,
  fb:    <Icon d={<path d="M16 3h-3a5 5 0 0 0-5 5v3H5v4h3v8h4v-8h3l1-4h-4V8a1 1 0 0 1 1-1h3Z" />} />,
  wa:    <Icon d={<><path d="M3 21l1.5-5A8 8 0 1 1 11 19l-8 2Z" /><path d="M9 9c0 4 3 7 7 7l1.5-1.5a1 1 0 0 0-.2-1.5l-1.4-.8a1 1 0 0 0-1 0L14 13a5 5 0 0 1-3-3l.8-.9a1 1 0 0 0 0-1l-.8-1.4a1 1 0 0 0-1.5-.2L8 8a1 1 0 0 0-.3.8C8 9 9 9 9 9Z" /></>} />,
};

/* ─── Helpers ─── */
const formatPrice = (n) => {
  if (typeof n !== 'number') return '';
  return n.toLocaleString('en-US').replace(/,/g, ',') + ' frs';
};

/* ─── Scroll reveal hook ─── */
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    const observeAll = (root) => {
      const target = root && root.nodeType === 1 ? root : document;
      if (target !== document && target.matches && target.matches('.reveal:not(.is-in)')) io.observe(target);
      if (target.querySelectorAll) target.querySelectorAll('.reveal:not(.is-in)').forEach((el) => io.observe(el));
    };

    observeAll(document);

    // Reveal content that React mounts later (e.g. menu items after the API resolves).
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => observeAll(n));
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

/* ─── Decorative ornament ─── */
const Ornament = ({ size = 220 }) => (
  <svg viewBox="0 0 320 24" width={size} height={size * 24 / 320} aria-hidden="true">
    <g fill="none" stroke="#d4af6a" strokeWidth="0.9" strokeLinecap="round">
      <path d="M10 12 L130 12" opacity="0.6" />
      <path d="M190 12 L310 12" opacity="0.6" />
      <path d="M150 12 c-4 -6 -10 -6 -10 0 c0 4 4 6 10 0 z" opacity="0.85" />
      <path d="M170 12 c4 -6 10 -6 10 0 c0 4 -4 6 -10 0 z" opacity="0.85" />
      <circle cx="160" cy="12" r="2.2" fill="#d4af6a" stroke="none" />
      <circle cx="135" cy="12" r="1" fill="#d4af6a" stroke="none" />
      <circle cx="185" cy="12" r="1" fill="#d4af6a" stroke="none" />
    </g>
  </svg>
);

const HeroCrown = () => (
  <svg viewBox="0 0 120 70" width="100" height="58" aria-hidden="true">
    <g fill="#d4af6a" opacity="0.9">
      <path d="M60 8 L60 24" stroke="#d4af6a" strokeWidth="2" />
      <circle cx="60" cy="6" r="3" />
      <path d="M16 28 L26 50 L52 38 L60 18 L68 38 L94 50 L104 28 L88 44 L78 30 L60 46 L42 30 L32 44 Z" stroke="#d4af6a" strokeWidth="0.8" />
      <circle cx="26" cy="50" r="2" />
      <circle cx="94" cy="50" r="2" />
      <circle cx="52" cy="38" r="2" />
      <circle cx="68" cy="38" r="2" />
      <rect x="20" y="56" width="80" height="3" rx="1" />
      <rect x="22" y="62" width="76" height="2" rx="1" opacity="0.6" />
    </g>
  </svg>
);

/* ─── Animated title — letter rise ─── */
function AnimatedTitle({ text, baseDelay = 200 }) {
  const words = text.split(' ');
  let li = 0;
  return (
    <h1 className="hero__title">
      {words.map((w, wi) => (
        <span key={wi} className="word">
          {[...w].map((c, ci) => {
            const delay = baseDelay + (li++) * 60;
            return (
              <span key={ci} className="ltr" style={{ animationDelay: `${delay}ms` }}>{c}</span>
            );
          })}
          {wi < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </h1>
  );
}

/* ─── Top nav ─── */
const PAGES = [
  { href: 'index.html',  key: 'home',   label: 'House'   },
  { href: 'menu.html',   key: 'menu',   label: 'Kitchen' },
  { href: 'lounge.html', key: 'lounge', label: 'Lounge'  },
  { href: 'visit.html',  key: 'visit',  label: 'Visit'   },
  { href: 'about.html',  key: 'about',  label: 'About'   },
];

function Nav({ onReserve, current = 'home' }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', on, { passive: true });
    on();
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav__inner">
          <a href="index.html" className="nav__brand" aria-label="Pure Heritage — Home">
            <img src="assets/pure-heritage-logo.jpg" alt="Pure Heritage" className="nav__logo" />
          </a>
          <div className="nav__links">
            {PAGES.map((p) => (
              <a
                key={p.key}
                className={`nav__link ${current === p.key ? 'is-current' : ''}`}
                href={p.href}
              >{p.label}</a>
            ))}
          </div>
          <div className="nav__right">
            <button className="nav__cta" onClick={onReserve}>Reserve</button>
            <button className="nav__hamburger" onClick={() => setOpen(true)} aria-label="Open menu">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M3 7h18M3 12h18M3 17h18" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {open ? (
        <div className="mobile-menu" onClick={() => setOpen(false)}>
          <div className="mobile-menu__inner" onClick={(e) => e.stopPropagation()}>
            <button
              className="mobile-menu__close"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >×</button>
            <div className="mobile-menu__brand">
              <img src="assets/pure-heritage-logo.jpg" alt="Pure Heritage" className="mobile-menu__logo" />
            </div>
            <Ornament size={220} />
            <ul className="mobile-menu__links">
              {PAGES.map((p) => (
                <li key={p.key}>
                  <a
                    className={`mobile-menu__link ${current === p.key ? 'is-current' : ''}`}
                    href={p.href}
                    onClick={() => setOpen(false)}
                  >{p.label}</a>
                </li>
              ))}
            </ul>
            <div className="mobile-menu__cta">
              <button className="btn btn--gold" onClick={() => { setOpen(false); onReserve(); }}>
                Reserve a table <span style={{ fontSize: 14 }}>→</span>
              </button>
            </div>
            <p className="mobile-menu__addr">Upstation · Bamenda · Cameroon</p>
          </div>
        </div>
      ) : null}
    </>
  );
}

/* ─── Hero ─── */
function Hero({ onReserve }) {
  return (
    <header className="hero" id="top">
      <div className="hero__inner">
        <HeroCrown />
        <span className="t-eyebrow hero__eyebrow">Upstation · Bamenda · Cameroon</span>
        <AnimatedTitle text="Pure Heritage" baseDelay={300} />
        <Ornament size={260} />
        <p className="hero__tag">Where every plate is a remembrance, every glass a measured pour.</p>
        <div className="hero__meta">
          <span><b>Est.</b> A house of taste</span>
          <span><b>From</b> The grill, the pot, the bar</span>
          <span><b>Open</b> Daily, dawn to late</span>
        </div>
        <div className="hero__actions">
          <button className="btn btn--gold" onClick={onReserve}>
            Reserve a table <span style={{ fontSize: 14 }}>→</span>
          </button>
          <a className="btn btn--ghost" href="menu.html">
            Read the menu
          </a>
        </div>
      </div>
      <a className="scroll-cue" href="#below">Descend</a>
    </header>
  );
}

/* ─── Page hero (subpage banner) ─── */
function PageHero({ eyebrow, title, sub, accent }) {
  return (
    <header className="page-hero">
      <div className="container page-hero__inner">
        <span className="t-eyebrow page-hero__eyebrow">{eyebrow}</span>
        <h1 className="page-hero__title">{title}</h1>
        <Ornament size={200} />
        {sub ? <p className="page-hero__sub">{sub}</p> : null}
        {accent}
      </div>
    </header>
  );
}

/* ─── Heritage Carousel ─── */
const CAROUSEL_IMAGES = [
  { src: 'assets/images/IMG_2615.JPG', caption: 'The grill, lit at dawn.' },
  { src: 'assets/images/IMG_2616.JPG', caption: 'A pot, an honest patience.' },
  { src: 'assets/images/IMG_2617.JPG', caption: 'Plates set with intention.' },
  { src: 'assets/images/IMG_2618.JPG', caption: 'From the soil, to the table.' },
  { src: 'assets/images/IMG_2619.JPG', caption: 'The lounge, by candlelight.' },
  { src: 'assets/images/IMG_2620.JPG', caption: 'A measured pour.' },
  { src: 'assets/images/IMG_2621.JPG', caption: 'Heritage, plated.' },
  { src: 'assets/images/IMG_2622.JPG', caption: 'The dining room, unhurried.' },
  { src: 'assets/images/IMG_2623.JPG', caption: 'Open flame, slow craft.' },
  { src: 'assets/images/IMG_2624.JPG', caption: 'A Cameroonian table.' },
  { src: 'assets/images/IMG_2625.JPG', caption: 'Spices from the women who trade them.' },
  { src: 'assets/images/IMG_2626.JPG', caption: 'A glass, well kept.' },
  { src: 'assets/images/IMG_2627.JPG', caption: 'The brigade at work.' },
  { src: 'assets/images/IMG_2628.JPG', caption: 'Tradition, refined.' },
  { src: 'assets/images/IMG_2629.JPG', caption: 'An evening, lingered over.' },
  { src: 'assets/images/IMG_2630.JPG', caption: 'A house of taste.' },
];

function HeritageCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = CAROUSEL_IMAGES.length;

  const go = (next) => {
    setIndex(((next % total) + total) % total);
  };

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % total), 5200);
    return () => clearInterval(id);
  }, [paused, total]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index]);

  const prevIdx = (index - 1 + total) % total;
  const nextIdx = (index + 1) % total;

  return (
    <section className="section carousel-section">
      <div className="container">
        <div className="section__head reveal">
          <span className="t-eyebrow section__eyebrow">A look inside</span>
          <h2 className="section__title">Moments from the house.</h2>
          <Ornament size={220} />
          <p className="section__sub">Sixteen quiet portraits — the grill, the pot, the lounge, the table. Drift through, or pause where you like.</p>
        </div>

        <div
          className="carousel reveal"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="carousel__stage">
            <button
              className="carousel__arrow carousel__arrow--prev"
              onClick={() => go(index - 1)}
              aria-label="Previous image"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <div className="carousel__viewport">
              {CAROUSEL_IMAGES.map((img, i) => {
                let cls = 'carousel__slide';
                if (i === index) cls += ' is-active';
                else if (i === prevIdx) cls += ' is-prev';
                else if (i === nextIdx) cls += ' is-next';
                else cls += ' is-hidden';
                return (
                  <figure key={img.src} className={cls} aria-hidden={i !== index}>
                    <div className="carousel__frame">
                      <img src={img.src} alt={img.caption} loading={i === index ? 'eager' : 'lazy'} />
                      <span className="carousel__corner carousel__corner--tl" />
                      <span className="carousel__corner carousel__corner--tr" />
                      <span className="carousel__corner carousel__corner--bl" />
                      <span className="carousel__corner carousel__corner--br" />
                    </div>
                    <figcaption className="carousel__caption t-script">{img.caption}</figcaption>
                  </figure>
                );
              })}
            </div>

            <button
              className="carousel__arrow carousel__arrow--next"
              onClick={() => go(index + 1)}
              aria-label="Next image"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          <div className="carousel__footer">
            <span className="carousel__count">
              <span className="carousel__count-num">{String(index + 1).padStart(2, '0')}</span>
              <span className="carousel__count-divider">/</span>
              <span className="carousel__count-total">{String(total).padStart(2, '0')}</span>
            </span>

            <div className="carousel__dots" role="tablist" aria-label="Choose image">
              {CAROUSEL_IMAGES.map((_, i) => (
                <button
                  key={i}
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to image ${i + 1}`}
                  className={`carousel__dot ${i === index ? 'is-active' : ''}`}
                  onClick={() => go(i)}
                />
              ))}
            </div>

            <button
              className="carousel__playpause"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
            >
              {paused ? (
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
              )}
              <span>{paused ? 'Play' : 'Pause'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── About ─── */
function About() {
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="section__head reveal">
          <span className="t-eyebrow section__eyebrow">The House</span>
          <h2 className="section__title">A Cameroonian table,<br />set with intention.</h2>
          <p className="section__sub">Pure Heritage is a kitchen and lounge perched in Upstation, Bamenda — where the cooking of our grandmothers meets the patience of a modern brigade.</p>
        </div>

        <div className="about-grid">
          <div className="about reveal">
            <p>We opened our doors to keep something rare: the slow, deliberate way our families have always cooked. Pots that simmer for hours. Fish lifted off the grill at the exact moment. Plantains fried so the edges crack and the centre stays sweet.</p>
            <p>Everything is made by hand, in our kitchen, from ingredients sourced in and around Bamenda. The lounge upstairs pours classic cocktails and respectable spirits — Hennessy, Glenfiddich, Chivas, a draft beer when you would rather keep it simple. Stay an hour, stay an evening.</p>
            <div className="about__pillars">
              <div className="pillar">
                {I.flame}
                <h4>Open Flame</h4>
                <p>Grills, stir-fries and seafood boils to share.</p>
              </div>
              <div className="pillar">
                {I.leaf}
                <h4>From the Soil</h4>
                <p>Ndolé, eru, achu, egusi — the soups that raised us.</p>
              </div>
              <div className="pillar">
                {I.glass}
                <h4>The Lounge</h4>
                <p>A measured bar of wines, cocktails and aged spirits.</p>
              </div>
            </div>
          </div>

          <div className="about__card reveal" style={{ transitionDelay: '120ms' }}>
            <img src="assets/pure-heritage-logo.jpg" alt="Pure Heritage — Restaurant & Lounge" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Menu ─── */
function MenuItem({ it, highlight }) {
  const hi = (txt) => {
    if (!highlight || !txt) return txt;
    const i = txt.toLowerCase().indexOf(highlight.toLowerCase());
    if (i < 0) return txt;
    return (
      <>
        {txt.slice(0, i)}
        <mark style={{ background: 'rgba(212,175,106,0.25)', color: 'var(--cream)', padding: '0 2px', borderRadius: 2 }}>{txt.slice(i, i + highlight.length)}</mark>
        {txt.slice(i + highlight.length)}
      </>
    );
  };
  return (
    <div className="menu-item">
      <h4 className="menu-item__name">{hi(it.name)}</h4>
      <span className="t-price">{it.priceText ? it.priceText : formatPrice(it.price)}</span>
      {it.desc ? <p className="menu-item__desc">{hi(it.desc)}</p> : null}
    </div>
  );
}

function matchItem(it, q) {
  if (!q) return true;
  const Q = q.toLowerCase();
  return (it.name && it.name.toLowerCase().includes(Q)) || (it.desc && it.desc.toLowerCase().includes(Q));
}

function Menu() {
  const { food: cats, loading } = window.usePhMenu();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(null);
  const stickyRef = useRef(null);
  const navStripRef = useRef(null);
  const ready = !loading && cats && cats.length > 0;

  useEffect(() => {
    if (!activeId && cats && cats.length) setActiveId(cats[0].id);
  }, [cats, activeId]);

  // Scroll-spy: highlight the category whose section is currently in view.
  useEffect(() => {
    if (!ready) return;
    let raf;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const offset = (stickyRef.current?.getBoundingClientRect().bottom || 200) + 40;
        let current = cats[0].id;
        for (const c of cats) {
          const el = document.getElementById('menu-cat-' + c.id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top;
          if (top <= offset) current = c.id;
        }
        setActiveId(current);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [cats, ready]);

  // Keep the active tab scrolled into view in the horizontal strip.
  useEffect(() => {
    if (!ready) return;
    const strip = navStripRef.current;
    if (!strip) return;
    const btn = strip.querySelector(`[data-cat="${activeId}"]`);
    if (!btn) return;
    const sLeft = strip.scrollLeft;
    const sRight = sLeft + strip.clientWidth;
    const bLeft = btn.offsetLeft;
    const bRight = bLeft + btn.offsetWidth;
    if (bLeft < sLeft + 40) strip.scrollTo({ left: bLeft - 40, behavior: 'smooth' });
    else if (bRight > sRight - 40) strip.scrollTo({ left: bRight - strip.clientWidth + 40, behavior: 'smooth' });
  }, [activeId, ready]);

  // Honor #menu-cat-* anchors on initial load.
  useEffect(() => {
    if (!ready) return;
    if (!window.location.hash) return;
    const id = window.location.hash.replace('#', '');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        const offset = (stickyRef.current?.offsetHeight || 130) + 90;
        const top = window.scrollY + el.getBoundingClientRect().top - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }, 300);
  }, [ready]);

  if (!ready) {
    return (
      <section className="section section--dark menu-wrap" id="menu">
        <div className="container" style={{ padding: '120px 20px', textAlign: 'center', color: 'var(--cream-soft)' }}>
          <Ornament size={180} />
          <p style={{ marginTop: 24, fontSize: 13, letterSpacing: '0.32em', textTransform: 'uppercase', color: 'var(--gold)' }}>
            {loading ? 'Setting the table…' : 'Menu is being updated. Please check back shortly.'}
          </p>
        </div>
      </section>
    );
  }

  const jumpTo = (id) => {
    const el = document.getElementById('menu-cat-' + id);
    if (!el) return;
    const offset = (stickyRef.current?.offsetHeight || 130) + 90;
    const top = window.scrollY + el.getBoundingClientRect().top - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  // Filter category contents against query, return null if everything is filtered out.
  const filterCategory = (c) => {
    if (!query) return c;
    if (c.isPlatter) {
      const items = c.items.filter((p) =>
        (p.title && p.title.toLowerCase().includes(query.toLowerCase())) ||
        (p.contents && p.contents.toLowerCase().includes(query.toLowerCase()))
      );
      return items.length ? { ...c, items } : null;
    }
    const groups = c.groups
      .map((g) => ({ ...g, items: g.items.filter((it) => matchItem(it, query)) }))
      .filter((g) => g.items.length > 0);
    return groups.length ? { ...c, groups } : null;
  };

  const filteredCats = cats.map(filterCategory).filter(Boolean);
  const noResults = query && filteredCats.length === 0;

  return (
    <section className="section section--dark menu-wrap" id="menu">
      <div ref={stickyRef} className="menu-sticky">
        <div className="container">
          <div className="menu-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Search the menu — dishes, ingredients, soups…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search the menu"
            />
            {query ? (
              <button className="menu-search__clear" onClick={() => setQuery('')} aria-label="Clear search">×</button>
            ) : null}
          </div>
          <div className="menu-nav" ref={navStripRef} role="tablist" aria-label="Menu categories">
            {cats.map((c) => {
              const empty = query && !filterCategory(c);
              return (
                <button
                  key={c.id}
                  data-cat={c.id}
                  role="tab"
                  aria-selected={c.id === activeId}
                  disabled={empty}
                  className={`menu-nav-tab ${c.id === activeId ? 'is-active' : ''} ${empty ? 'is-empty' : ''}`}
                  onClick={() => jumpTo(c.id)}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container menu-body">
        {noResults ? (
          <div className="menu-empty reveal is-in">
            <Ornament size={180} />
            <h3>Nothing matches "{query}".</h3>
            <p>Try a simpler word — "egusi", "shrimp", "platter". Or browse a category.</p>
            <button className="btn btn--ghost" onClick={() => setQuery('')}>Clear search</button>
          </div>
        ) : (
          filteredCats.map((c, idx) => (
            <div className="menu-cat" id={'menu-cat-' + c.id} key={c.id} data-screen-label={`Menu — ${c.name}`}>
              <div className="menu-cat__head reveal">
                <span className="t-eyebrow">{`Course ${roman(idx + 1)}`}</span>
                <h2 className="menu-cat__title">{c.name}</h2>
                {c.sub ? <p className="menu-cat__sub">{c.sub}</p> : null}
              </div>

              {c.isPlatter ? (
                <div className="platters">
                  {c.items.map((p, i) => (
                    <div className="platter reveal" key={i}>
                      <span className="platter__num">Platter {p.n}</span>
                      <h3 style={{ fontFamily: 'var(--f-display)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold)', margin: '4px 0 0', fontSize: 18, fontWeight: 500 }}>{p.title}</h3>
                      <div className="platter__price">{formatPrice(p.price)}</div>
                      <p className="platter__contents">{p.contents}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="menu-grid">
                  {c.groups.map((g, i) => (
                    <div className="menu-group reveal" key={i}>
                      <div className="menu-group__head">
                        <h3>{g.title}</h3>
                        {g.sub ? <small>{g.sub}</small> : null}
                      </div>
                      {g.items.map((it, j) => <MenuItem key={j} it={it} highlight={query} />)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Back to top */}
      <BackToTop />
    </section>
  );
}

function roman(n) { return ['I','II','III','IV','V','VI','VII','VIII','IX','X'][n - 1] || String(n); }

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', on, { passive: true });
    on();
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <button
      className={`back-top ${show ? 'is-shown' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  );
}

/* ─── Beverages ─── */
function BevCard({ k }) {
  return (
    <div className="bev-card reveal">
      <h4>{k.title}</h4>
      <small>{k.sub}</small>
      {k.items ? (
        <ul>
          {k.items.map(([a, b], i) => (
            <li key={i}>
              <span>{a}</span>
              <span className="dim">{b}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {k.chips ? (
        <div className="bev-row">
          {k.chips.map((c, i) => <span className="bev-chip" key={i}>{c}</span>)}
        </div>
      ) : null}
    </div>
  );
}

function Beverages() {
  const { beverages: b, loading } = window.usePhMenu();
  if (loading || !b || Object.keys(b).length === 0) {
    return (
      <section className="section" id="drinks">
        <div className="container" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--cream-soft)' }}>
          <Ornament size={180} />
          <p style={{ marginTop: 24, fontSize: 13, letterSpacing: '0.32em', textTransform: 'uppercase', color: 'var(--gold)' }}>
            {loading ? 'Pouring something honest…' : 'Bar list is being updated.'}
          </p>
        </div>
      </section>
    );
  }
  const order = ['hot','cold','juice','soft','water','beers','wines','aperitifs','cocktails','mocktails','whisky','spirits'];
  return (
    <section className="section" id="drinks">
      <div className="container">
        <div className="section__head reveal">
          <span className="t-eyebrow section__eyebrow">The Lounge</span>
          <h2 className="section__title">Pour something honest.</h2>
          <p className="section__sub">A bar built on classics — pressed juices in the morning, cocktails by candlelight, and a shelf of Scotch we are proud of.</p>
        </div>

        <div className="bev-grid">
          {order.filter((k) => b[k]).map((k) => <BevCard key={k} k={b[k]} />)}
        </div>
      </div>
    </section>
  );
}

/* ─── Visit ─── */
function Visit() {
  return (
    <section className="section" id="visit">
      <div className="container">
        <div className="section__head reveal">
          <span className="t-eyebrow section__eyebrow">The Visit</span>
          <h2 className="section__title">Find us at Upstation.</h2>
          <p className="section__sub">Tucked above the city, with a view to match. Walk in, or send word ahead.</p>
        </div>

        <div className="visit-grid">
          <div className="visit-card reveal">
            {I.pin}
            <h4>Where</h4>
            <p>Upstation, Bamenda<br />North-West Region, Cameroon
              <small>Off the upper Commercial Avenue road</small>
            </p>
          </div>

          <div className="visit-card reveal" style={{ transitionDelay: '90ms' }}>
            {I.clock}
            <h4>Hours</h4>
            <ul className="hours-list">
              <li><span>Mon — Thu</span><b>7:00 — 23:00</b></li>
              <li><span>Fri — Sat</span><b>7:00 — 01:00</b></li>
              <li><span>Sunday</span><b>8:00 — 23:00</b></li>
            </ul>
          </div>

          <div className="visit-card reveal" style={{ transitionDelay: '180ms' }}>
            {I.phone}
            <h4>Reserve</h4>
            <p>Call to hold a table for the evening, or message us for larger parties and private dining.
              <small>+237 · ask the host on arrival</small>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Reserve strip ─── */
function ReserveStrip({ onReserve }) {
  return (
    <section className="reserve-strip">
      <div className="container reveal">
        <Ornament size={220} />
        <h3>Hold a table.</h3>
        <p>Lunch, dinner, or simply the lounge.</p>
        <button className="btn btn--gold" onClick={onReserve}>
          Reserve at Pure Heritage <span style={{ fontSize: 14 }}>→</span>
        </button>
      </div>
    </section>
  );
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer className="foot">
      <div className="container">
        <div className="foot__grid">
          <div>
            <a href="index.html" style={{ display: 'inline-block', marginBottom: 18 }}>
              <img src="assets/pure-heritage-logo.jpg" alt="Pure Heritage" style={{ width: 140, height: 'auto', display: 'block' }} />
            </a>
            <p style={{ maxWidth: 320 }}>A Cameroonian kitchen and lounge in Upstation, Bamenda — a quiet table for the most important things.</p>
          </div>

          <div>
            <h5>Visit</h5>
            <p>Upstation<br />Bamenda<br />North-West, Cameroon</p>
          </div>

          <div>
            <h5>Hours</h5>
            <p>Mon — Thu · 7:00 — 23:00<br />Fri — Sat · 7:00 — 01:00<br />Sun · 8:00 — 23:00</p>
          </div>

          <div>
            <h5>Follow</h5>
            <a href="#" onClick={(e)=>e.preventDefault()}>Instagram</a>
            <a href="#" onClick={(e)=>e.preventDefault()}>Facebook</a>
            <a href="#" onClick={(e)=>e.preventDefault()}>WhatsApp</a>
          </div>
        </div>

        <div className="foot__bottom">
          <span>© Pure Heritage · {new Date().getFullYear()}</span>
          <span>Bamenda · Cameroon</span>
          <a href="admin-login.html" className="foot__staff">Staff</a>
        </div>
      </div>
    </footer>
  );
}

/* ─── Reserve modal ─── */
function ReserveModal({ open, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', time: '', party: '2', notes: '' });
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (open) { setSubmitted(false); setErr(''); setBusy(false); document.body.style.overflow = 'hidden'; }
    else document.body.style.overflow = '';
  }, [open]);
  if (!open) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const r = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ ...form, party: Number(form.party) }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) {
        setBusy(false);
        setErr(data.error || 'Could not send the reservation. Please try again.');
        return;
      }
      setBusy(false);
      setSubmitted(true);
    } catch {
      setBusy(false);
      setErr('Network error. Please check your connection and try again.');
    }
  };

  return (
    <div
      role="dialog" aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(7,6,10,0.78)', backdropFilter: 'blur(8px)',
        display: 'grid', placeItems: 'center', padding: 24,
        animation: 'rise 320ms cubic-bezier(0.16,1,0.3,1)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="reserve-dialog"
      >
        <button
          aria-label="Close"
          onClick={onClose}
          style={{
            position: 'absolute', top: 18, right: 18,
            background: 'none', border: '1px solid var(--line)',
            color: 'var(--gold)', width: 34, height: 34, borderRadius: '50%',
            cursor: 'pointer', fontSize: 18, lineHeight: 1,
          }}
        >×</button>

        {!submitted ? (
          <>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <span className="t-eyebrow">Reserve</span>
              <h3 style={{ fontFamily: 'var(--f-display)', color: 'var(--gold)', fontSize: 30, margin: '10px 0 4px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>Hold your table</h3>
              <p className="t-script" style={{ margin: 0, fontSize: 16 }}>We'll confirm by message before the day.</p>
            </div>
            {err ? (
              <div style={{ margin: '0 0 14px', padding: '10px 14px', background: 'rgba(198,74,74,0.10)', border: '1px solid rgba(198,74,74,0.4)', color: '#e88c8c', fontSize: 13, borderRadius: 2 }}>{err}</div>
            ) : null}
            <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
              <Field label="Name" value={form.name} onChange={(v) => set('name', v)} required />
              <Field label="Phone" value={form.phone} onChange={(v) => set('phone', v)} placeholder="So we can confirm" />
              <div className="form-row-3">
                <Field label="Date" type="date" value={form.date} onChange={(v) => set('date', v)} required />
                <Field label="Time" type="time" value={form.time} onChange={(v) => set('time', v)} required />
                <Field label="Party" type="number" min="1" max="20" value={form.party} onChange={(v) => set('party', v)} required />
              </div>
              <Field label="Notes" textarea value={form.notes} onChange={(v) => set('notes', v)} placeholder="Birthday, allergies, private booth…" />
              <button type="submit" disabled={busy} className="btn btn--gold" style={{ marginTop: 12, justifyContent: 'center', opacity: busy ? 0.6 : 1, cursor: busy ? 'progress' : 'pointer' }}>
                {busy ? 'Sending…' : <>Send reservation <span style={{ fontSize: 14 }}>→</span></>}
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', border: '1px solid var(--gold)', display: 'grid', placeItems: 'center', margin: '0 auto 20px', color: 'var(--gold)' }}>
              <Icon d={<path d="M5 12l5 5L20 7" />} size={28} stroke={1.5} />
            </div>
            <h3 style={{ fontFamily: 'var(--f-display)', color: 'var(--gold)', fontSize: 28, margin: '0 0 8px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>Noted with thanks.</h3>
            <p className="t-script" style={{ margin: '0 0 24px', fontSize: 17 }}>
              We'll be in touch shortly to confirm your table for {form.party || 'your'} on {form.date || 'the date selected'}.
            </p>
            <button className="btn btn--ghost" onClick={onClose}>Close</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', textarea, required, placeholder, min, max }) {
  const id = `f-${label.toLowerCase()}`;
  const sty = {
    width: '100%',
    background: 'transparent',
    border: 0,
    borderBottom: '1px solid var(--line-strong)',
    color: 'var(--cream)',
    padding: '10px 0',
    fontFamily: 'var(--f-body)',
    fontSize: 15,
    outline: 'none',
  };
  return (
    <label htmlFor={id} style={{ display: 'block' }}>
      <span style={{ fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--cream-soft)', display: 'block', marginBottom: 4 }}>{label}</span>
      {textarea ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder} rows={3} style={{ ...sty, resize: 'vertical' }} />
      ) : (
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder} min={min} max={max} style={sty} />
      )}
    </label>
  );
}

Object.assign(window, {
  Nav, Hero, PageHero, About, HeritageCarousel, Menu, Beverages, Visit, ReserveStrip, Footer, ReserveModal,
  useReveal, Ornament, I, PAGES, Field,
});
