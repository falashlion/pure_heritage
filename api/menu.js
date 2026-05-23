const { URL } = require('url');
const { read, mutate, newId, logActivity } = require('./_lib/db');
const { readJsonBody, requireAdmin, method, applyDefaults } = require('./_lib/guard');

function buildTree(food, categories) {
  return categories.map((cat) => {
    const items = food.filter((i) => i.category_id === cat.id).sort((a, b) => a.sort_order - b.sort_order);
    if (cat.isPlatter) {
      return {
        id: cat.id, name: cat.name, sub: cat.sub, isPlatter: true,
        items: items.map((it) => ({
          id: it.id, n: it.platter_n, title: it.platter_title || it.name, price: it.price, contents: it.desc, available: it.available, featured: it.featured,
        })),
      };
    }
    const groupMap = new Map();
    for (const it of items) {
      const key = it.group_title || 'Items';
      if (!groupMap.has(key)) groupMap.set(key, { title: key, sub: it.group_sub || null, items: [] });
      groupMap.get(key).items.push({ id: it.id, name: it.name, desc: it.desc, price: it.price, priceText: it.price_text, available: it.available, featured: it.featured });
    }
    return { id: cat.id, name: cat.name, sub: cat.sub, groups: Array.from(groupMap.values()) };
  });
}

module.exports = async function handler(req, res) {
  applyDefaults(res);
  const m = method(req);
  const url = new URL(req.url, `http://${req.headers.host}`);
  const id = url.searchParams.get('id');
  const view = url.searchParams.get('view');

  if (m === 'GET') {
    const db = await read();
    if (view === 'flat') return res.status(200).json({ ok: true, items: db.food, categories: db.food_categories || [] });
    if (view === 'beverages') return res.status(200).json({ ok: true, beverages: db.beverages });
    const tree = buildTree(db.food, db.food_categories || []);
    const onlyAvailable = url.searchParams.get('available') === '1';
    const filtered = onlyAvailable
      ? tree.map((cat) => cat.isPlatter
          ? { ...cat, items: cat.items.filter((i) => i.available !== false) }
          : { ...cat, groups: cat.groups.map((g) => ({ ...g, items: g.items.filter((i) => i.available !== false) })).filter((g) => g.items.length) }
        ).filter((cat) => (cat.isPlatter ? cat.items.length : cat.groups.length))
      : tree;
    return res.status(200).json({ ok: true, food: filtered, beverages: db.beverages });
  }

  if (!requireAdmin(req, res)) return;

  if (m === 'POST') {
    const body = await readJsonBody(req);
    if (!body.name || !body.category_id) return res.status(400).json({ ok: false, error: 'name and category_id required' });
    const result = await mutate((db) => {
      const next = {
        id: newId('m'),
        category_id: body.category_id,
        category_name: (db.food_categories || []).find((c) => c.id === body.category_id)?.name || body.category_id,
        group_title: body.group_title || 'Items',
        group_sub: body.group_sub || null,
        is_platter: !!body.is_platter,
        platter_n: body.platter_n || null,
        platter_title: body.platter_title || null,
        name: body.name,
        desc: body.desc || null,
        price: typeof body.price === 'number' ? body.price : null,
        price_text: body.price_text || null,
        available: body.available !== false,
        featured: !!body.featured,
        sort_order: (db.food.length ? Math.max(...db.food.map((i) => i.sort_order || 0)) : 0) + 1,
      };
      db.food.unshift(next);
      logActivity(db, 'menu', `**Item added** — ${next.name}`);
      return next;
    });
    return res.status(201).json({ ok: true, item: result });
  }

  if (m === 'PUT' || m === 'PATCH') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const body = await readJsonBody(req);
    const result = await mutate((db) => {
      const idx = db.food.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      const before = { ...db.food[idx] };
      const allowed = ['name', 'category_id', 'group_title', 'group_sub', 'desc', 'price', 'price_text', 'available', 'featured', 'platter_n', 'platter_title'];
      for (const k of allowed) if (k in body) db.food[idx][k] = body[k];
      if ('category_id' in body) db.food[idx].category_name = (db.food_categories || []).find((c) => c.id === body.category_id)?.name || body.category_id;
      if ('available' in body && before.available !== body.available) {
        logActivity(db, 'menu', `**Item ${body.available ? 'available' : 'hidden'}** — ${db.food[idx].name}`);
      } else {
        logActivity(db, 'menu', `**Item updated** — ${db.food[idx].name}`);
      }
      return db.food[idx];
    });
    if (!result) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true, item: result });
  }

  if (m === 'DELETE') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const removed = await mutate((db) => {
      const idx = db.food.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      const [r] = db.food.splice(idx, 1);
      logActivity(db, 'menu', `**Item removed** — ${r.name}`);
      return r;
    });
    if (!removed) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
