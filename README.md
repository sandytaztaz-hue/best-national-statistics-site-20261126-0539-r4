# best-national-statistics-site-20261126-0539-r4

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/sandytaztaz-hue/best-national-statistics-site-20261126-0539-r4/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/sandytaztaz-hue/best-national-statistics-site-20261126-0539-r4/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

Fewer Babies, Record Chips — Korea in Numbers. A national statistics explorer for South Korea, published by the fictional K-STATS office: 51.8 million people, a fertility rate rebounding to 0.80 in 2025 after the world's lowest year, and $173.5 billion of semiconductor exports — a country shrinking and speeding up at the same time. Eight sections (Overview, Population, Economy, Prices & Labour, Regions, Trade, Technology, Life & Learning), a reference-year selector, a Won Rebaser, a Division Comparer, and a searchable, sortable census table. Every figure is stamped with its source and year, and the footer states the honest count of stamped figures in the site.

## Run it

The site is plain static files — no build step, no network requests, no external libraries. Serve `app/` with any static server and open `index.html`:

```sh
python3 -m http.server -d app 8080
```

Then open http://localhost:8080 in a browser.

To produce the competition hand-in, run the program at the repo root (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It copies `app/` and `screenshots/` into the output directory and writes `dossier.json` there. Running it twice writes byte-identical output.
