// Deal Ledger — HTML builders. Pure functions: data in, HTML string out.
// No network access, no external assets; every image on the site is an inline SVG.

import { SIGNAL, pct, saved, score, usd, fmtChecked, esc } from "./score.js";

const BADGE_MARK = {
  "new-low": "★ ",
  good: "✓ ",
  routine: "• ",
  inflated: "⚠ ",
};

export function badge(d) {
  const s = SIGNAL[d.signal];
  return `<span class="badge badge-${d.signal}">${BADGE_MARK[d.signal]}${s.label}</span>`;
}

function compareStrip(d) {
  if (!d.compare || d.compare.length < 2) return "";
  const best = d.compare.reduce((a, b) => (b.price < a.price ? b : a));
  const others = d.compare
    .filter((c) => c.store !== d.store)
    .map((c) => `${esc(c.store)} ${usd(c.price)}`)
    .join(" · ");
  return `<div class="card-compare">Also at ${others} — cheapest: <b>${esc(best.store)} ${usd(best.price)}</b></div>`;
}

export function card(d) {
  const sc = score(d);
  const term = d.term ? `<div class="card-term">${esc(d.term)}</div>` : "";
  return `<article class="card">
  <div class="card-top">${badge(d)}<span class="card-cat">${esc(d.category)}</span></div>
  <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
  <div class="card-store">${esc(d.store)}${term}</div>
  <div class="card-price"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">-${pct(d)}%</span></div>
  <div class="card-save">You save ${usd(saved(d))}</div>
  <div class="score"><span class="score-num">${sc}</span><span class="score-bar"><i style="width:${sc}%"></i></span><span class="score-label">Deal score</span></div>
  <p class="evidence">${esc(d.evidence)}</p>
  ${compareStrip(d)}
  <div class="card-foot"><a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">See at ${esc(d.store)} ↗</a><a class="detail-link" href="#/deal/${d.id}">Why this score →</a></div>
</article>`;
}

// Price-evidence chart: an inline SVG. Two bars (usual vs sale) and, when the
// sources gave a street/reference price, a dashed marker for it.
export function chart(d) {
  const x0 = 132;
  const wMax = 392;
  const wSale = Math.max(6, Math.round((wMax * d.price) / d.was));
  let street = "";
  if (d.street) {
    const x = x0 + Math.round((wMax * d.street.price) / d.was);
    street = `<line x1="${x}" y1="18" x2="${x}" y2="138" stroke="#166534" stroke-width="2" stroke-dasharray="5 4" />
      <text x="${x + 6}" y="30" class="chart-street">${esc(d.street.label)}: ${usd(d.street.price)}</text>`;
  }
  return `<svg class="chart" viewBox="0 0 560 168" role="img" aria-label="Price evidence chart for ${esc(d.title)}">
  <text x="0" y="52" class="chart-label">Usual</text>
  <rect x="${x0}" y="34" width="${wMax}" height="26" rx="3" fill="#ddd5c6" />
  <text x="${x0 + wMax - 8}" y="52" class="chart-value" text-anchor="end">${usd(d.was)}</text>
  <text x="0" y="107" class="chart-label">Sale</text>
  <rect x="${x0}" y="89" width="${wSale}" height="26" rx="3" fill="#b3401f" />
  <text x="${x0 + wSale + 8}" y="107" class="chart-value chart-value-sale">${usd(d.price)}</text>
  ${street}
  <text x="0" y="158" class="chart-note">You save ${usd(saved(d))} — ${pct(d)}% off the usual price.</text>
</svg>`;
}

function compareTable(d) {
  if (!d.compare || d.compare.length < 2) return "";
  const best = d.compare.reduce((a, b) => (b.price < a.price ? b : a));
  const rows = d.compare
    .map(
      (c) =>
        `<tr><td>${esc(c.store)}</td><td class="${c.store === best.store ? "best" : ""}">${usd(c.price)}</td><td><a href="${esc(c.url)}" target="_blank" rel="noopener">Search ${esc(c.store)} ↗</a></td></tr>`
    )
    .join("");
  return `<section class="detail-section"><h2>Same model, other stores</h2>
  <table class="compare-table"><thead><tr><th>Store</th><th>Price</th><th>Link</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="muted">Cheapest: <b>${esc(best.store)} ${usd(best.price)}</b>. Prices were read on Nov 28, 2026; the store page is the final word.</p></section>`;
}

