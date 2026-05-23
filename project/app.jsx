// Pure Heritage — multipage app entry, routes by data-page on #root.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "background": "sparkles"
}/*EDITMODE-END*/;

const PAGE_MAP = {
  home:   { component: 'HomePage',   key: 'home'   },
  menu:   { component: 'MenuPage',   key: 'menu'   },
  lounge: { component: 'LoungePage', key: 'lounge' },
  visit:  { component: 'VisitPage',  key: 'visit'  },
  about:  { component: 'AboutPage',  key: 'about'  },
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [reserveOpen, setReserveOpen] = React.useState(false);
  useReveal();

  const root = document.getElementById('root');
  const pageKey = root?.dataset?.page || 'home';
  const pageDef = PAGE_MAP[pageKey] || PAGE_MAP.home;
  const PageComponent = window[pageDef.component];

  React.useEffect(() => {
    document.body.setAttribute('data-screen-label', `Pure Heritage — ${pageKey}`);
  }, [pageKey]);

  return (
    <>
      <BackgroundStage variant={t.background || 'combined'} />

      <div className="page">
        <Nav onReserve={() => setReserveOpen(true)} current={pageDef.key} />
        {PageComponent
          ? <PageComponent onReserve={() => setReserveOpen(true)} />
          : <div style={{ padding: 200, textAlign: 'center', color: 'var(--gold)' }}>Page not found.</div>}
      </div>

      <ReserveModal open={reserveOpen} onClose={() => setReserveOpen(false)} />

      <TweaksPanel title="Tweaks">
        <TweakSection label="Atmosphere">
          <TweakSelect
            label="Background"
            value={t.background}
            onChange={(v) => setTweak('background', v)}
            options={[
              { value: 'combined', label: 'Combined — shader · paths · sparkles' },
              { value: 'sparkles', label: 'Gold sparkles' },
              { value: 'paths',    label: 'Flowing paths' },
              { value: 'shader',   label: 'Plasma shader' },
            ]}
          />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
