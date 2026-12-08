# Chacha Chaudhary — Official Character Sheet (Pran / Diamond Comics Style)

Use these exact visual locks and the reference images in `sample-panels/` for all **Chacha Chaudhary Comic Animation Segments** (DevBot / AnnaBot intake & GrokBot builds).

## Visual Style & Voice
- **Art:** Authentic **1980s vintage Indian Diamond Comics** full-bleed newsprint comic-strip illustration in the hand-inked caricature style of **Pran Kumar Sharma** (`gemini-3-pro-image-preview`, passing `assets/ep01/panel-01.jpg` + `sample-panels/` as visual reference locks). Slightly aged off-white newsprint grain, flat matte offset colors, lively black dip-pen outlines & cross-hatching. **Strictly NO border frame, NO glossy 3D shading, NO text or speech bubbles baked into images.**
- **Voice:** **Grok TTS `naksh` at `1.0x`** (`api.x.ai/v1/tts`, `voice_id: "naksh"`, `speed: 1.0`), with speech bubbles synced to clip duration in `js/player.js`.
- **Mandatory Visual Continuity Gate (Hard Rule):** Before committing or pushing any Chacha Chaudhary episode, run:
  ```bash
  GEMINI_API_KEY=... python3 chacha-chaudhary/tools/verify_panels.py <ep>
  ```
  This audits every panel against [`cast-locks.json`](cast-locks.json) and the episode's `master_refs` (checking Sabu's black mustache, belt, wristbands, black trunks; Chacha's red pagdi, black waistcoat, red tie, blue trousers; recurring villain locks; and full-bleed no-border / no-text rules). **Do not ship unless every panel prints `PASS`.**

## Characters

### 1. Chacha Chaudhary *(CRITICAL LOCK — see `sample-panels/Chacha-Chaudhary.jpg`)*
- **Build:** Tiny, wiry elderly gentleman (less than one-third Sabu's height).
- **Head & Face:** Oversized bright **red turban (*pagdi*)** with iconic **fan-shaped top knot** and **long red tail hanging down his back**; smooth cartoon face (no heavy realistic wrinkles), round button nose, huge sweeping spiky **white mustache**, small lively cartoon eyes.
- **Outfit:** **White dress shirt**, **red necktie**, **black waistcoat**, **blue trousers**, **red sneakers/shoes**, carrying his thin **wooden walking stick**.

### 2. Sabu *(from Jupiter — CRITICAL LOCK — see `sample-panels/54675507.jpg`, `18739565.jpg`)*
- **Height & Build:** Towering **15-foot-tall** gentle giant dwarfing Chacha Chaudhary.
- **Head & Face:** Smooth completely **bald** head, **classic black mustache**, warm friendly/puzzled comic expression (fierce glare only when angry), thick black eyebrows, **large gold hoop earrings**.
- **Outfit:** **Bare-chested** muscular torso, **black wristbands** on both wrists, **wide buckled belt** over **black wrestling trunks**, and **tall brown boots**.
- **Signature Gag:** *"Whenever Sabu gets angry, a volcano erupts on Jupiter!"*

### 3. Bini (Chachi)
- **Build:** Stout, expressive Pran-comic Indian housewife.
- **Outfit:** Flat-colored **teal cotton saree**, red bindi, grey hair in a neat bun, gold bangles, often holding her brass platter or wooden rolling pin (*belan*).
