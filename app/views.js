// HTML for the deal board, built from the deal data. Every value is escaped before it goes
// into the page. Product art is original inline SVG drawn here per category — no store
// images, no hotlinks, nothing fetched from another origin.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;
export const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

// Verdict: is this actually a deal? Based on the discount and on whether a source
// called it a lowest / record-low price. The evidence note on each deal backs it up.
export function verdict(d) {
  const pct = percentOff(d);
  if (d.low) return { label: 'REAL DEAL · LOWEST PRICE', cls: 'v-low', short: 'Lowest price' };
  if (pct >= 50) return { label: 'REAL DEAL · DEEP CUT', cls: 'v-deep', short: 'Deep cut' };
  if (pct >= 30) return { label: 'REAL DEAL', cls: 'v-real', short: 'Real deal' };
  if (pct >= 20) return { label: 'SOLID DEAL', cls: 'v-solid', short: 'Solid deal' };
  if (pct >= 10) return { label: 'FAIR DEAL', cls: 'v-fair', short: 'Fair deal' };
  return { label: 'ROUTINE SALE', cls: 'v-routine', short: 'Routine sale' };
}

// Original category art: simple geometric SVG marks, one per category, drawn in code.
const ICONS = {
  Audio:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 40v-8a20 20 0 0 1 40 0v8" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><rect x="8" y="38" width="12" height="18" rx="5" fill="currentColor"/><rect x="44" y="38" width="12" height="18" rx="5" fill="currentColor"/></svg>',
  TVs:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="10" width="52" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 18h36M14 26h24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M26 46h12M32 46v8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
  Computing:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="12" width="44" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><path d="M4 50h56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M18 22h20M18 29h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  Gaming:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 20h28a12 12 0 0 1 11 17l-3 9a6 6 0 0 1-10 2l-3-4H23l-3 4a6 6 0 0 1-10-2l-3-9A12 12 0 0 1 18 20Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M22 28v8M18 32h8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="29" r="2.6" fill="currentColor"/><circle cx="48" cy="35" r="2.6" fill="currentColor"/></svg>',
  'Home & Kitchen':
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 24h36l-4 26a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5l-4-26Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M10 24h44" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M24 14c0-4 8-4 8-8M38 14c0-4 8-4 8-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  Toys:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="34" width="20" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><rect x="36" y="34" width="20" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><rect x="22" y="10" width="20" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><path d="M27 20h10M32 15v10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  'Fashion & Beauty':
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8 14 18l6 10-4 26h32l-4-26 6-10L32 8Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M26 22h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
};

const TILE_COLORS = {
  Audio: 'tile-a',
  TVs: 'tile-b',
  Computing: 'tile-c',
  Gaming: 'tile-d',
  'Home & Kitchen': 'tile-e',
  Toys: 'tile-f',
  'Fashion & Beauty': 'tile-g',
};

export function tile(d) {
  return `<div class="tile ${TILE_COLORS[d.category] || 'tile-a'}" aria-hidden="true">${ICONS[d.category] || ICONS.Audio}<span class="tile-cat">${escape(d.category)}</span></div>`;
}

export function card(d) {
  const v = verdict(d);
  return `<article class="card" data-id="${escape(d.id)}">
  ${tile(d)}
  <div class="card-body">
    <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    <div class="price-row"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="off">−${percentOff(d)}%</span></div>
    <p class="save">You save ${usd(saved(d))}</p>
    <p><span class="verdict ${v.cls}">${v.label}</span></p>
    <p class="note">${escape(d.note)}</p>
    <p class="checked">Checked ${day(d.checked)}</p>
    <p class="card-actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
    <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
  </div>
</article>`;
}

export function rows(list) {
  if (list.length === 0) {
    return '<li class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</li>';
  }
  return list.map((d) => `<li>${card(d)}</li>`).join('');
}

export function detail(d) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  ${tile(d)}
  <div class="detail-body">
    <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
    <h1>${escape(d.title)}</h1>
    <div class="price-row big"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="off">−${percentOff(d)}%</span></div>
    <p class="save">You save ${usd(saved(d))} — ${percentOff(d)}% off the usual price.</p>
    <p><span class="verdict ${v.cls}">${v.label}</span></p>
    <h2>Why this verdict</h2>
    <p>${escape(d.note)}</p>
    <dl>
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd>${usd(d.price)}</dd>
      <dt>Usual price</dt><dd>${usd(d.was)}</dd>
      <dt>Discount</dt><dd>${percentOff(d)}% (${usd(saved(d))} saved)</dd>
      <dt>Price checked</dt><dd>${day(d.checked)}</dd>
      <dt>Read in</dt><dd>${escape(d.source)}</dd>
    </dl>
    <p><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} ↗</a></p>
    <p class="fine">The link opens the product search at ${escape(d.store)}. Prices change fast on Black Friday weekend — the store’s page is the final word.</p>
  </div>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
