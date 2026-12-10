# Financial Observation Lab

An ongoing experimental system for capital-market forecasting and paper trading. No real money is used.

- One-time initial capital of 1,000 USD, as specified by the user before the experiment; no additional deposits, resets, or leverage.
- Record forecasts before actual outcomes and evaluate them retrospectively; keep measured data separate from forecasts.
- Share quantities are stored as integers in units of 1/10,000 of a share (fractional paper trading); prices and money are in USD cents; purchases are limited to 20% of available cash per signal.
- Initial version: daily price observations, directional delta hypothesis, and cash/position ledger. Additional mechanisms will be added after actual testing; they are not presumed to have passed.
- GitHub Actions: hourly checks, only new complete daily observations create an event. Not a real-time price feed.
- GitHub Pages: publish from main /docs (requires Pages setup).

Run: `node --test` then `node agent.mjs` for observation; `node learn-ledger.mjs --write` for research; `node render-ledger.mjs` and `node render-benchmark.mjs` for independent presentation. No real orders. No API key required for the initial Stooq daily CSV adapter; if unavailable, fail closed and retain ledger.

Research output only; no investment recommendation. Published forecasts and paper trading records are experimental.

## Rights and licensing

Proprietary — All Rights Reserved. Public inspection only; no open-source license is granted for original project materials. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.txt). GitHub platform terms and applicable law remain applicable. Third-party materials retain their own licenses.

## Decision transparency

Forecasts record pre-outcome decision evidence in `forecast.decision`. Dashboard articles show the rule, source observations, planned action, constraints and later evaluation separately. The V0 rule engine does not independently select securities as an LLM. Agent commentary is separate in `docs/research/`; it must not invent or overwrite ledger outcomes, and must label proposals as proposals. Prior ledger entries are not rewritten.

## Independent investment research and learning

UI is a presentation consumer, not a dependency of investment research. `node --test learning.test.mjs` tests the independent research reader; `node learn-ledger.mjs` reads committed forecasts/outcomes without changing ledger or UI. `learning.mjs` is a simple empirical count candidate conditioned on symbol/model/direction, predicts from completed prior outcomes only, compares with the original forecast on the same eligible observations, and abstains before five observations or when tied. The five-sample gate is a demonstration choice, not a validation criterion. No automatic promotion, no LLM weight training, no real orders. The live engine remains unchanged. Preserve source/version and evaluate new candidates on chronological unseen data before any use in trading.

## Independent workstreams

1. Investment research: compare original methods and standard baselines; production ledger remains unchanged until tested integration.
2. Small AI research: causal learning from completed outcomes; KatGPT-RS and Reflex references, original user methods first. `node run-benchmark.mjs` runs a separate daily historical benchmark and trains a 12-weight linear classifier, not a Transformer. Source data are pinned by Git blob hash. `docs/benchmark/results.json` contains research results and weights; the page is independent presentation (regenerate its static HTML with `node render-benchmark.mjs` when changing the result). No paper portfolio reset or real trading.
3. UI & publication: presentation only; independent tables and charts consume result data. Builder design plus Reflex-inspired benchmark presentation; no external UI source copied.

Market feed reliability: initial observation can use Stooq or the Yahoo Finance chart endpoint (USD, quoted daily close); the first observation locks the provider. A source timeout, missing/revised prior close or stale feed fails closed. Yahoo endpoint availability is not guaranteed. Feed parsing and fail-closed behavior are tested with fixtures. The workflow reads matured committed ledger pairs for learning even when a new market observation fails; presentation reads the last committed ledger and benchmark result independently. Only the observation job writes the ledger. `holdoutLoss` in historical benchmark JSON is the legacy name for prequential evaluation loss, not a fixed holdout; its recorded values are unchanged.

## Repository documentation language — owner direction 2026-12-10

Use English as the primary language for repository documentation and future uploaded research records so that international readers and agents across systems can use them. Preserve code, equations, identifiers, measured values, references, and original evidence. Thai conversation and original quotations or archived sources remain separate from English documentation. This language policy changes neither code behavior nor repository access or publication rights.
