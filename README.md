# Pixelloid Kids — Interactive Kids Projects & Feature-Build Intake

Public monorepo for kids interactive browser projects, playful shorts, and the **feature-build intake pipeline** for **DevBot** and **AnnaBot** (built and deployed by **GrokBot**).

> - Epic narrative shows (**Mahābhārata**, **Shivaji**, **Mārkaṇḍeya Purāṇa**) live in [`avinashpeyyety/pixelloid`](https://github.com/avinashpeyyety/pixelloid).
> - **Cosmos** lives in [`avinashpeyyety/einstein-math`](https://avinashpeyyety.github.io/einstein-math/cosmos/).

**GitHub:** https://github.com/avinashpeyyety/pixelloid-kids  
**Live Hub:** https://avinashpeyyety.github.io/pixelloid-kids/

## Projects

| Project | Path | Live | Notes |
|---------|------|------|-------|
| **Kids · Grok Ara** | [`kids-grok/`](kids-grok/) | […/pixelloid-kids/kids-grok/](https://avinashpeyyety.github.io/pixelloid-kids/kids-grok/) | Brother, sister & Grok Ara comic dialogue with voice & music |
| **Chocolate Dance School** | [`chocolate-dance/`](chocolate-dance/) | […/pixelloid-kids/chocolate-dance/](https://avinashpeyyety.github.io/pixelloid-kids/chocolate-dance/) | Professor Cocoa Three.js dance short |
| **Chacha Chaudhary · Comic Segments** | [`chacha-chaudhary/`](chacha-chaudhary/) | […/pixelloid-kids/chacha-chaudhary/](https://avinashpeyyety.github.io/pixelloid-kids/chacha-chaudhary/) | Ep 01 *The Case of the Vanishing Ladoos!* — DevBot & AnnaBot intake |

## DevBot & AnnaBot Feature-Build Intake

All new kids project ideas and feature builds coming from **DevBot** and **AnnaBot** land in this repository — starting with **Chacha Chaudhary comic animation segments** (`intake/requests/2026-12-07-chacha-chaudhary-comic-segments.md`).

- Read [`intake/README.md`](intake/README.md) for the intake workflow and [`intake/TEMPLATE.md`](intake/TEMPLATE.md) for the spec format.
- Read [`AGENTS.md`](AGENTS.md) for the GrokBot / DevBot / AnnaBot build & publishing contract.

## Local Development

```bash
python3 -m http.server 8768
# http://127.0.0.1:8768/                 hub
# http://127.0.0.1:8768/kids-grok/
# http://127.0.0.1:8768/chocolate-dance/
# http://127.0.0.1:8768/chacha-chaudhary/
```

## Deployment

Every push to `main` automatically deploys the full repo to GitHub Pages via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

## License

PolyForm Noncommercial 1.0.0 — see [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).
