// Pure Heritage — page components for the multipage app.

/* ─── Home — hero + teasers ─── */
function HomePage({ onReserve }) {
  return (
    <>
      <Hero onReserve={onReserve} />
      <div id="below" />

      {/* House intro */}
      <section className="section">
        <div className="container">
          <div className="section__head reveal">
            <span className="t-eyebrow section__eyebrow">The House</span>
            <h2 className="section__title">A Cameroonian table,<br />set with intention.</h2>
            <p className="section__sub">A kitchen and lounge perched in Upstation, Bamenda — where the cooking of our grandmothers meets the patience of a modern brigade.</p>
          </div>

          <div className="preview-grid">
            <a className="preview-card reveal" href="menu.html">
              <span className="preview-card__icon">{I.fork}</span>
              <p className="preview-card__eyebrow">The Kitchen</p>
              <h3 className="preview-card__title">From the grill,<br />and the pot.</h3>
              <p className="preview-card__body">Open-flame grills, traditional African soups and stews, generous platters built to be shared.</p>
              <span className="preview-card__cta">Read the menu</span>
            </a>

            <a className="preview-card reveal" href="lounge.html" style={{ transitionDelay: '90ms' }}>
              <span className="preview-card__icon">{I.glass}</span>
              <p className="preview-card__eyebrow">The Lounge</p>
              <h3 className="preview-card__title">Pour<br />something honest.</h3>
              <p className="preview-card__body">Pressed juices in the morning, classic cocktails at dusk, and a measured shelf of aged Scotch and cognac.</p>
              <span className="preview-card__cta">Visit the bar</span>
            </a>

            <a className="preview-card reveal" href="visit.html" style={{ transitionDelay: '180ms' }}>
              <span className="preview-card__icon">{I.pin}</span>
              <p className="preview-card__eyebrow">The Visit</p>
              <h3 className="preview-card__title">Find us at<br />Upstation.</h3>
              <p className="preview-card__body">Tucked above the city, with a view to match. Walk in, or send word ahead.</p>
              <span className="preview-card__cta">Plan a table</span>
            </a>
          </div>
        </div>
      </section>

      {/* Featured menu — three categories at a glance */}
      <section className="section section--dark">
        <div className="container">
          <div className="section__head reveal">
            <span className="t-eyebrow section__eyebrow">A taste of the menu</span>
            <h2 className="section__title">Three corners of the kitchen.</h2>
            <p className="section__sub">A small look at what waits inside. The full carte lives one tap away.</p>
          </div>

          <div className="preview-grid">
            <div className="preview-card reveal">
              <p className="preview-card__eyebrow">From the Grill</p>
              <h3 className="preview-card__title">Open Flame</h3>
              <ul className="preview-card__list">
                <li><span>Grilled Steak</span><span>4,000 frs</span></li>
                <li><span>Grilled Pork Ribs</span><span>4,000 frs</span></li>
                <li><span>Sautéed Bush Meat</span><span>5,000 frs</span></li>
                <li><span>Grilled Prawns</span><span>6,000 frs</span></li>
              </ul>
              <a className="preview-card__cta" href="menu.html#menu-cat-grills">See all grills</a>
            </div>

            <div className="preview-card reveal" style={{ transitionDelay: '90ms' }}>
              <p className="preview-card__eyebrow">African Soups</p>
              <h3 className="preview-card__title">From the Pot</h3>
              <ul className="preview-card__list">
                <li><span>Ndolé with Shrimps</span><span>4,000 frs</span></li>
                <li><span>Eru</span><span>3,500 frs</span></li>
                <li><span>Egusi Soup</span><span>4,000 frs</span></li>
                <li><span>Achu Soup</span><span>3,000 frs</span></li>
              </ul>
              <a className="preview-card__cta" href="menu.html#menu-cat-soups">See all soups</a>
            </div>

            <div className="preview-card reveal" style={{ transitionDelay: '180ms' }}>
              <p className="preview-card__eyebrow">To Share</p>
              <h3 className="preview-card__title">Protein Platters</h3>
              <ul className="preview-card__list">
                <li><span>Platter I</span><span>20,000 frs</span></li>
                <li><span>Platter II</span><span>30,000 frs</span></li>
                <li><span>Seafood Platter</span><span>40,000 frs</span></li>
                <li><span>Heritage Platter</span><span>50,000 frs</span></li>
              </ul>
              <a className="preview-card__cta" href="menu.html#menu-cat-platters">See all platters</a>
            </div>
          </div>
        </div>
      </section>

      <ReserveStrip onReserve={onReserve} />
      <Footer />
    </>
  );
}

