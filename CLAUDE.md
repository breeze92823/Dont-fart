# Don't Fart: CLIENT

First-person comedy stealth game: gas builds up, let it out only while nobody notices. Three.js (vanilla) + Vite, no React, no physics engine.
The server is `../Dont-fart-backend` (Colyseus + MongoDB, its own git repo). Rules and numbers: `../GAME_SPEC.md`; state of the work: `../PROGRESS.md`.

## Commands
- `npm run dev` / `npm run build` / `npm test` (node's test runner, files run in parallel)
- `npm run sync:shared`: **after every edit in `src/shared/`**. Copies the rules to the server repo and updates `HASH`; tests fail otherwise.
- `npm run sim:economy`: pacing for the non-stop and the normal player; exits 1 when more than 15% off target.
- `node scripts/balance-report.mjs [mode] [upgradeLevel]`: win rate and stars per scene for simulated players (`scripts/bot.mjs`).
- `VITE_DEV_MODE=true` skips the Bloxity SDK; `VITE_DEV_SERVER=ws://localhost:2567` talks to a local server without the matchmaker. Launch configs (ports 5330, 5331, 2567) are in the root `.claude/launch.json`.
- In dev, `window.__game` (`src/dev.js`) has `goto(n, mode)`, `unlock()`, `autoplay()`, `until(fn)`, `phase(type, event)`, `measure()`, `cost()`, `quiet()`.

## How it fits together
- `src/shared/` pure rules, identical on the server: `balance.js` (EVERY number), `scenes.js` (30 scenes as data), `round.js` (timeline, one player's step, Round), `profile.js` (progress, purchases, rewards), `host.js` (instances, seats, items, results). No DOM, no Three.js in here.
- `game/session.js`: messages go to the server (`net.js`) or to a one-player `Host` in the browser. Same messages either way. If no server answers in 6 s the player practises locally and moves over at the next menu or results screen; practice progress is never trusted.
- `game/predict.js` runs the shared rules on announced segments so effects are instant; server vitals (5/s) correct it. Only the server decides coins, being caught, results.
- `game/game.js` ties screens, round, camera and "what each event feels like" together. `game/tutorial.js` is scripted. `game/remote.js` draws real players (Bloxity character kit, else `avatar/`).
- `game/videos.js`: video items (menu button FREE, panel, offer card after a won round). Follows Bloxity's config; the server checks each video and keeps the progress.
- `scenes/base.js` is the scene framework; each `scenes/<id>.js` only describes its room, cast, events, trap (format documented at the top of base.js). Loaded one at a time. Seat 0 must see seats 1 and 2.
- `engine/`: `kit.js` (props merged to one mesh per material), `props.js`, `room.js` (walls, baked floor shade map), `people.js` (one draw call per person, poses, faces), `fx.js`, `stage.js` (renderer, presets, automatic step-down), `audio.js` + `synth.js` (all sounds rendered in a worker).
- `bloxity.js` is the only file that touches the SDK and never throws; `env.js` is the only source of Bloxity URLs.

## Rules
- Nothing is ever sold for Gems, Robux or real money. Coins only.
- Never build what Bloxity draws (login, menu, settings, chat box, emote wheel, friends, avatar editor, ribbon popups). Never bind P. Keep the top left free; the HUD reads `onReservedAreas`.
- The middle of the screen stays clear during play; only short-lived text may appear.
- Budgets on phones: ~100 draw calls, ~150k triangles with shadows, no allocations in the frame loop, few large soft particles. Dull surfaces use Lambert materials on purpose (PBR doubled the cost on integrated GPUs).
- Every UI change: check 360x640, 375x812, 812x375, 768x1024, 1920x1080; touch targets at least 44 px.
- New sounds: add a recipe in `synth.js`; `master()` brings all to the same loudness, so set how loud something plays with `gain` where it is played. The tests render every one. New assets: record them in `ASSETS.md`.
- A change of a message or rule that old clients cannot handle: raise `RULES_VERSION`.
