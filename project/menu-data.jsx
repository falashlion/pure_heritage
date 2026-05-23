// Pure Heritage — menu data loader.
// Fetches the live menu from /api/menu and writes it to window.PH_FOOD / window.PH_BEV.
// Components that need menu data should await window.PH_READY.

window.PH_FOOD = window.PH_FOOD || [];
window.PH_BEV  = window.PH_BEV  || {};

window.PH_READY = (async function loadMenu() {
  try {
    const r = await fetch('/api/menu', { credentials: 'same-origin' });
    if (!r.ok) throw new Error('menu fetch failed: ' + r.status);
    const data = await r.json();
    if (!data.ok) throw new Error('menu fetch returned !ok');
    window.PH_FOOD = data.food || [];
    window.PH_BEV  = data.beverages || {};
    window.dispatchEvent(new CustomEvent('ph:menu-ready', { detail: { food: window.PH_FOOD, beverages: window.PH_BEV } }));
    return { food: window.PH_FOOD, beverages: window.PH_BEV };
  } catch (err) {
    console.error('[ph] could not load menu:', err);
    window.PH_FOOD = [];
    window.PH_BEV  = {};
    window.dispatchEvent(new CustomEvent('ph:menu-ready', { detail: { food: [], beverages: {}, error: String(err) } }));
    return { food: [], beverages: {}, error: err };
  }
})();

window.usePhMenu = function usePhMenu() {
  const [state, setState] = React.useState({ food: window.PH_FOOD, beverages: window.PH_BEV, loading: !(window.PH_FOOD && window.PH_FOOD.length) });
  React.useEffect(() => {
    let cancelled = false;
    window.PH_READY.then((data) => {
      if (cancelled) return;
      setState({ food: data.food || [], beverages: data.beverages || {}, loading: false });
    });
    const onReady = (e) => { if (!cancelled) setState({ food: e.detail.food, beverages: e.detail.beverages, loading: false }); };
    window.addEventListener('ph:menu-ready', onReady);
    return () => { cancelled = true; window.removeEventListener('ph:menu-ready', onReady); };
  }, []);
  return state;
};
