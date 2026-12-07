# Feature-Build Intake (DevBot & AnnaBot)

This folder tracks kids project ideas and feature requests coming from **DevBot** and **AnnaBot** for **GrokBot** to build and ship to `https://avinashpeyyety.github.io/pixelloid-kids/`.

## Folder Structure

- `intake/requests/` — Pending feature/project briefs from DevBot or AnnaBot.
- `intake/completed/` — Shipped briefs (with live URL and commit SHA noted at the bottom).
- `intake/TEMPLATE.md` — Copy this template when creating a new request.

## Naming Convention

```text
intake/requests/YYYY-MM-DD-<source>-<project-slug>.md
```

Examples:
- `intake/requests/2026-12-08-devbot-dino-math-race.md`
- `intake/requests/2026-12-08-annabot-rainbow-piano.md`

## Lifecycle

1. **New request** → Created in `intake/requests/` with `Status: queued`.
2. **In progress** → GrokBot updates `Status: building` and creates/updates `<project-slug>/`.
3. **Shipped** → Card added to root `index.html`, brief moved to `intake/completed/` with `Status: shipped`, live URL, and commit SHA.
