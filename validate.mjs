// Deal Ledger — validation. Run before building: `node validate.mjs`.
// Checks every deal (discount math, https links, no empty fields), the app
// size caps, the screenshots' caps and dimensions, and that no app source
// file (other than the deals data) names an external URL. Exits non-zero on
// the first failure; prints PASS when everything holds.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { deals } from './app/data.js';

const here = new URL('.', import.meta.url).pathname;
let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`FAIL: ${msg}`);
};
const ok = (msg) => console.log(`ok: ${msg}`);

const SIGNALS = new Set(['new-low', 'good', 'routine', 'inflated']);
const CATEGORIES = new Set([
  'Audio & Wearables',
  'Computing',
  'Gaming & AV',
  'Home & Kitchen',
  'Software',
  'Everyday',
]);

// ---- deals ----
if (deals.length !== 56) fail(`expected 56 deals, found ${deals.length}`);
const ids = new Set();
for (const d of deals) {
  if (!d.id || ids.has(d.id)) fail(`duplicate or missing id: ${d.id}`);
  ids.add(d.id);
  for (const f of ['title', 'store', 'category', 'url', 'checked', 'source', 'signal', 'evidence']) {
    if (typeof d[f] !== 'string' || d[f].trim() === '') fail(`${d.id}: empty or missing ${f}`);
  }
  if (typeof d.price !== 'number' || !(d.price > 0)) fail(`${d.id}: bad price ${d.price}`);
  if (typeof d.was !== 'number' || !(d.was > d.price)) fail(`${d.id}: was (${d.was}) must exceed price (${d.price})`);
  if (!d.url.startsWith('https://')) fail(`${d.id}: url is not https: ${d.url}`);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(d.checked)) fail(`${d.id}: checked is not a UTC timestamp: ${d.checked}`);
  if (!SIGNALS.has(d.signal)) fail(`${d.id}: unknown signal ${d.signal}`);
  if (!CATEGORIES.has(d.category)) fail(`${d.id}: unknown category ${d.category}`);
  const pct = Math.round((1 - d.price / d.was) * 100);
  if (!(pct >= 1 && pct <= 99)) fail(`${d.id}: discount ${pct}% out of range`);
  if (d.compare) {
    if (d.compare.length < 2) fail(`${d.id}: compare needs at least 2 stores`);
    const stores = new Set();
    for (const c of d.compare) {
      if (!c.store || typeof c.price !== 'number' || !(c.price > 0)) fail(`${d.id}: bad compare entry`);
      if (!c.url.startsWith('https://')) fail(`${d.id}: compare url is not https: ${c.url}`);
      if (stores.has(c.store)) fail(`${d.id}: duplicate compare store ${c.store}`);
      stores.add(c.store);
    }
  }
  if (d.street && (typeof d.street.price !== 'number' || !(d.street.price > 0) || !d.street.label)) {
    fail(`${d.id}: bad street reference`);
  }
}
const bySignal = deals.reduce((a, d) => ((a[d.signal] = (a[d.signal] || 0) + 1), a), {});
ok(`${deals.length} deals, signals ${JSON.stringify(bySignal)}, ${deals.filter((d) => d.compare).length} cross-store models`);

// ---- no external loads in app source (data.js aside: its URLs are store links) ----
const appFiles = readdirSync(join(here, 'app'));
let appBytes = 0;
for (const f of appFiles) {
  const p = join(here, 'app', f);
  if (!statSync(p).isFile()) continue;
  const bytes = readFileSync(p);
  appBytes += bytes.length;
  if (f !== 'data.js' && !f.endsWith('.svg')) {
    // An SVG namespace (xmlns="http://www.w3.org/2000/svg") is an identifier,
    // never a load; strip it before testing so it cannot trip this check.
    const text = bytes.toString('utf8').replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '');
    if (/https?:\/\//.test(text)) fail(`app/${f} names an external URL`);
    if (/fetch\(|XMLHttpRequest/.test(text)) fail(`app/${f} fetches at runtime`);
  }
}
if (appFiles.length > 993) fail(`app/ holds ${appFiles.length} files, over 993`);
if (appBytes > 16 * 1024 * 1024) fail(`app/ is ${appBytes} bytes, over 16 MiB`);
const indexBytes = statSync(join(here, 'app', 'index.html')).size;
if (indexBytes > 1024 * 1024) fail(`app/index.html is ${indexBytes} bytes, over 1 MiB`);
ok(`app/: ${appFiles.length} files, ${appBytes} bytes, index.html ${indexBytes} bytes`);

// ---- screenshots ----
function pngSize(buf) {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}
const shotDir = join(here, 'screenshots');
const shots = readdirSync(shotDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
if (shots.length < 3 || shots.length > 4) fail(`screenshots/: ${shots.length} images, need 3-4`);
for (const f of shots) {
  const buf = readFileSync(join(shotDir, f));
  if (buf.length > 256 * 1024) fail(`screenshots/${f} is ${buf.length} bytes, over 256 KiB`);
  const dim = pngSize(buf);
  if (dim) {
    const long = Math.max(dim.width, dim.height);
    const short = Math.min(dim.width, dim.height);
    if (long > 1280) fail(`screenshots/${f} long side ${long}px, over 1280`);
    if (short < 360) fail(`screenshots/${f} short side ${short}px, under 360`);
    ok(`screenshots/${f}: ${dim.width}x${dim.height}, ${buf.length} bytes`);
  } else {
    ok(`screenshots/${f}: ${buf.length} bytes (JPEG, dimensions not checked here)`);
  }
}

if (failures > 0) {
  console.error(`${failures} failure(s)`);
  process.exit(1);
}
console.log('PASS: all checks held');
