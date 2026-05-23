const { read } = require('./_lib/db');
const { requireAdmin, method, applyDefaults } = require('./_lib/guard');

function timeAgo(iso) {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms < 60 * 1000) return 'just now';
  if (ms < 60 * 60 * 1000) return `${Math.floor(ms / 60 / 1000)} minutes ago`;
  if (ms < 24 * 60 * 60 * 1000) return `${Math.floor(ms / 60 / 60 / 1000)} hours ago`;
  const d = Math.floor(ms / 24 / 60 / 60 / 1000);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
}

module.exports = async function handler(req, res) {
  applyDefaults(res);
  if (method(req) !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  if (!requireAdmin(req, res)) return;

  const db = await read();
  const today = new Date().toISOString().slice(0, 10);
  const reservations = db.reservations || [];
  const reservationsToday = reservations.filter((r) => r.date === today).length;
  const menuItems = (db.food || []).length;
  const outOfStock = (db.food || []).filter((i) => !i.available).length;
  const lowStock = (db.food || []).filter((i) => !i.available).slice(0, 3).map((i) => i.name);
  const activePromos = (db.promotions || []).filter((p) => p.status === 'active');
  const promoRedemptions = activePromos.reduce((s, p) => s + (p.redemptions || 0), 0);
  const notifs = db.notifications || [];
  const avgOpens = notifs.length ? Math.round(notifs.reduce((s, n) => s + (n.opens || 0), 0) / notifs.length) : 0;
  const upcomingEvents = (db.events || []).filter((e) => e.status === 'published' && e.date >= today).slice(0, 3);
  const activity = (db.activity || []).slice(0, 20).map((a) => ({ ...a, timeAgo: timeAgo(a.at) }));

  return res.status(200).json({
    ok: true,
    stats: {
      reservationsToday,
      menuItems,
      outOfStock,
      activePromos: activePromos.length,
      promoRedemptions,
      notifsSent: notifs.length,
      avgOpens,
    },
    lowStock,
    activity,
    upcomingEvents,
  });
};
