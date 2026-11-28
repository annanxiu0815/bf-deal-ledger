// Deal Ledger — app entry. Hash router, search, filters, sorting, rendering.
// All data is local; no network requests are made at runtime.

import { deals, checkedAt } from "./data.js";
import { pct, saved, score, usd, fmtChecked, esc } from "./score.js";
import { card, detail, comparePage, methodPage } from "./views.js";

const CATEGORIES = [
  "All categories",
  "Audio & Wearables",
  "Computing",
  "Gaming & AV",
  "Home & Kitchen",
  "Software",
  "Everyday",
];

const state = {
  q: "",
  cat: "All categories",
  store: "All stores",
  minPct: 0,
  signal: "all",
  sort: "score",
};

const stores = ["All stores", ...new Set(deals.map((d) => d.store))].sort((a, b) =>
  a === "All stores" ? -1 : b === "All stores" ? 1 : a.localeCompare(b)
);

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.cat !== "All categories" && d.category !== state.cat) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (pct(d) < state.minPct) return false;
    if (state.signal === "hide-inflated" && d.signal === "inflated") return false;
    if (state.signal !== "all" && state.signal !== "hide-inflated" && d.signal !== state.signal) return false;
    if (q) {
      const hay = `${d.title} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = {
    score: (a, b) => score(b) - score(a) || pct(b) - pct(a),
    pct: (a, b) => pct(b) - pct(a) || score(b) - score(a),
    saved: (a, b) => saved(b) - saved(a) || score(b) - score(a),
    price: (a, b) => a.price - b.price || score(b) - score(a),
  };
  return list.sort(by[state.sort] || by.score);
}

function homeView() {
  const list = filtered();
  const newLows = deals.filter((d) => d.signal === "new-low").length;
  const compareCount = deals.filter((d) => d.compare && d.compare.length > 1).length;
  const cards = list.map(card).join("");
  return `<section class="hero">
    <p class="hero-kicker">Black Friday 2026 · checked ${fmtChecked(checkedAt)}</p>
    <h1>Real deals, honestly scored.</h1>
    <p class="hero-sub">${deals.length} verified deals. ${newLows} new lows. ${compareCount} models compared across stores. Every price was checked on Nov 28 — and every deal carries its evidence, including the two where the "discount" is mostly marketing.</p>
    <div class="hero-stats">
      <div><b>${deals.length}</b><span>deals checked</span></div>
      <div><b>${newLows}</b><span>new lows</span></div>
      <div><b>${compareCount}</b><span>cross-store compares</span></div>
      <div><b>${usd(deals.reduce((s, d) => s + saved(d), 0))}</b><span>total savings</span></div>
    </div>
  </section>
  <section class="controls" aria-label="Search and filter deals">
    <input id="q" type="search" placeholder="Search a product or store…" value="${esc(state.q)}" aria-label="Search deals">
    <div class="chips" role="group" aria-label="Category">
      ${CATEGORIES.map(
        (c) =>
          `<button class="chip${state.cat === c ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`
      ).join("")}
    </div>
    <div class="selects">
      <label>Store <select id="store">${stores.map((s) => `<option${state.store === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
      <label>Min. discount <select id="minPct">
        ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${state.minPct === n ? " selected" : ""}>${n === 0 ? "Any" : n + "%+"}</option>`).join("")}
      </select></label>
      <label>Signal <select id="signal">
        <option value="all"${state.signal === "all" ? " selected" : ""}>All signals</option>
        <option value="new-low"${state.signal === "new-low" ? " selected" : ""}>New lows only</option>
        <option value="good"${state.signal === "good" ? " selected" : ""}>Good prices only</option>
        <option value="hide-inflated"${state.signal === "hide-inflated" ? " selected" : ""}>Hide inflated</option>
      </select></label>
      <label>Sort <select id="sort">
        <option value="score"${state.sort === "score" ? " selected" : ""}>Best deal score</option>
        <option value="pct"${state.sort === "pct" ? " selected" : ""}>Biggest % off</option>
        <option value="saved"${state.sort === "saved" ? " selected" : ""}>Most dollars saved</option>
        <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
      </select></label>
    </div>
  </section>
  <p class="result-count">${list.length} of ${deals.length} deals</p>
  <section class="grid">${cards || `<p class="empty">No deals match those filters. <a href="#/" id="clear">Clear the search</a></p>`}</section>
  <section class="method-teaser"><p>Deal score = 0.55 × discount% + 0.45 × signal score. <a href="#/method">How we score →</a></p></section>`;
}

function route() {
  const hash = location.hash || "#/";
  const view = document.getElementById("view");
  const nav = document.querySelectorAll(".nav-link");
  nav.forEach((a) => a.classList.remove("active"));
  if (hash.startsWith("#/deal/")) {
    const d = deals.find((x) => x.id === hash.slice(7));
    view.innerHTML = d ? detail(d) : `<p class="empty">That deal is not on this site. <a href="#/">Back to all deals</a></p>`;
    document.title = d ? `${d.title} — Deal Ledger` : "Deal Ledger";
  } else if (hash === "#/compare") {
    document.querySelector('[href="#/compare"]').classList.add("active");
    view.innerHTML = comparePage(deals.filter((d) => d.compare && d.compare.length > 1));
    document.title = "Cross-store comparison — Deal Ledger";
  } else if (hash === "#/method") {
    view.innerHTML = methodPage();
    document.title = "How we score — Deal Ledger";
  } else {
    document.querySelector('[href="#/"]').classList.add("active");
    view.innerHTML = homeView();
    document.title = "Deal Ledger — Black Friday 2026 deals, honestly scored";
    wireControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireControls() {
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.q = q.value;
    rerenderGrid();
  });
  document.querySelectorAll(".chip").forEach((b) =>
    b.addEventListener("click", () => {
      state.cat = b.dataset.cat;
      document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === b));
      rerenderGrid();
    })
  );
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    rerenderGrid();
  });
  document.getElementById("minPct").addEventListener("change", (e) => {
    state.minPct = Number(e.target.value);
    rerenderGrid();
  });
  document.getElementById("signal").addEventListener("change", (e) => {
    state.signal = e.target.value;
    rerenderGrid();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    rerenderGrid();
  });
}

function rerenderGrid() {
  const list = filtered();
  const grid = document.querySelector(".grid");
  const count = document.querySelector(".result-count");
  if (!grid) return;
  grid.innerHTML =
    list.map(card).join("") ||
    `<p class="empty">No deals match those filters. <a href="#/" id="clear">Clear the search</a></p>`;
  count.textContent = `${list.length} of ${deals.length} deals`;
  const clear = document.getElementById("clear");
  if (clear) {
    clear.addEventListener("click", (e) => {
      e.preventDefault();
      state.q = "";
      state.cat = "All categories";
      state.store = "All stores";
      state.minPct = 0;
      state.signal = "all";
      route();
    });
  }
}

window.addEventListener("hashchange", route);
route();
