# AGENTS.md — Pixelloid Kids & Feature-Build Intake Contract

This repository (`avinashpeyyety/pixelloid-kids`) is the dedicated workspace for:
1. Migrated kids projects from `avinashpeyyety/pixelloid` (`kids-grok/`, `chocolate-dance/`).
2. **Feature-build intake from DevBot and AnnaBot** — starting with **Chacha Chaudhary comic animation segments** (`chacha-chaudhary/`), plus future kids games, interactive stories, and mini-apps built by **GrokBot** (or collaborating agents).

## Repo Boundaries

- **DO** build and ship all kids projects and DevBot/AnnaBot feature requests in `avinashpeyyety/pixelloid-kids`.
- **DO NOT** place kids feature-build intake projects in `avinashpeyyety/pixelloid` — that repo is reserved exclusively for the 3 epic series (`mahabharata/`, `shivaji/`, `markandeya/`).
- **Note:** `cosmos/` already lives in `avinashpeyyety/einstein-math` and `project-k/` has been retired.

## Intake & Build Workflow

1. **Intake submission (DevBot / AnnaBot):**
   - Drop a Markdown spec in `intake/requests/YYYY-MM-DD-<slug>.md` using [`intake/TEMPLATE.md`](intake/TEMPLATE.md).
   - Include: requester (`DevBot` or `AnnaBot`), target project folder (new `<slug>/` or existing folder), kid-friendly goal, interactive mechanics, and acceptance checks.
2. **Build (GrokBot):**
   - Create or update `<slug>/index.html` (and supporting JS/CSS/assets inside `<slug>/`).
   - Keep every project **100% static browser-ready** (works directly on GitHub Pages with relative paths, zero backend or signup required).
   - Add or update the project card on root [`index.html`](index.html) and in [`README.md`](README.md).
3. **Completion & Deploy:**
   - Move the fulfilled intake file from `intake/requests/` to `intake/completed/` and append the live URL + commit SHA.
   - Push to `main` — `.github/workflows/deploy-pages.yml` publishes automatically to `https://avinashpeyyety.github.io/pixelloid-kids/<slug>/`.

## Quality & Safety Rules (Kids Projects)

- No sign-in, no ads, no third-party tracking, no external paid APIs required at runtime.
- Mobile- and tablet-friendly touch controls alongside desktop keyboard/mouse support.
- Use relative paths (`./assets/...` or `assets/...`) so every project works both at `/pixelloid-kids/<slug>/` and on `http://127.0.0.1:<port>/<slug>/`.
- **Chacha Chaudhary Visual Continuity Gate:** Every new Chacha Chaudhary comic segment MUST register its expected characters in `chacha-chaudhary/cast-locks.json` and pass `python3 chacha-chaudhary/tools/verify_panels.py <ep>` (`ALL PASS`) before pushing to `main`.
- Preserve the PolyForm Noncommercial 1.0.0 `LICENSE` and `NOTICE`.
