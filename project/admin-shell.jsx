// Pure Heritage — back office shell + reusable primitives.

const { useState: useStateA, useEffect: useEffectA, useMemo: useMemoA, useRef: useRefA } = React;

/* ─── Icons ─── */
const AIcon = ({ d, size = 18, stroke = 1.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const AI = {
  dashboard: <AIcon d={<><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>} />,
  menu:      <AIcon d={<><path d="M3 7h18M3 12h18M3 17h12" /></>} />,
  event:     <AIcon d={<><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /><circle cx="8" cy="14" r="1" fill="currentColor" /><circle cx="12" cy="14" r="1" fill="currentColor" /></>} />,
  promo:     <AIcon d={<><path d="M20 12V8a2 2 0 0 0-2-2h-6.5L9 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8" /><path d="M16 17l2 2 4-4" /></>} />,
  bell:      <AIcon d={<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>} />,
  settings:  <AIcon d={<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>} />,
  search:    <AIcon d={<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>} />,
  plus:      <AIcon d={<><path d="M12 5v14M5 12h14" /></>} />,
  edit:      <AIcon d={<><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>} />,
  trash:     <AIcon d={<><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></>} />,
  check:     <AIcon d={<path d="M5 12l5 5L20 7" />} />,
  arrowUp:   <AIcon d={<><path d="M5 12l7-7 7 7" /><path d="M12 5v14" /></>} />,
  arrowDown: <AIcon d={<><path d="M19 12l-7 7-7-7" /><path d="M12 19V5" /></>} />,
  calendar:  <AIcon d={<><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>} />,
  users:     <AIcon d={<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>} />,
  trending:  <AIcon d={<><path d="M22 7l-9 9-4-4-7 7" /><path d="M16 7h6v6" /></>} />,
  flame:     <AIcon d={<path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c3 0 6-2.4 6-7-2 1-3.7-1-3-3 .5-1.5-.5-3-2.5-3-3.5 0-7 4-7 8a4 4 0 0 0 4 4Z" />} />,
  star:      <AIcon d={<path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" />} />,
  globe:     <AIcon d={<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" /></>} />,
  external:  <AIcon d={<><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><path d="M15 3h6v6M10 14L21 3" /></>} />,
  back:      <AIcon d={<><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></>} />,
  more:      <AIcon d={<><circle cx="12" cy="5" r="1.5" fill="currentColor" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /><circle cx="12" cy="19" r="1.5" fill="currentColor" /></>} />,
  eye:       <AIcon d={<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>} />,
  filter:    <AIcon d={<path d="M3 4h18l-7 8v7l-4-3v-4z" />} />,
  copy:      <AIcon d={<><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>} />,
};

/* ─── Sidebar ─── */
function Sidebar({ current, onNav, mobileOpen, onMobileClose, user, onSignOut }) {
  const items = [
    { id: 'dashboard',    label: 'Dashboard',     icon: AI.dashboard },
    { id: 'menu',         label: 'Menu',          icon: AI.menu },
    { id: 'reservations', label: 'Reservations',  icon: AI.calendar },
    { id: 'events',       label: 'Events',        icon: AI.event },
    { id: 'promotions',   label: 'Promotions',    icon: AI.promo },
    { id: 'notifications',label: 'Notifications', icon: AI.bell },
    { id: 'settings',     label: 'Settings',      icon: AI.settings },
  ];
  const handleNav = (id) => { onNav(id); onMobileClose && onMobileClose(); };
  return (
    <>
      {mobileOpen ? <div className="admin__scrim" onClick={onMobileClose} /> : null}
      <aside className={`admin__sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="admin-brand">
          <img src="assets/pure-heritage-logo.jpg" alt="Pure Heritage" className="admin-brand__logo" />
          <span className="admin-brand__sub">Admin</span>
          <button className="admin__close" onClick={onMobileClose} aria-label="Close menu">×</button>
        </div>

        <div className="admin-nav__section">Main</div>
        <ul className="admin-nav">
          {items.slice(0, 6).map((it) => (
            <li key={it.id}>
              <button
                className={`admin-nav__link ${current === it.id ? 'is-active' : ''}`}
                onClick={() => handleNav(it.id)}
              >
                {it.icon}
                <span>{it.label}</span>
                {it.badge ? <span className="pill">{it.badge}</span> : null}
              </button>
            </li>
          ))}
        </ul>

        <div className="admin-nav__section">Account</div>
        <ul className="admin-nav">
          {items.slice(6).map((it) => (
            <li key={it.id}>
              <button
                className={`admin-nav__link ${current === it.id ? 'is-active' : ''}`}
                onClick={() => handleNav(it.id)}
              >
                {it.icon}
                <span>{it.label}</span>
              </button>
            </li>
          ))}
          <li>
            <a className="admin-nav__link" href="index.html" target="_blank" rel="noreferrer">
              {AI.external}
              <span>View site</span>
            </a>
          </li>
        </ul>

        <div className="admin-user">
          <div className="admin-user__avatar">{(user?.name || 'A').charAt(0).toUpperCase()}</div>
          <div className="admin-user__meta">
            <div className="admin-user__name">{user?.name || 'Staff'}</div>
            <div className="admin-user__role">{user?.role || 'Member'}</div>
          </div>
          {onSignOut ? (
            <button className="admin-user__signout" onClick={onSignOut} title="Sign out" aria-label="Sign out">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </button>
          ) : null}
        </div>
      </aside>
    </>
  );
}

/* ─── Topbar ─── */
function Topbar({ title, sub, actions, onMobileOpen, onSignOut }) {
  return (
    <header className="admin-topbar">
      <button className="icon-btn admin-topbar__menu" onClick={onMobileOpen} aria-label="Open menu">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
      </button>
      <div>
        <h2 className="admin-topbar__title">{title}<small>{sub}</small></h2>
      </div>
      <div className="admin-topbar__search">
        {AI.search}
        <input type="search" placeholder="Search…" />
      </div>
      <div className="admin-topbar__actions">
        {actions || (
          <>
            <button className="icon-btn" title="Notifications">
              {AI.bell}<span className="dot" />
            </button>
            {onSignOut ? (
              <button className="icon-btn" title="Sign out" onClick={onSignOut} aria-label="Sign out">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M16 17l5-5-5-5" />
                  <path d="M21 12H9" />
                </svg>
              </button>
            ) : null}
          </>
        )}
      </div>
    </header>
  );
}

/* ─── Toggle ─── */
function Toggle({ value, onChange }) {
  return (
    <button
      className={`toggle ${value ? 'is-on' : ''}`}
      onClick={(e) => { e.stopPropagation(); onChange(!value); }}
      aria-pressed={value}
    />
  );
}

/* ─── Modal ─── */
function Modal({ open, onClose, title, children, foot }) {
  useEffectA(() => {
    if (!open) return;
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="scrim" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="dialog__head">
          <h3 className="dialog__title">{title}</h3>
          <button className="dialog__close" onClick={onClose}>×</button>
        </div>
        <div>{children}</div>
        {foot ? <div className="dialog__foot">{foot}</div> : null}
      </div>
    </div>
  );
}

/* ─── Field helpers ─── */
function FieldText({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <input className="field__input" type={type} value={value} placeholder={placeholder}
             onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function FieldTextarea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <textarea className="field__textarea" value={value} placeholder={placeholder} rows={rows}
                onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function FieldSelect({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select className="field__select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={typeof o === 'object' ? o.value : o} value={typeof o === 'object' ? o.value : o}>
            {typeof o === 'object' ? o.label : o}
          </option>
        ))}
      </select>
    </label>
  );
}
function FieldNumber({ label, value, onChange, min, max, step = 1 }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <input className="field__input" type="number" value={value} min={min} max={max} step={step}
             onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
    </label>
  );
}

/* ─── Toast ─── */
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="toast">
      {AI.check}
      <span>{msg}</span>
    </div>
  );
}

/* ─── Confirm ─── */
function Confirm({ open, title, body, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}
      foot={
        <>
          <button className="btn btn--ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn--danger" onClick={onConfirm}>Confirm</button>
        </>
      }
    >
      <p style={{ color: 'var(--cream-soft)', margin: 0 }}>{body}</p>
    </Modal>
  );
}

/* ─── Price helper (CFA) ─── */
const cfa = (n) => typeof n === 'number'
  ? n.toLocaleString('en-US') + ' frs'
  : (n || '');

Object.assign(window, {
  AI, AIcon, Sidebar, Topbar, Toggle, Modal,
  FieldText, FieldTextarea, FieldSelect, FieldNumber,
  Toast, Confirm, cfa,
});