/* ─── Menu page ─── */
function MenuPage() {
  return (
    <>
      <PageHero
        eyebrow="The Kitchen"
        title="The Menu"
        sub="From the grill to the soup pot to the noodle wok. Prices in CFA francs — anything you don't see, ask the kitchen."
      />
      <Menu />
      <Footer />
    </>
  );
}

/* ─── Lounge / drinks page ─── */
function LoungePage() {
  return (
    <>
      <PageHero
        eyebrow="The Lounge"
        title="Pour Something Honest"
        sub="A bar built on classics — pressed juices in the morning, cocktails by candlelight, and a shelf of Scotch we are proud of."
      />
      <Beverages />
      <Footer />
    </>
  );
}

/* ─── Visit page ─── */
function VisitPage({ onReserve }) {
  return (
    <>
      <PageHero
        eyebrow="The Visit"
        title="Find Us"
        sub="Tucked above the city, in Upstation, Bamenda. Walk in, or send word ahead."
      />
      <Visit />

      <section className="section section--dark">
        <div className="container">
          <div className="section__head reveal">
            <span className="t-eyebrow section__eyebrow">Reserve</span>
            <h2 className="section__title">Hold a table.</h2>
            <p className="section__sub">Send the details and we'll confirm by message. For larger parties or private dining, leave a note.</p>
          </div>
          <div className="reserve-form reveal">
            <InlineReserveForm />
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

/* Inline reservation form (visit page) — same shape as modal but flat */
function InlineReserveForm() {
  const [form, setForm] = React.useState({ name: '', phone: '', email: '', date: '', time: '', party: '2', notes: '' });
  const [submitted, setSubmitted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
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
      window.scrollTo({ top: window.scrollY + 100, behavior: 'smooth' });
    } catch {
      setBusy(false);
      setErr('Network error. Please check your connection and try again.');
    }
  };

  if (submitted) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', border: '1px solid var(--gold)', display: 'grid', placeItems: 'center', margin: '0 auto 20px', color: 'var(--gold)' }}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
        </div>
        <h3 style={{ fontFamily: 'var(--f-display)', color: 'var(--gold)', fontSize: 28, margin: '0 0 8px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>Noted with thanks.</h3>
        <p className="t-script" style={{ margin: '0 auto', maxWidth: 420, fontSize: 17 }}>
          We'll be in touch shortly to confirm your table.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 18 }}>
      {err ? (
        <div style={{ padding: '10px 14px', background: 'rgba(198,74,74,0.10)', border: '1px solid rgba(198,74,74,0.4)', color: '#e88c8c', fontSize: 13, borderRadius: 2 }}>{err}</div>
      ) : null}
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
  );
}

/* ─── About page ─── */
function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="The House"
        title="A Legacy of Taste"
        sub="A Cameroonian kitchen and lounge that keeps the old ways — slow pots, open flame, an unhurried table."
      />
      <About />

      <HeritageCarousel />

      {/* Values block */}
      <section className="section section--dark">
        <div className="container">
          <div className="section__head reveal">
            <span className="t-eyebrow section__eyebrow">What we keep</span>
            <h2 className="section__title">Three quiet promises.</h2>
          </div>

          <div className="preview-grid">
            <div className="preview-card reveal">
              <p className="preview-card__eyebrow">No. I</p>
              <h3 className="preview-card__title">Made by hand.</h3>
              <p className="preview-card__body">Nothing is reheated from a freezer. Soups simmer for hours; the grill is lit each morning; bread is finished in our own oven.</p>
            </div>
            <div className="preview-card reveal" style={{ transitionDelay: '90ms' }}>
              <p className="preview-card__eyebrow">No. II</p>
              <h3 className="preview-card__title">From this soil.</h3>
              <p className="preview-card__body">We buy our greens at the Bamenda food market, our fish on the coast road, our spices from the women who have always traded them.</p>
            </div>
            <div className="preview-card reveal" style={{ transitionDelay: '180ms' }}>
              <p className="preview-card__eyebrow">No. III</p>
              <h3 className="preview-card__title">A slow table.</h3>
              <p className="preview-card__body">A meal is meant to be lingered over. We don't hurry you out, and we don't crowd the dining room. Stay an evening.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

Object.assign(window, { HomePage, MenuPage, LoungePage, VisitPage, AboutPage });