export function detail(d) {
  const s = SIGNAL[d.signal];
  const note = d.note ? `<p class="detail-note">${esc(d.note)}</p>` : "";
  const term = d.term ? `<p class="detail-term">Price covers: ${esc(d.term)}</p>` : "";
  return `<div class="detail">
  <a class="back" href="#/">← All deals</a>
  <div class="detail-head">
    <div>${badge(d)}</div>
    <h1>${esc(d.title)}</h1>
    <div class="detail-meta">${esc(d.store)} · ${esc(d.category)}</div>
  </div>
  <div class="detail-price"><span class="price-big">${usd(d.price)}</span><s class="was-big">${usd(d.was)}</s><span class="pct-big">-${pct(d)}%</span></div>
  <div class="card-save">You save ${usd(saved(d))} · Deal score <b>${score(d)}</b> / 100</div>
  ${term}${note}
  <div class="signal-box signal-${d.signal}"><b>${s.label}.</b> ${esc(s.blurb)} ${esc(d.evidence)}</div>
  <section class="detail-section"><h2>Price evidence</h2>${chart(d)}</section>
  ${compareTable(d)}
  <section class="detail-section"><h2>Where this was checked</h2>
  <p>Source: ${esc(d.source)}. Checked ${fmtChecked(d.checked)}.</p>
  <p class="muted">Prices are a snapshot from Nov 28, 2026 and can change or sell out. The store link below is the final word.</p>
  <p><a class="btn btn-big" href="${esc(d.url)}" target="_blank" rel="noopener">See at ${esc(d.store)} ↗</a></p></section>
  <p><a href="#/method">How the deal score is calculated →</a></p>
</div>`;
}

const COMPARE_STORES = ["Amazon", "Best Buy", "Walmart", "Target", "Newegg"];

export function comparePage(models) {
  const rows = models
    .map((d) => {
      const best = d.compare.reduce((a, b) => (b.price < a.price ? b : a));
      const cells = COMPARE_STORES.map((st) => {
        const c = d.compare.find((x) => x.store === st);
        if (!c) return `<td class="na">—</td>`;
        const cls = c.store === best.store ? ' class="best"' : "";
        return `<td${cls}>${usd(c.price)}</td>`;
      }).join("");
      return `<tr><td><a href="#/deal/${d.id}">${esc(d.title)}</a><br><span class="muted">${esc(d.store)} list ${usd(d.was)}</span></td>${cells}<td class="best">${esc(best.store)} ${usd(best.price)}</td></tr>`;
    })
    .join("");
  const head = COMPARE_STORES.map((st) => `<th>${st}</th>`).join("");
  return `<div class="compare-page">
  <h1>Cross-store comparison</h1>
  <p>${models.length} models checked at 2–3 stores each on Nov 28, 2026. The cheapest price in each row is highlighted. Store links are on each deal's page.</p>
  <div class="table-wrap"><table class="compare-table matrix"><thead><tr><th>Model</th>${head}<th>Cheapest</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="muted">A dash means that store was not checked for that model. Prices are a Nov 28 snapshot; the store page is the final word.</p>
</div>`;
}

export function methodPage() {
  return `<div class="method-page">
  <h1>How Deal Ledger scores a deal</h1>
  <p>Every deal on this site was found and checked on Nov 28, 2026. The sale price was read in a deals source that names the store, and the usual price is the store's own list price shown by the same source. Nothing here is a guess.</p>
  <h2>Deal score (0–100)</h2>
  <p><code>score = round(0.55 × discount% + 0.45 × signal score)</code></p>
  <p>The signal score is: new low 100, good price 78, routine sale 48, inflated 22. A big discount measured against a list price nobody paid should not outrank a smaller, real discount — that is what the signal half of the formula does.</p>
  <h2>The four signals</h2>
  <ul>
    <li><b>NEW LOW</b> — the lowest price the sources have tracked for that item.</li>
    <li><b>GOOD PRICE</b> — a strong price, not the cheapest ever.</li>
    <li><b>ROUTINE SALE</b> — a normal sale price. Fine to buy, nothing special.</li>
    <li><b>INFLATED</b> — the headline discount is measured against a list price shoppers rarely paid. The evidence on the deal page says what the real street price was.</li>
  </ul>
  <h2>What "checked" means</h2>
  <p>Each deal page names the source and the exact check time. Store links go to the store's own search for the product, because a direct product link can rot or redirect to a different seller. Prices change and stock runs out — the store page is the final word.</p>
  <p><a href="#/">← Back to the deals</a></p>
</div>`;
}
