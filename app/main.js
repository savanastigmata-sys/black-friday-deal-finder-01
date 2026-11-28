// The deal finder: hash routes (#/ list, #/deal/<id> detail), live search, category chips,
// store + minimum-discount filters, a "real deals only" toggle and sorting. Everything runs
// from the data in data.js — no network request, no fetch, no external load.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals, CATEGORIES, STORES, CHECKED_NOTE } from './data.js';
import { card, rows, detail, missing, percentOff, saved, usd, verdict } from './views.js';

const app = document.getElementById('app');

const state = {
  q: '',
  category: 'All',
  store: 'All',
  minOff: 0,
  realOnly: false,
  sort: 'pct',
};

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (state.realOnly) {
      const v = verdict(d);
      if (v.cls !== 'v-low' && v.cls !== 'v-deep' && v.cls !== 'v-real') return false;
    }
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  switch (state.sort) {
    case 'pct': list = [...list].sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a)); break;
    case 'saved': list = [...list].sort((a, b) => saved(b) - saved(a)); break;
    case 'price-asc': list = [...list].sort((a, b) => a.price - b.price); break;
    case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break;
    case 'az': list = [...list].sort((a, b) => a.title.localeCompare(b.title)); break;
  }
  return list;
}

function stats() {
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const avgOff = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
  const realCount = deals.filter((d) => ['v-low', 'v-deep', 'v-real'].includes(verdict(d).cls)).length;
  const best = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
  return { totalSaved, avgOff, realCount, best };
}

function board() {
  const s = stats();
  const chips = ['All', ...CATEGORIES]
    .map((c) => `<button type="button" class="chip${state.category === c ? ' on' : ''}" data-cat="${c}">${c}</button>`)
    .join('');
  const storeOpts = ['All', ...STORES].map((st) => `<option${state.store === st ? ' selected' : ''}>${st}</option>`).join('');
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY · CYBER MONDAY · 27–30 NOV 2026</p>
  <h1>Real Black Friday deals, checked by hand.</h1>
  <p class="lede">Every deal below was read from a named deals source on Black Friday weekend, with its store, sale price, usual price and check time. No inflated “was” prices, no mystery links — and a verdict on each one that says whether it is actually a deal.</p>
  <div class="stats">
    <div><strong>${deals.length}</strong><span>verified deals</span></div>
    <div><strong>${STORES.length}</strong><span>stores checked</span></div>
    <div><strong>${s.realCount}</strong><span>real deals</span></div>
    <div><strong>${s.avgOff}%</strong><span>average discount</span></div>
    <div><strong>${usd(s.totalSaved)}</strong><span>total savings</span></div>
  </div>
  <p class="best">Deepest cut right now: <a href="#/deal/${s.best.id}">${s.best.title}</a> — ${percentOff(s.best)}% off at ${s.best.store} (${usd(s.best.price)}, was ${usd(s.best.was)}).</p>
</section>
<section class="controls" aria-label="Search and filter deals">
  <label class="search">Search deals <input id="q" type="search" placeholder="Try “AirPods”, “TV”, “LEGO”…" value="${state.q.replace(/"/g, '&quot;')}"></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="filters">
    <label>Store <select id="store">${storeOpts}</select></label>
    <label>Min. discount <select id="minoff">
      ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${state.minOff === n ? ' selected' : ''}>${n === 0 ? 'Any' : n + '% off or more'}</option>`).join('')}
    </select></label>
    <label>Sort by <select id="sort">
      <option value="pct"${state.sort === 'pct' ? ' selected' : ''}>Biggest % off</option>
      <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Most dollars saved</option>
      <option value="price-asc"${state.sort === 'price-asc' ? ' selected' : ''}>Lowest price</option>
      <option value="price-desc"${state.sort === 'price-desc' ? ' selected' : ''}>Highest price</option>
      <option value="az"${state.sort === 'az' ? ' selected' : ''}>A–Z</option>
    </select></label>
    <label class="toggle"><input id="realonly" type="checkbox"${state.realOnly ? ' checked' : ''}> Real deals only</label>
    <button type="button" id="clear" class="btn ghost">Clear all</button>
  </div>
</section>
<p class="count" id="count" aria-live="polite"></p>
<ul class="deals" id="deal-list"></ul>
<section class="how">
  <h2>How a deal earns its badge</h2>
  <ul>
    <li><span class="verdict v-low">REAL DEAL · LOWEST PRICE</span> — a source calls it the lowest / record-low price of the year.</li>
    <li><span class="verdict v-deep">REAL DEAL · DEEP CUT</span> — 50% or more off the usual price.</li>
    <li><span class="verdict v-real">REAL DEAL</span> — 30–49% off.</li>
    <li><span class="verdict v-solid">SOLID DEAL</span> — 20–29% off.</li>
    <li><span class="verdict v-fair">FAIR DEAL</span> — 10–19% off.</li>
    <li><span class="verdict v-routine">ROUTINE SALE</span> — under 10% off: real, but barely a deal.</li>
  </ul>
  <p>${CHECKED_NOTE}</p>
  <p>Sources used: The Shortcut’s live Black Friday tracker, Benzinga / TradingView, Popular Science’s Amazon deals, Wirecutter, Tech Research Online, Bee Bulletin’s Best Buy ad table, Houston News Network’s ad scans, Yahoo Shopping’s live blog, Good Housekeeping’s T-12 list, and The World Data’s deal table. Each deal names its source on its detail page.</p>
</section>`;
}

function renderList() {
  const list = applyFilters();
  const el = document.getElementById('deal-list');
  if (el) el.innerHTML = rows(list);
  const count = document.getElementById('count');
  if (count) {
    count.textContent = `Showing ${list.length} of ${deals.length} deals${state.q ? ` for “${state.q}”` : ''}${state.category !== 'All' ? ` · ${state.category}` : ''}${state.store !== 'All' ? ` · ${state.store}` : ''}${state.minOff ? ` · ${state.minOff}%+ off` : ''}${state.realOnly ? ' · real deals only' : ''}.`;
  }
}

function wireControls() {
  const q = document.getElementById('q');
  if (q) q.addEventListener('input', () => { state.q = q.value; renderList(); });
  document.querySelectorAll('.chip').forEach((b) => {
    b.addEventListener('click', () => {
      state.category = b.dataset.cat;
      document.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b));
      renderList();
    });
  });
  const store = document.getElementById('store');
  if (store) store.addEventListener('change', () => { state.store = store.value; renderList(); });
  const minoff = document.getElementById('minoff');
  if (minoff) minoff.addEventListener('change', () => { state.minOff = Number(minoff.value); renderList(); });
  const sort = document.getElementById('sort');
  if (sort) sort.addEventListener('change', () => { state.sort = sort.value; renderList(); });
  const realonly = document.getElementById('realonly');
  if (realonly) realonly.addEventListener('change', () => { state.realOnly = realonly.checked; renderList(); });
  const clear = document.getElementById('clear');
  if (clear) {
    clear.addEventListener('click', () => {
      Object.assign(state, { q: '', category: 'All', store: 'All', minOff: 0, realOnly: false, sort: 'pct' });
      render();
    });
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Real Black Friday Deals`;
    app.innerHTML = found ? detail(found) : missing();
  } else {
    document.title = 'Real Black Friday Deals — checked by hand';
    app.innerHTML = board();
    wireControls();
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
