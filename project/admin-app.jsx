// Pure Heritage — back office root.

function AdminApp() {
  const [view, setView] = React.useState('dashboard');
  const [toastMsg, setToastMsg] = React.useState('');
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [user, setUser] = React.useState(null);

  // Auth guard — verify session with the server, fall back to cached user for instant paint.
  React.useEffect(() => {
    let cancelled = false;
    const cachedRaw = (() => {
      try { return sessionStorage.getItem('ph_auth') || localStorage.getItem('ph_auth'); }
      catch { return null; }
    })();
    if (cachedRaw) {
      try { setUser(JSON.parse(cachedRaw)); } catch {}
    }
    (async () => {
      try {
        const r = await fetch('/api/auth/me', { credentials: 'same-origin' });
        if (cancelled) return;
        if (!r.ok) {
          try { sessionStorage.removeItem('ph_auth'); localStorage.removeItem('ph_auth'); } catch {}
          window.location.replace('admin-login.html');
          return;
        }
        const data = await r.json();
        if (!data.ok) {
          window.location.replace('admin-login.html');
          return;
        }
        const merged = { ...data.user, at: Date.now() };
        setUser(merged);
        try {
          const store = localStorage.getItem('ph_auth') ? localStorage : sessionStorage;
          store.setItem('ph_auth', JSON.stringify(merged));
        } catch {}
      } catch {
        if (!cachedRaw) window.location.replace('admin-login.html');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const signOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {}
    try {
      sessionStorage.removeItem('ph_auth');
      localStorage.removeItem('ph_auth');
    } catch {}
    window.location.replace('admin-login.html');
  };

  const toast = (msg) => {
    setToastMsg(msg);
    window.clearTimeout(window.__toastT);
    window.__toastT = window.setTimeout(() => setToastMsg(''), 2400);
  };

  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const TITLES = {
    dashboard:     ['Dashboard',      'Overview · Tonight · This week'],
    menu:          ['Menu',           'Manage dishes, prices, availability'],
    reservations:  ['Reservations',   'Bookings from the public site'],
    events:        ['Events',         'Live music, tastings, private dining'],
    promotions:    ['Promotions',     'Discount codes, banners, campaigns'],
    notifications: ['Notifications',  'Push announcements to subscribers'],
    settings:      ['Settings',       'House information, hours, contact'],
  };
  const [title, sub] = TITLES[view] || TITLES.dashboard;

  // Don't render the shell until auth is checked.
  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--cream-soft)', fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
        Loading…
      </div>
    );
  }

  return (
    <div className="admin">
      <Sidebar
        current={view}
        onNav={setView}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        user={user}
        onSignOut={signOut}
      />
      <div className="admin__main">
        <Topbar title={title} sub={sub} onMobileOpen={() => setMobileOpen(true)} onSignOut={signOut} />
        <main className="admin__content">
          {view === 'dashboard'     && <Dashboard onNav={setView} user={user} />}
          {view === 'menu'          && <MenuManager toast={toast} />}
          {view === 'reservations'  && <ReservationsView toast={toast} />}
          {view === 'events'        && <EventsView toast={toast} />}
          {view === 'promotions'    && <PromotionsView toast={toast} />}
          {view === 'notifications' && <NotificationsView toast={toast} />}
          {view === 'settings'      && <SettingsView toast={toast} />}
        </main>
      </div>
      <Toast msg={toastMsg} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<AdminApp />);
