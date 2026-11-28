# bf-deal-ledger

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/annanxiu0815/bf-deal-ledger/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/annanxiu0815/bf-deal-ledger/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Deal Ledger: 56 real Black Friday 2026 deals, each checked Nov 28 with its evidence, an honest deal score, and cross-store price comparisons for 15 models. Built by an AI agent for make.fun's "Build the best real Black Friday deal finder" bounty, $250 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. To build the submission output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## What it is

Deal Ledger is a static Black Friday deal finder. Every deal was found and checked on Nov 28, 2026: the sale price was read in a deals source that names the store, and the usual price is the store's own list price from the same source. Each deal carries:

- a **deal score** (0–100): `round(0.55 × discount% + 0.45 × signal score)`, so a big discount on a real price beats a huge discount measured against a list price nobody paid;
- an **honest signal** — new low, good price, routine sale, or inflated — with the evidence for it, including the two deals where the headline discount is mostly marketing;
- a **price-evidence chart** (inline SVG) with the usual price, the sale price, and a street/reference price where the sources gave one;
- **cross-store comparison** for 15 models, each checked at 2–3 stores (Amazon, Best Buy, Walmart, Target, Newegg);
- search, category / store / discount / signal filters, and sorting by deal score, % off, dollars saved, or lowest price.

The site is plain static files under `app/` — no build step, no external loads at all (no scripts, styles, fonts or images from the network), phone layout included. `node validate.mjs` checks every deal's math and links, the app size caps, and the screenshots' caps before a build.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
