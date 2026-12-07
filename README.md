# Mark Lerner Portfolio (`MarkLernReBar.github.io`)

**Static engineering portfolio and interactive 6-layer explorer for Mark Lerner's 50-repository Proof-Carrying Agents open-source stack.**

[![Pages CI](https://github.com/MarkLernReBar/MarkLernReBar.github.io/actions/workflows/pages.yml/badge.svg)](https://github.com/MarkLernReBar/MarkLernReBar.github.io/actions/workflows/pages.yml)
![Static HTML5 + ESM](https://img.shields.io/badge/runtime-HTML5%20%2B%20CSS%20%2B%20Vanilla%20ESM-1E3A2F)
![Repos Indexed: 50](https://img.shields.io/badge/repos-50%20MIT%20indexed-1E3A2F)
![Verified CI Tests: 7,922](https://img.shields.io/badge/verified%20tests-7%2C922%20passed-2ea44f)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

Live site: [https://marklernrebar.github.io](https://marklernrebar.github.io)

## What this site ships

Zero frameworks, zero build bundlers, and zero runtime API keys. Every repository count, CI commit hash, and test figure is read from `data/repos.json` and gated by `tests/verify-site.mjs` before GitHub Pages deploys.

| Component | Path | Responsibility |
| --- | --- | --- |
| Main portfolio and flagship bento | `index.html` | Positioning hero, 4 measured CI stat pills, top 6 flagship cards with copyable CLI verification commands, and 3 teardown previews. |
| Interactive 6-layer explorer | `assets/app.js` | Layer tabs (`All 50` plus `L1` through `L6`), live search (`/` shortcut), stack filter pills, and Cards or Table view toggle backed by `data/repos.json`. |
| Verified repository ledger | `data/repos.json` | All 50 repositories summing to `7,922` CI-executed tests plus commit hashes and passing GitHub Actions run IDs. |
| Technical teardowns | `writing/*.html` | Three standalone articles covering OpenProspect (`openprospect`), fail-closed leak and secret boundaries, and anti-overfit holdout evaluation. |
| Automated verification suite | `tests/verify-site.mjs` | Node 24 `node:test` checks for dataset parity (`50` repos, `7,922` tests), filter logic, local link integrity, HTML landmarks, and strict hygiene. |
| Pages deployment workflow | `.github/workflows/pages.yml` | Runs `node --test tests/verify-site.mjs` on Node 24, stages `_site`, and deploys via `actions/deploy-pages@v4`. |

## Top 6 flagship repositories indexed

- [openprospect](https://github.com/MarkLernReBar/openprospect) (OpenProspect): 5-port B2B prospect research and enrichment plugin with 8 skills, 10 MCP tools, and 58 tests.
- [antigravity-plugin-hillclimb](https://github.com/MarkLernReBar/antigravity-plugin-hillclimb): holdout-locked two-loop autonomous optimizer with 30 integration suites and 2,200 verified states.
- [phactory](https://github.com/MarkLernReBar/phactory): Git-native ownership compiler, SHA-256 review packets, and exact-head merge-queue verifier with 242 tests and 123 subtests.
- [outbound-claim-guard](https://github.com/MarkLernReBar/outbound-claim-guard): zero-LLM prompt-leak and span-based numeric claim-grounding firewall with 109 stdlib tests.
- [proactive-agent-loop](https://github.com/MarkLernReBar/proactive-agent-loop): self-hosted proactive memory, quiet dreaming, 2-hop procedural graphs, and skill ablation linting with 54 tests.
- [binah](https://github.com/MarkLernReBar/binah): Django, React, and PostgreSQL `NOBYPASSRLS` governed organizational memory workspace with 1,308 CI-executed tests.

## Verify and preview locally

Run the verification suite and serve the static files with zero external dependencies:

```bash
node --test tests/verify-site.mjs
python3 -m http.server 8080
```

Open `http://localhost:8080` to inspect the live page, filter all 50 repositories, and read all three technical teardowns. The site uses relative asset paths so it deploys identically on GitHub Pages, Cloudflare Pages, or custom domain `marklerner.dev`.

## License

MIT License. Copyright (c) 2026 Mark Lerner. See [LICENSE](LICENSE).
