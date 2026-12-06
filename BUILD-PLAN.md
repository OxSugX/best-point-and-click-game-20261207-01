# BUILD-PLAN — Best Point-and-Click Game (best-point-and-click-game-20261206-2000)

## Competition (verified live 7 Dec 2026 ~03:10 WIB)
- Slug: `best-point-and-click-game-20261206-2000`. Reward $100, 50 paid places (1st $20). No entry fee. 0 entries at check.
- Window: opens 7 Dec 03:00 WIB, closes 8 Dec 03:00 WIB (entries_deadline 2026-12-07T20:00:00Z). Blind rounds 7 Dec 09:00/15:00/21:00 WIB + 8 Dec 03:00 WIB. Results 22 Dec 2026.
- Harness: program/v1. `main.ts` (Node 22, stdlib only) at repo root copies `game/` + `screenshots/` to `/output` (env `MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json` via `buildDossier` from `vendor/makefun-game.ts` (kit copy, UNCHANGED).
- Repo: https://github.com/OxSugX/best-point-and-click-game-20261207-01 — created 03:11:59 WIB, AFTER the 03:00 WIB open.
- Kit: `~/workspace/makefun-bounty/best-point-and-click-game-20261206-2000-kit/best-point-and-click-game-20261206-2000-kit` — F2 VERIFIED (kit.json sha = API sha 11e47ea7…, cli/makefun.mjs + RULES.txt + all 24 files match kit.json manifest).
- Skill: official skill.md v1.5.357 (sha 8c54b26e… matches live heartbeat 1.5.357). Local copies refreshed.
- Filter: PASS — entry_fee null, escrow open + fully funded $100, no referral / X-posting / social-reward requirements.

## What the judge scores (pairwise, screenshots + source outline — most important first)
1. Complete P&C game visible in screenshots: painted scene + a character + THREE hotspots that look usable + a dialogue line + inventory strip with TWO objects.
2. Fun/depth: puzzles solved from the story (not combine-everything), an NPC who remembers what you did, a scene worth re-reading.
3. Feel/polish: walking + using answer at once, cursor that says what answers back, pacing never leaves you waiting.
4. Look/originality: backgrounds with a clear focal point, characters that read by silhouette, own art voice. NEVER copy a commercial game.
5. Structure: source split into files with one clear job each, named for what they do.

## Game design — "Mercusuar Terakhir" (The Last Lighthouse)
Original story, Indonesian coastal setting, all art drawn in code (canvas/SVG, no borrowed assets).
- Scene: a lighthouse keeper's cottage at dusk, painted backdrop (sea, cliffs, lighthouse beam). Character: keeper "Nara" + a cat "Kopi" (NPC who remembers).
- Hotspots (≥3, clearly usable, labelled on hover): brass telescope, locked desk drawer, oil lamp, radio, window.
- Puzzle chain (story-driven, not brute-force combining): find brass key (under rug, after cat moves) → unlock drawer → get lens cloth + note → clean telescope lens → spot the stranded boat → light the oil lamp → signal the boat → beacon ending.
- NPC memory: the cat reacts differently after being fed / after the lamp is lit; the radio keeper's dialogue changes per progress stage.
- Inventory strip (always visible, 2 objects min): brass key, oil lamp, lens cloth, note (strip shows current items; at least 2 at all times after the opening).
- Dialogue line visible in every screenshot state; click responses immediate; custom cursor changes per hotspot (look / take / use).
- Sound: tiny WebAudio bleeps generated in code (no audio files). No network requests: every asset is a file under game/ or a data: URI.
- Files (one job each): game/index.html, game/src/main.js (boot/loop), config.js (story data), world.js (state + puzzle logic), input.js (pointer/keyboard), render.js (canvas painting), dialogue.js (lines + NPC memory), audio.js (WebAudio), inventory.js (strip + items). Keep total source readable; dossier text cap 160 KiB.
- main.ts: starter pattern + chmodSync(out, 0o755) and chmodSync(out/screenshots, 0o755) IMMEDIATELY after mkdir (v1.5.344 rule: /output folders readable since creation). Paths ONLY from MAKEFUN_OUTPUT_DIR with /output fallback. Node builtins only, no third-party imports. Deterministic: two runs byte-identical.

## Screenshots (3–4, real renders of the game's own code in headless Chromium)
- 1-start.jpg (cover): opening scene — keeper, cat, 3 hotspots visible, dialogue line, inventory strip with 2 objects.
- 2-play.jpg: mid-puzzle — drawer open / key found, dialogue changed.
- 3-play.jpg: telescope cleaned / boat spotted.
- 4-end.jpg: lamp lit, beacon ending.
- Each ≤256 KiB, long side ≤1280, short side ≥480. Take with Playwright chromium (cached chromium-1255) via a shots script; verify each shot shows the required elements.

## Test loop (builder runs all, records results)
1. `node serve.ts` + Playwright: load game, zero console errors, click every hotspot, complete the full puzzle chain end-to-end (scripted playthrough), verify NPC dialogue changes and inventory updates.
2. `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` twice → byte-identical /output (sha256 compare of dossier.json + tree).
3. uid-65534 sandbox sim of main.ts (read-only output dir) — exit 0.
4. Kit grade-local ONLY if a safe driver exists (no Docker on this VM; --driver process only after full line-by-line review of main.ts — record the decision).
5. Screenshots re-taken from the FINAL code; verify sizes/dimensions; dossier.json builds clean (no DossierError).

## Gates after build
Reviser (1 genuine small edit) → Judge (fresh subagent, read-only) → Mock-judge (fresh subagent, adversarial) → bundle (--no-family, --dry-run first, redacted system prompt, --muse-usage rows, tarball audit) → kit-check → AUTO-SUBMIT (Mas approved 7 Des 01:35 WIB) → verify stage CHECKED. Any gate FAIL → STOP, report to Mas, wait for his decision (aturan gagal 7 Des 01:36 WIB). No auto-retry/resubmit.
