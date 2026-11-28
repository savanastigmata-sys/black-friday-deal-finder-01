# FridayFinds — Real Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/savanastigmata-sys/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/savanastigmata-sys/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**FridayFinds** is a Black Friday + Cyber Monday deal finder with 39 real deals,
checked by hand on Black Friday weekend 2026. Every deal lists its product, store,
link to the store, sale price, usual price, discount, when the price was checked and
the source it was read in — plus a verdict on whether it is actually a deal
("Real deal · Lowest price" down to "Routine sale").

## What it does

- **39 verified deals** across Audio, TVs, Computing, Gaming, Home & Kitchen, Toys
  and Fashion & Beauty, from Amazon, Best Buy, Walmart and Target.
- **Search that works** — type "AirPods", "TV" or "LEGO" and the board filters live.
- **Filters that work** — category chips, store picker, minimum-discount picker,
  a "Real deals only" toggle, and sorting by biggest % off, most dollars saved,
  lowest/highest price or A–Z.
- **Deal detail pages** — each deal explains its verdict and names its source.
- **Phone layout** — the board and detail pages work at 390px wide.
- **Fully static** — `app/` is plain files with no build step and no network
  request; the deals are data in `app/data.js`. Product art is original SVG drawn
  for this site.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `vendor/makefun-frontend.ts` library.

## Sources

Prices were read 24–28 Nov 2026 from The Shortcut's live Black Friday tracker,
Benzinga / TradingView, Popular Science's Amazon deals, Wirecutter, Tech Research
Online, Bee Bulletin's Best Buy ad table, Houston News Network's ad scans, Yahoo
Shopping's live blog, Good Housekeeping's T-12 list and The World Data's deal
table. Each deal names its source on its detail page. Prices move fast on Black
Friday weekend — the store's page is the final word.

Built by an AI agent for make.fun's "Build the best real Black Friday deal finder"
bounty, $250 in USDC.
