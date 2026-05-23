// Pure Heritage — back office: view components.
// Every view fetches and mutates real data via /api/*.

/* ─── Generic fetch helpers ─── */
async function apiFetch(url, opts = {}) {
  const r = await fetch(url, {
    credentials: 'same-origin',
    headers: opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json', ...(opts.headers || {}) } : (opts.headers || {}),
    ...opts,
    body: opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData) ? JSON.stringify(opts.body) : opts.body,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Request failed: ${r.status}`);
  return data;
}

/* ─── Dashboard ─── */
function Dashboard({ onNav, user }) {
  const [data, setData] = React.useState(null);
  const [err, setErr] = React.useState('');

  React.useEffect(() => {
    apiFetch('/api/dashboard').then(setData).catch((e) => setErr(e.message));
  }, []);

  if (err) return <ErrorBlock msg={err} />;
  if (!data) return <Loading />;

  const stats = [
    { label: 'Reservations today',  value: String(data.stats.reservationsToday), sub: 'Tonight & onward',  trend: data.stats.reservationsToday > 0 ? 'up' : 'flat', icon: AI.calendar },
    { label: 'Menu items',          value: String(data.stats.menuItems),         sub: `${data.stats.outOfStock} out of stock`, trend: 'flat', icon: AI.menu },
    { label: 'Active promotions',   value: String(data.stats.activePromos),      sub: `${data.stats.promoRedemptions} redemptions`, trend: 'up', icon: AI.promo },
    { label: 'Notifications sent',  value: String(data.stats.notifsSent),        sub: `Avg ${data.stats.avgOpens} opens`, trend: 'up', icon: AI.bell },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Good evening, {user?.name?.split(' ')[0] || 'there'}</h2>
          <p>{data.stats.reservationsToday > 0 ? `There ${data.stats.reservationsToday === 1 ? 'is' : 'are'} ${data.stats.reservationsToday} reservation${data.stats.reservationsToday === 1 ? '' : 's'} on the books for today.` : 'No reservations on the books for today yet.'}</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--ghost" onClick={() => onNav('notifications')}>
            {AI.bell}<span>Send notification</span>
          </button>
          <button className="btn btn--primary" onClick={() => onNav('menu')}>
            {AI.plus}<span>Add menu item</span>
          </button>
        </div>
      </div>

      <div className="stats">
        {stats.map((s, i) => (
          <div className="stat" key={i}>
            <div className="stat__icon">{s.icon}</div>
            <div className="stat__label">{s.label}</div>
            <div className="stat__value">{s.value}</div>
            <div className="stat__sub">
              <span className={s.trend === 'up' ? 'up' : s.trend === 'down' ? 'down' : ''}>
                {s.trend === 'up' ? '↑' : s.trend === 'down' ? '↓' : '·'}
              </span>
              <span>{s.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card__head">
            <h3 className="card__title">Recent activity</h3>
            <button className="btn btn--ghost btn--sm" onClick={() => onNav('reservations')}>View reservations</button>
          </div>
          {data.activity.length === 0 ? <p style={{ color: 'var(--muted)', fontSize: 13 }}>No recent activity.</p> : null}
          {data.activity.slice(0, 6).map((a) => (
            <div className="activity-item" key={a.id}>
              <div className="activity-item__icon">
                {a.kind === 'reservation' ? AI.calendar :
                 a.kind === 'menu' ? AI.menu :
                 a.kind === 'promo' ? AI.promo :
                 a.kind === 'event' ? AI.flame : AI.bell}
              </div>
              <div className="activity-item__body">
                <div className="activity-item__title" dangerouslySetInnerHTML={{ __html: a.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>') }} />
                <div className="activity-item__time">{a.timeAgo}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card__head">
              <h3 className="card__title">Upcoming events</h3>
              <button className="btn btn--ghost btn--sm" onClick={() => onNav('events')}>Open</button>
            </div>
            {data.upcomingEvents.length === 0 ? <p style={{ color: 'var(--muted)', fontSize: 13 }}>No events scheduled.</p> : null}
            {data.upcomingEvents.map((e) => (
              <div className="activity-item" key={e.id}>
                <div className="activity-item__icon">{AI.calendar}</div>
                <div className="activity-item__body">
                  <div className="activity-item__title">{e.title}</div>
                  <div className="activity-item__time">{e.date} · {e.time} · {e.booked}/{e.capacity} booked</div>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 className="card__title">Tonight's focus</h3>
            <p style={{ color: 'var(--cream-soft)', fontSize: 13, margin: '10px 0 14px' }}>
              {data.lowStock.length ? `${data.lowStock.length} items unavailable — review before service.` : 'Everything is in stock for service.'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data.lowStock.map((n) => (
                <div key={n} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-2)', borderRadius: 6 }}>
                  <span style={{ fontSize: 13, color: 'var(--cream)' }}>{n}</span>
                  <span className="badge badge--warning">Hidden</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Menu manager ─── */
function MenuManager({ toast }) {
  const [items, setItems] = React.useState([]);
  const [cats, setCats] = React.useState([]);
  const [activeCat, setActiveCat] = React.useState(null);
  const [search, setSearch] = React.useState('');
  const [editing, setEditing] = React.useState(null);
  const [confirm, setConfirm] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState('');

  const reload = React.useCallback(async () => {
    try {
      const data = await apiFetch('/api/menu?view=flat');
      setItems(data.items || []);
      setCats(data.categories || []);
      if (!activeCat && data.categories?.length) setActiveCat(data.categories[0].id);
      setLoading(false);
    } catch (e) { setErr(e.message); setLoading(false); }
  }, [activeCat]);

  React.useEffect(() => { reload(); }, []);

  if (loading) return <Loading />;
  if (err) return <ErrorBlock msg={err} />;

  const visible = items.filter((it) =>
    it.category_id === activeCat &&
    (!search || it.name.toLowerCase().includes(search.toLowerCase()) || (it.desc || '').toLowerCase().includes(search.toLowerCase()))
  );
  const counts = {};
  for (const c of cats) counts[c.id] = items.filter((it) => it.category_id === c.id).length;
  const stats = [
    { label: 'Total items',    value: items.length, icon: AI.menu, sub: `${cats.length} categories` },
    { label: 'Hidden',         value: items.filter((it) => !it.available).length, icon: AI.flame, sub: 'Toggle to publish' },
    { label: 'Featured',       value: items.filter((it) => it.featured).length, icon: AI.star, sub: 'Highlighted on site' },
    { label: 'Avg price',      value: avgCfa(items), icon: AI.trending, sub: 'Per item, CFA' },
  ];

  const updateItem = async (id, patch) => {
    try {
      const data = await apiFetch(`/api/menu?id=${encodeURIComponent(id)}`, { method: 'PUT', body: patch });
      setItems((arr) => arr.map((it) => it.id === id ? data.item : it));
    } catch (e) { toast('Could not save: ' + e.message); }
  };
  const removeItem = async (id) => {
    try {
      await apiFetch(`/api/menu?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setItems((arr) => arr.filter((it) => it.id !== id));
      setConfirm(null);
      toast('Item removed');
    } catch (e) { toast('Could not remove: ' + e.message); }
  };
  const saveItem = async (next) => {
    try {
      if (next.__new) {
        const data = await apiFetch('/api/menu', { method: 'POST', body: {
          name: next.name, category_id: next.category_id, group_title: next.group_title || 'Items', group_sub: next.group_sub,
          desc: next.desc, price: typeof next.price === 'number' ? next.price : null, price_text: next.price_text || null,
          available: next.available !== false, featured: !!next.featured,
        }});
        setItems((arr) => [data.item, ...arr]);
        toast('Item added');
      } else {
        const data = await apiFetch(`/api/menu?id=${encodeURIComponent(next.id)}`, { method: 'PUT', body: {
          name: next.name, category_id: next.category_id, group_title: next.group_title, group_sub: next.group_sub,
          desc: next.desc, price: typeof next.price === 'number' ? next.price : null, price_text: next.price_text || null,
          available: next.available !== false, featured: !!next.featured,
        }});
        setItems((arr) => arr.map((it) => it.id === next.id ? data.item : it));
        toast('Saved');
      }
      setEditing(null);
    } catch (e) { toast('Could not save: ' + e.message); }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Menu</h2>
          <p>Add and edit dishes, control availability, mark featured items. Changes show up on the public site immediately.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--ghost" onClick={() => exportCsv(items, 'menu')}>{AI.copy}<span>Export CSV</span></button>
          <button className="btn btn--primary" onClick={() => setEditing({ __new: true, category_id: activeCat, group_title: 'Items', name: '', price: '', desc: '', available: true, featured: false })}>
            {AI.plus}<span>New item</span>
          </button>
        </div>
      </div>

      <div className="stats">
        {stats.map((s, i) => (
          <div className="stat" key={i}>
            <div className="stat__icon">{s.icon}</div>
            <div className="stat__label">{s.label}</div>
            <div className="stat__value">{s.value}</div>
            <div className="stat__sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16 }} className="menu-mgr">
        <div className="card" style={{ padding: 14, alignSelf: 'flex-start' }}>
          <h3 className="card__title" style={{ marginBottom: 12, padding: '0 6px' }}>Categories</h3>
          <ul className="cat-list">
            {cats.map((c) => (
              <li key={c.id} className={c.id === activeCat ? 'is-active' : ''} onClick={() => setActiveCat(c.id)}>
                <span>{c.name}</span>
                <span className="count">{counts[c.id] || 0}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="filterbar">
            <div className="filterbar__search">
              {AI.search}
              <input type="search" placeholder="Search this category…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              {AI.menu}
              <h4>No items here yet</h4>
              <p>Add the first dish in this category.</p>
              <button className="btn btn--primary" style={{ marginTop: 14 }} onClick={() => setEditing({ __new: true, category_id: activeCat, group_title: 'Items', name: '', price: '', desc: '', available: true, featured: false })}>
                {AI.plus}<span>New item</span>
              </button>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th style={{ width: 120 }}>Price</th>
                  <th style={{ width: 100 }}>Status</th>
                  <th style={{ width: 80 }}>Featured</th>
                  <th style={{ width: 110, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((it) => (
                  <tr key={it.id}>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--cream)' }}>{it.name}</div>
                      {it.desc ? <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{it.desc.length > 80 ? it.desc.slice(0, 80) + '…' : it.desc}</div> : null}
                      {it.group_title ? <div style={{ fontSize: 10, color: 'var(--gold)', letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 4 }}>{it.group_title}</div> : null}
                    </td>
                    <td className="price">{it.price_text || cfa(it.price)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Toggle value={it.available} onChange={(v) => { updateItem(it.id, { available: v }); toast(v ? 'Item available' : 'Item hidden'); }} />
                        <span style={{ fontSize: 11, color: it.available ? 'var(--success)' : 'var(--muted)' }}>{it.available ? 'Live' : 'Hidden'}</span>
                      </div>
                    </td>
                    <td>
                      {it.featured ? <span className="badge badge--gold">{AI.star}<span style={{ marginLeft: 4 }}>Featured</span></span> : <span style={{ color: 'var(--muted)', fontSize: 11 }}>—</span>}
                    </td>
                    <td>
                      <div className="actions">
                        <button className="icon-btn" title="Edit" onClick={() => setEditing(it)}>{AI.edit}</button>
                        <button className="icon-btn" title="Delete" onClick={() => setConfirm({ id: it.id, name: it.name })}>{AI.trash}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ItemEditor item={editing} onClose={() => setEditing(null)} onSave={saveItem} cats={cats} />

      <Confirm
        open={!!confirm}
        title="Remove menu item?"
        body={confirm ? `"${confirm.name}" will be hidden from the menu immediately. This can't be undone.` : ''}
        onConfirm={() => removeItem(confirm.id)}
        onCancel={() => setConfirm(null)}
      />

      <style>{`
        @media (max-width: 880px) {
          .menu-mgr { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}

function ItemEditor({ item, onClose, onSave, cats }) {
  const [f, setF] = React.useState(item || {});
  React.useEffect(() => { setF(item || {}); }, [item]);
  if (!item) return null;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  return (
    <Modal
      open
      onClose={onClose}
      title={item.__new ? 'New menu item' : 'Edit item'}
      foot={
        <>
          <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" onClick={() => onSave(f)}>{AI.check}<span>{item.__new ? 'Add to menu' : 'Save changes'}</span></button>
        </>
      }
    >
      <FieldText label="Name" value={f.name || ''} onChange={(v) => set('name', v)} placeholder="e.g. Grilled Tilapia" />
      <FieldSelect
        label="Category"
        value={f.category_id || (cats[0] && cats[0].id) || ''}
        onChange={(v) => set('category_id', v)}
        options={cats.map((c) => ({ value: c.id, label: c.name }))}
      />
      <FieldText label="Group / section heading" value={f.group_title || ''} onChange={(v) => set('group_title', v)} placeholder="e.g. Salads, Grills & Sautés" />
      <div className="field__row">
        <FieldNumber label="Price (frs)" value={typeof f.price === 'number' ? f.price : ''} onChange={(v) => set('price', v)} min={0} step={500} />
        <FieldText label="Or price text" value={f.price_text || ''} onChange={(v) => set('price_text', v)} placeholder="e.g. 4,000 / 6,000 / 12,000 frs" />
      </div>
      <FieldTextarea label="Description" value={f.desc || ''} onChange={(v) => set('desc', v)} placeholder="Optional. Served with…" rows={3} />
      <div className="field__row">
        <label className="field" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 8 }}>
          <Toggle value={!!f.available} onChange={(v) => set('available', v)} />
          <span style={{ fontSize: 13 }}>Available</span>
        </label>
        <label className="field" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 8 }}>
          <Toggle value={!!f.featured} onChange={(v) => set('featured', v)} />
          <span style={{ fontSize: 13 }}>Featured</span>
        </label>
      </div>
    </Modal>
  );
}

/* ─── Events ─── */
function EventsView({ toast }) {
  const [events, setEvents] = React.useState([]);
  const [filter, setFilter] = React.useState('all');
  const [editing, setEditing] = React.useState(null);
  const [confirm, setConfirm] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState('');

  React.useEffect(() => {
    apiFetch('/api/events').then((d) => { setEvents(d.events || []); setLoading(false); }).catch((e) => { setErr(e.message); setLoading(false); });
  }, []);

  if (loading) return <Loading />;
  if (err) return <ErrorBlock msg={err} />;

  const filtered = events.filter((e) => filter === 'all' || e.status === filter);

  const save = async (next) => {
    try {
      if (next.__new) {
        const data = await apiFetch('/api/events', { method: 'POST', body: { title: next.title, date: next.date, time: next.time, capacity: Number(next.capacity), desc: next.desc, status: next.status } });
        setEvents((arr) => [data.event, ...arr]);
        toast('Event created');
      } else {
        const data = await apiFetch(`/api/events?id=${encodeURIComponent(next.id)}`, { method: 'PUT', body: { title: next.title, date: next.date, time: next.time, capacity: Number(next.capacity), booked: Number(next.booked) || 0, desc: next.desc, status: next.status } });
        setEvents((arr) => arr.map((e) => e.id === next.id ? data.event : e));
        toast(next.status === 'published' && events.find((e) => e.id === next.id)?.status !== 'published' ? 'Event published' : 'Event saved');
      }
      setEditing(null);
    } catch (e) { toast('Could not save: ' + e.message); }
  };

  const remove = async (id) => {
    try {
      await apiFetch(`/api/events?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setEvents((arr) => arr.filter((e) => e.id !== id));
      setConfirm(null);
      toast('Event removed');
    } catch (e) { toast('Could not remove: ' + e.message); }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Events</h2>
          <p>Live jazz, tasting menus, and private bookings. Drafts stay hidden — publish to show on the visit page.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--primary" onClick={() => setEditing({ __new: true, title: '', date: '', time: '19:00', capacity: 60, desc: '', status: 'draft' })}>
            {AI.plus}<span>New event</span>
          </button>
        </div>
      </div>

      <div className="subtabs">
        {[['all', 'All'], ['published', 'Published'], ['draft', 'Drafts']].map(([k, l]) => (
          <button key={k} className={`subtab ${filter === k ? 'is-active' : ''}`} onClick={() => setFilter(k)}>
            {l} {k === 'all' ? `(${events.length})` : `(${events.filter(e => e.status === k).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          {AI.event}
          <h4>No events in this view</h4>
          <p>Try a different filter or create one.</p>
        </div>
      ) : (
        <div className="tile-grid">
          {filtered.map((e) => (
            <div className="tile" key={e.id} onClick={() => setEditing(e)}>
              <div className="tile__cover">
                {AI.event}
              </div>
              <div className="tile__body">
                <div className="tile__head">
                  <h4 className="tile__title">{e.title}</h4>
                  <span className={`badge badge--${e.status === 'published' ? 'success' : 'muted'}`}>{e.status}</span>
                </div>
                <div className="tile__meta">
                  <b>{e.date}</b> · {e.time} · {e.booked}/{e.capacity} booked
                </div>
                <p style={{ fontSize: 12, color: 'var(--cream-soft)', margin: '0 0 14px', minHeight: 36 }}>{(e.desc || '').slice(0, 100)}{(e.desc || '').length > 100 ? '…' : ''}</p>
                <div className="tile__row">
                  <span style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {e.capacity > 0 ? Math.round((e.booked / e.capacity) * 100) : 0}% full
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="icon-btn" onClick={(ev) => { ev.stopPropagation(); setEditing(e); }} title="Edit">{AI.edit}</button>
                    <button className="icon-btn" onClick={(ev) => { ev.stopPropagation(); setConfirm({ id: e.id, name: e.title }); }} title="Delete">{AI.trash}</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <EventEditor item={editing} onClose={() => setEditing(null)} onSave={save} />
      <Confirm
        open={!!confirm}
        title="Cancel this event?"
        body={confirm ? `"${confirm.name}" will be removed and any holds cancelled.` : ''}
        onConfirm={() => remove(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}

function EventEditor({ item, onClose, onSave }) {
  const [f, setF] = React.useState(item || {});
  React.useEffect(() => { setF(item || {}); }, [item]);
  if (!item) return null;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  return (
    <Modal
      open onClose={onClose}
      title={item.__new ? 'New event' : 'Edit event'}
      foot={
        <>
          <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
          {!item.__new && f.status !== 'published' ? (
            <button className="btn btn--primary" onClick={() => onSave({ ...f, status: 'published' })}>{AI.check}<span>Publish</span></button>
          ) : null}
          <button className="btn btn--primary" onClick={() => onSave(f)}>{AI.check}<span>{item.__new ? 'Create' : 'Save'}</span></button>
        </>
      }
    >
      <FieldText label="Title" value={f.title || ''} onChange={(v) => set('title', v)} placeholder="e.g. Heritage Jazz Night" />
      <div className="field__row">
        <FieldText label="Date" type="date" value={f.date || ''} onChange={(v) => set('date', v)} />
        <FieldText label="Time" type="time" value={f.time || ''} onChange={(v) => set('time', v)} />
      </div>
      <div className="field__row">
        <FieldNumber label="Capacity" value={typeof f.capacity === 'number' ? f.capacity : ''} onChange={(v) => set('capacity', v)} min={1} step={1} />
        <FieldSelect label="Status" value={f.status || 'draft'} onChange={(v) => set('status', v)} options={[{value:'draft',label:'Draft'},{value:'published',label:'Published'}]} />
      </div>
      <FieldTextarea label="Description" value={f.desc || ''} onChange={(v) => set('desc', v)} rows={4} placeholder="What's on, who's playing, what's being served…" />
    </Modal>
  );
}

/* ─── Promotions ─── */
function PromotionsView({ toast }) {
  const [promos, setPromos] = React.useState([]);
  const [filter, setFilter] = React.useState('all');
  const [editing, setEditing] = React.useState(null);
  const [confirm, setConfirm] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState('');

  React.useEffect(() => {
    apiFetch('/api/promotions').then((d) => { setPromos(d.promotions || []); setLoading(false); }).catch((e) => { setErr(e.message); setLoading(false); });
  }, []);

  if (loading) return <Loading />;
  if (err) return <ErrorBlock msg={err} />;

  const filtered = promos.filter((p) => filter === 'all' || p.status === filter);

  const save = async (next) => {
    try {
      if (next.__new) {
        const data = await apiFetch('/api/promotions', { method: 'POST', body: { title: next.title, code: next.code, discount: Number(next.discount), kind: next.kind, from: next.from, to: next.to, status: next.status, channel: next.channel } });
        setPromos((arr) => [data.promotion, ...arr]);
        toast('Promotion created');
      } else {
        const data = await apiFetch(`/api/promotions?id=${encodeURIComponent(next.id)}`, { method: 'PUT', body: { title: next.title, code: next.code, discount: Number(next.discount), kind: next.kind, from: next.from, to: next.to, status: next.status, channel: next.channel } });
        setPromos((arr) => arr.map((p) => p.id === next.id ? data.promotion : p));
        toast('Promotion saved');
      }
      setEditing(null);
    } catch (e) { toast('Could not save: ' + e.message); }
  };

  const remove = async (id) => {
    try {
      await apiFetch(`/api/promotions?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setPromos((arr) => arr.filter((p) => p.id !== id));
      setConfirm(null);
      toast('Promotion removed');
    } catch (e) { toast('Could not remove: ' + e.message); }
  };

  const dispLabel = (p) => p.kind === 'percent' ? `${p.discount}% off` : p.kind === 'fixed' ? `${cfa(p.discount)} off` : 'Gift / free';

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Promotions</h2>
          <p>Time-bound offers and discount codes. Show on the homepage banner, the app, or send by SMS.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--primary" onClick={() => setEditing({ __new: true, title: '', code: '', discount: 10, kind: 'percent', from: '', to: '', status: 'scheduled', channel: ['site'] })}>
            {AI.plus}<span>New promotion</span>
          </button>
        </div>
      </div>

      <div className="subtabs">
        {[['all','All'],['active','Active'],['scheduled','Scheduled'],['expired','Expired']].map(([k,l]) => (
          <button key={k} className={`subtab ${filter === k ? 'is-active' : ''}`} onClick={() => setFilter(k)}>
            {l} {k === 'all' ? `(${promos.length})` : `(${promos.filter(p => p.status === k).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty">{AI.promo}<h4>No promotions here</h4><p>Try a different filter.</p></div>
      ) : (
        <div className="tile-grid">
          {filtered.map((p) => (
            <div className="tile" key={p.id} onClick={() => setEditing(p)}>
              <div className="tile__cover" style={{ background: 'linear-gradient(135deg, rgba(212,175,106,0.30), rgba(212,175,106,0.05))' }}>
                <div style={{ position: 'relative', textAlign: 'center', color: 'var(--gold)' }}>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 600 }}>{dispLabel(p)}</div>
                  <div style={{ fontSize: 10, letterSpacing: '0.24em', marginTop: 4, color: 'var(--cream-soft)' }}>{p.code}</div>
                </div>
              </div>
              <div className="tile__body">
                <div className="tile__head">
                  <h4 className="tile__title">{p.title}</h4>
                  <span className={`badge badge--${p.status === 'active' ? 'success' : p.status === 'scheduled' ? 'info' : 'muted'}`}>{p.status}</span>
                </div>
                <div className="tile__meta">
                  <b>{p.from}</b> → <b>{p.to}</b>
                </div>
                <div className="tile__row" style={{ marginTop: 12 }}>
                  <span style={{ fontSize: 11, color: 'var(--cream-soft)' }}>
                    {p.redemptions} redemptions · {(p.channel || []).join(' · ')}
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="icon-btn" onClick={(ev) => { ev.stopPropagation(); setEditing(p); }} title="Edit">{AI.edit}</button>
                    <button className="icon-btn" onClick={(ev) => { ev.stopPropagation(); setConfirm({ id: p.id, name: p.title }); }} title="Delete">{AI.trash}</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PromoEditor item={editing} onClose={() => setEditing(null)} onSave={save} />
      <Confirm
        open={!!confirm}
        title="Remove this promotion?"
        body={confirm ? `"${confirm.name}" will stop working immediately. Past redemptions are kept in the report.` : ''}
        onConfirm={() => remove(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}

function PromoEditor({ item, onClose, onSave }) {
  const [f, setF] = React.useState(item || {});
  React.useEffect(() => { setF(item || {}); }, [item]);
  if (!item) return null;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggleChannel = (ch) => {
    const cur = f.channel || [];
    set('channel', cur.includes(ch) ? cur.filter(c => c !== ch) : [...cur, ch]);
  };
  return (
    <Modal
      open onClose={onClose}
      title={item.__new ? 'New promotion' : 'Edit promotion'}
      foot={
        <>
          <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" onClick={() => onSave(f)}>{AI.check}<span>{item.__new ? 'Create' : 'Save'}</span></button>
        </>
      }
    >
      <FieldText label="Title" value={f.title || ''} onChange={(v) => set('title', v)} placeholder="e.g. Weekday Lunch — 15% off" />
      <div className="field__row">
        <FieldText label="Code" value={f.code || ''} onChange={(v) => set('code', v.toUpperCase())} placeholder="LUNCH15" />
        <FieldSelect label="Type" value={f.kind || 'percent'} onChange={(v) => set('kind', v)} options={[{value:'percent',label:'Percent off'},{value:'fixed',label:'Fixed amount off (frs)'},{value:'gift',label:'Gift / free item'}]} />
      </div>
      <FieldNumber label={f.kind === 'percent' ? 'Discount (%)' : f.kind === 'fixed' ? 'Discount (frs)' : 'Value (ignored)'} value={typeof f.discount === 'number' ? f.discount : 0} onChange={(v) => set('discount', v)} min={0} step={f.kind === 'percent' ? 1 : 500} />
      <div className="field__row">
        <FieldText label="Starts" type="date" value={f.from || ''} onChange={(v) => set('from', v)} />
        <FieldText label="Ends" type="date" value={f.to || ''} onChange={(v) => set('to', v)} />
      </div>
      <FieldSelect label="Status" value={f.status || 'scheduled'} onChange={(v) => set('status', v)} options={[{value:'scheduled',label:'Scheduled'},{value:'active',label:'Active'},{value:'expired',label:'Expired'}]} />
      <div className="field">
        <span className="field__label">Channels</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['site','app','sms','email'].map((ch) => {
            const on = (f.channel || []).includes(ch);
            return (
              <button key={ch} type="button" className={`badge ${on ? 'badge--gold' : 'badge--muted'}`} style={{ cursor: 'pointer', textTransform: 'uppercase' }} onClick={() => toggleChannel(ch)}>
                {ch}
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

/* ─── Notifications ─── */
function NotificationsView({ toast }) {
  const [log, setLog] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState('');
  const [draft, setDraft] = React.useState({ title: '', body: '', target: 'all', when: 'now', date: '', time: '' });

  React.useEffect(() => {
    apiFetch('/api/notifications').then((d) => { setLog(d.notifications || []); setLoading(false); }).catch((e) => { setErr(e.message); setLoading(false); });
  }, []);

  if (loading) return <Loading />;
  if (err) return <ErrorBlock msg={err} />;

  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  const send = async () => {
    if (!draft.title || !draft.body) { toast('Add a title and a message'); return; }
    try {
      const data = await apiFetch('/api/notifications', { method: 'POST', body: { title: draft.title, body: draft.body, target: draft.target, when: draft.when, date: draft.date, time: draft.time } });
      setLog((arr) => [data.notification, ...arr]);
      setDraft({ title: '', body: '', target: 'all', when: 'now', date: '', time: '' });
      toast(draft.when === 'now' ? 'Notification sent' : 'Notification scheduled');
    } catch (e) { toast('Could not send: ' + e.message); }
  };

  const stats = [
    { label: 'Total sent',         value: log.length, sub: 'Last 90 days', icon: AI.bell },
    { label: 'Avg opens',          value: log.length ? Math.round(log.reduce((s, n) => s + (n.opens || 0), 0) / log.length) : 0, sub: 'Per notification', icon: AI.eye },
    { label: 'Subscribers',        value: '1,284', sub: '+24 this week', icon: AI.users },
    { label: 'Open rate',          value: '34%', sub: 'Industry avg 18%', icon: AI.trending },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Notifications</h2>
          <p>Send push notifications to members and site subscribers — news, specials, reminders.</p>
        </div>
      </div>

      <div className="stats">
        {stats.map((s, i) => (
          <div className="stat" key={i}>
            <div className="stat__icon">{s.icon}</div>
            <div className="stat__label">{s.label}</div>
            <div className="stat__value">{s.value}</div>
            <div className="stat__sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-equal-2">
        <div className="card">
          <h3 className="card__title" style={{ marginBottom: 16 }}>Compose</h3>
          <FieldText label="Title" value={draft.title} onChange={(v) => set('title', v)} placeholder="Tonight: Live Jazz from 8pm" />
          <FieldTextarea label="Message" value={draft.body} onChange={(v) => set('body', v)} rows={4} placeholder="A short, direct message. Keep under 140 characters." />
          <FieldSelect label="Audience" value={draft.target} onChange={(v) => set('target', v)} options={[
            { value: 'all',     label: 'Everyone' },
            { value: 'members', label: 'Members only' },
            { value: 'recent',  label: 'Recent diners (last 30 days)' },
          ]} />
          <FieldSelect label="When" value={draft.when} onChange={(v) => set('when', v)} options={[
            { value: 'now', label: 'Send now' },
            { value: 'later', label: 'Schedule' },
          ]} />
          {draft.when === 'later' ? (
            <div className="field__row">
              <FieldText label="Date" type="date" value={draft.date} onChange={(v) => set('date', v)} />
              <FieldText label="Time" type="time" value={draft.time} onChange={(v) => set('time', v)} />
            </div>
          ) : null}
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button className="btn btn--ghost" onClick={() => setDraft({ title: '', body: '', target: 'all', when: 'now', date: '', time: '' })}>Clear</button>
            <button className="btn btn--primary" onClick={send}>{AI.bell}<span>{draft.when === 'now' ? 'Send notification' : 'Schedule'}</span></button>
          </div>
        </div>

        <div className="card">
          <h3 className="card__title" style={{ marginBottom: 16 }}>Preview</h3>
          <div className="preview-frame">
            <div className="notif-preview">
              <div className="notif-preview__icon">H</div>
              <div className="notif-preview__body">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="notif-preview__title">{draft.title || 'Your title appears here'}</span>
                  <span className="notif-preview__time">now</span>
                </div>
                <div className="notif-preview__msg">{draft.body || 'Your message appears here.'}</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 16, letterSpacing: '0.06em' }}>
              Audience: <b style={{ color: 'var(--cream)' }}>{draft.target === 'all' ? 'Everyone (1,284)' : draft.target === 'members' ? 'Members (412)' : 'Recent diners (208)'}</b>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card__head">
          <h3 className="card__title">Recent notifications</h3>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Audience</th>
              <th>Sent</th>
              <th style={{ width: 100 }}>Opens</th>
            </tr>
          </thead>
          <tbody>
            {log.map((n) => (
              <tr key={n.id}>
                <td>
                  <div style={{ fontWeight: 500 }}>{n.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{n.body}</div>
                </td>
                <td><span className="badge badge--muted">{n.target}</span></td>
                <td style={{ color: 'var(--cream-soft)', fontSize: 12 }}>{n.sentAt}</td>
                <td className="price">{n.opens}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ─── Reservations ─── */
function ReservationsView({ toast }) {
  const [reservations, setReservations] = React.useState([]);
  const [filter, setFilter] = React.useState('all');
  const [confirm, setConfirm] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState('');

  const reload = React.useCallback(async () => {
    try {
      const d = await apiFetch('/api/reservations');
      setReservations(d.reservations || []);
      setLoading(false);
    } catch (e) { setErr(e.message); setLoading(false); }
  }, []);

  React.useEffect(() => { reload(); }, [reload]);

  if (loading) return <Loading />;
  if (err) return <ErrorBlock msg={err} />;

  const filtered = reservations.filter((r) => filter === 'all' || r.status === filter);

  const updateStatus = async (id, status) => {
    try {
      await apiFetch(`/api/reservations?id=${encodeURIComponent(id)}`, { method: 'PUT', body: { status } });
      setReservations((arr) => arr.map((r) => r.id === id ? { ...r, status } : r));
      toast(`Reservation ${status}`);
    } catch (e) { toast('Could not update: ' + e.message); }
  };

  const remove = async (id) => {
    try {
      await apiFetch(`/api/reservations?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setReservations((arr) => arr.filter((r) => r.id !== id));
      setConfirm(null);
      toast('Reservation removed');
    } catch (e) { toast('Could not remove: ' + e.message); }
  };

  const stats = [
    { label: 'Pending',   value: reservations.filter((r) => r.status === 'pending').length,   icon: AI.calendar, sub: 'Awaiting response' },
    { label: 'Confirmed', value: reservations.filter((r) => r.status === 'confirmed').length, icon: AI.check,    sub: 'Booked on the books' },
    { label: 'Today',     value: reservations.filter((r) => r.date === new Date().toISOString().slice(0, 10)).length, icon: AI.flame, sub: 'Tonight & onward' },
    { label: 'Total',     value: reservations.length, icon: AI.users, sub: 'All time' },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Reservations</h2>
          <p>Tables booked via the public site. Confirm to lock them in, decline to free the slot.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--ghost" onClick={() => exportCsv(reservations, 'reservations')}>{AI.copy}<span>Export CSV</span></button>
          <button className="btn btn--ghost" onClick={reload}>{AI.arrowUp}<span>Refresh</span></button>
        </div>
      </div>

      <div className="stats">
        {stats.map((s, i) => (
          <div className="stat" key={i}>
            <div className="stat__icon">{s.icon}</div>
            <div className="stat__label">{s.label}</div>
            <div className="stat__value">{s.value}</div>
            <div className="stat__sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="subtabs">
        {[['all','All'],['pending','Pending'],['confirmed','Confirmed'],['declined','Declined']].map(([k,l]) => (
          <button key={k} className={`subtab ${filter === k ? 'is-active' : ''}`} onClick={() => setFilter(k)}>
            {l} {k === 'all' ? `(${reservations.length})` : `(${reservations.filter(r => r.status === k).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          {AI.calendar}
          <h4>No reservations in this view</h4>
          <p>When guests book, they'll appear here.</p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Guest</th>
                <th style={{ width: 110 }}>Party</th>
                <th>When</th>
                <th>Contact</th>
                <th style={{ width: 110 }}>Status</th>
                <th style={{ width: 200, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--cream)' }}>{r.name}</div>
                    {r.notes ? <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{r.notes}</div> : null}
                  </td>
                  <td style={{ color: 'var(--cream)' }}>{r.party} {r.party === 1 ? 'guest' : 'guests'}</td>
                  <td>
                    <div style={{ color: 'var(--cream)' }}>{r.date}</div>
                    <div style={{ fontSize: 12, color: 'var(--cream-soft)', marginTop: 2 }}>{r.time}</div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--cream-soft)' }}>
                    {r.phone ? <div>{r.phone}</div> : null}
                    {r.email ? <div>{r.email}</div> : null}
                  </td>
                  <td>
                    <span className={`badge badge--${r.status === 'confirmed' ? 'success' : r.status === 'declined' ? 'muted' : 'info'}`}>{r.status}</span>
                  </td>
                  <td>
                    <div className="actions">
                      {r.status !== 'confirmed' ? <button className="icon-btn" title="Confirm" onClick={() => updateStatus(r.id, 'confirmed')}>{AI.check}</button> : null}
                      {r.status !== 'declined' ? <button className="icon-btn" title="Decline" onClick={() => updateStatus(r.id, 'declined')}>{AI.arrowDown}</button> : null}
                      <button className="icon-btn" title="Delete" onClick={() => setConfirm({ id: r.id, name: r.name })}>{AI.trash}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Confirm
        open={!!confirm}
        title="Remove this reservation?"
        body={confirm ? `"${confirm.name}"'s reservation will be removed. This can't be undone.` : ''}
        onConfirm={() => remove(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}

/* ─── Settings ─── */
function SettingsView({ toast }) {
  const [info, setInfo] = React.useState(null);
  const [hours, setHours] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    apiFetch('/api/settings').then((d) => {
      setInfo(d.settings.house || {});
      setHours(d.settings.hours || {});
      setLoading(false);
    }).catch((e) => { setErr(e.message); setLoading(false); });
  }, []);

  if (loading) return <Loading />;
  if (err) return <ErrorBlock msg={err} />;

  const set = (k, v) => setInfo((p) => ({ ...p, [k]: v }));
  const sh = (k, v) => setHours((p) => ({ ...p, [k]: v }));

  const save = async () => {
    setBusy(true);
    try {
      await apiFetch('/api/settings', { method: 'PUT', body: { house: info, hours } });
      toast('Settings saved');
    } catch (e) { toast('Could not save: ' + e.message); }
    setBusy(false);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Settings</h2>
          <p>The information that appears across the public site and the booking pages.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--primary" disabled={busy} onClick={save}>{AI.check}<span>{busy ? 'Saving…' : 'Save changes'}</span></button>
        </div>
      </div>

      <div className="grid-equal-2">
        <div className="card">
          <h3 className="card__title" style={{ marginBottom: 16 }}>House</h3>
          <FieldText label="Restaurant name" value={info.name || ''} onChange={(v) => set('name', v)} />
          <FieldText label="Street / area" value={info.address || ''} onChange={(v) => set('address', v)} />
          <FieldText label="Region" value={info.region || ''} onChange={(v) => set('region', v)} />
          <div className="field__row">
            <FieldText label="Phone" value={info.phone || ''} onChange={(v) => set('phone', v)} />
            <FieldText label="Email" type="email" value={info.email || ''} onChange={(v) => set('email', v)} />
          </div>
          <div className="field__row">
            <FieldText label="Instagram" value={info.instagram || ''} onChange={(v) => set('instagram', v)} />
            <FieldText label="Facebook" value={info.facebook || ''} onChange={(v) => set('facebook', v)} />
          </div>
        </div>

        <div className="card">
          <h3 className="card__title" style={{ marginBottom: 16 }}>Opening hours</h3>
          {[['mon','Monday'],['tue','Tuesday'],['wed','Wednesday'],['thu','Thursday'],['fri','Friday'],['sat','Saturday'],['sun','Sunday']].map(([k,l]) => (
            <div key={k} className="field__row" style={{ gridTemplateColumns: '120px 1fr', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>{l}</div>
              <input className="field__input" value={hours[k] || ''} onChange={(e) => sh(k, e.target.value)} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ─── Shared bits ─── */
function Loading() {
  return (
    <div style={{ padding: 120, textAlign: 'center', color: 'var(--cream-soft)' }}>
      <div style={{ fontSize: 12, letterSpacing: '0.32em', textTransform: 'uppercase', color: 'var(--gold)' }}>Loading…</div>
    </div>
  );
}

function ErrorBlock({ msg }) {
  return (
    <div style={{ padding: 40, textAlign: 'center', color: '#e88c8c', background: 'rgba(198,74,74,0.10)', border: '1px solid rgba(198,74,74,0.4)', borderRadius: 4 }}>
      <strong style={{ color: '#e88c8c' }}>Something went wrong:</strong> {msg}
    </div>
  );
}

function avgCfa(items) {
  const priced = items.filter((i) => typeof i.price === 'number');
  if (!priced.length) return '—';
  const avg = Math.round(priced.reduce((s, i) => s + i.price, 0) / priced.length);
  return cfa(avg);
}

function exportCsv(rows, name) {
  if (!rows || !rows.length) return;
  const keys = Object.keys(rows[0]).filter((k) => typeof rows[0][k] !== 'object');
  const lines = [keys.join(',')];
  for (const r of rows) {
    lines.push(keys.map((k) => {
      const v = r[k];
      const s = v == null ? '' : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(','));
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `pure-heritage-${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

Object.assign(window, { Dashboard, MenuManager, EventsView, PromotionsView, NotificationsView, ReservationsView, SettingsView });
