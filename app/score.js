// Deal Ledger — scoring and formatting.
//
// Deal score (0-100), shown on every card and used as the default sort:
//   score = round(0.55 x discount% + 0.45 x signal score)
// where the signal score is new-low 100, good 78, routine 48, inflated 22.
// A big discount on a real price beats a huge discount measured against a
// list price nobody paid. The formula is printed on the site's method page.

export const SIGNAL = {
  "new-low": {
    label: "NEW LOW",
    score: 100,
    blurb: "Lowest price the sources have tracked.",
  },
  good: {
    label: "GOOD PRICE",
    score: 78,
    blurb: "A strong price, not the cheapest ever.",
  },
  routine: {
    label: "ROUTINE SALE",
    score: 48,
    blurb: "A normal sale price — nothing special.",
  },
  inflated: {
    label: "INFLATED",
    score: 22,
    blurb: "The headline discount is measured against a list price shoppers rarely paid.",
  },
};

export function pct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function score(d) {
  return Math.round(0.55 * pct(d) + 0.45 * SIGNAL[d.signal].score);
}

export function usd(n) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

// "2026-11-28T05:45:00Z" -> "Nov 28, 2026 · 05:45 UTC" (string work only, no Date).
export function fmtChecked(iso) {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const y = iso.slice(0, 4);
  const m = months[Number(iso.slice(5, 7)) - 1];
  const day = Number(iso.slice(8, 10));
  const time = iso.slice(11, 16);
  return `${m} ${day}, ${y} · ${time} UTC`;
}

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
