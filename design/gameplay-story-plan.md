# Master Engineering Plan: *Letters from Hibari* — Gameplay Loop & Dialogue Overhaul

> **Status:** Ready to build on Claude (no code modified yet). Every file path, line number, coordinate, save invariant, and robot constraint below is verified against branch `orch/review-fixes-combined` (`0.276v`, commit `41ade76`).
>
> **Portraits Asset Status (All 51 of 51 `.webp` Portraits Ready in `assets/portraits/`!):**
> - **All 17 core characters × 3 expressions (`neutral`, `happy`, `grumpy`) = 51 files** (`256×256` `.webp`, verified at both `128px` and `54px` in-game size on [`design/portraits/contact-sheet.png`](portraits/contact-sheet.png)):
>   `pip`, `genzo`, `hinata`, `ren`, `aya`, `hiro`, `mio`, `tetsu`, `haru`, `kenta`, `chiyo`, `kichi`, `kuro`, `akari`, `uo`, `nagi`, `mochi`.
> - The 20 secondary named NPCs and Road Crew render automatically via `CP.Portraits`'s procedural 24×24 voxel-matched pixel fallback (zero network requests for unlisted IDs).

---

## 1. Improved Prompt (per `CONTEXT.md` Rule 1)

> **Objective:** Transform *Letters from Hibari* from a linear A→B→C delivery chain with easily skipped text boxes into a tactile, choice-driven cozy delivery game with expressive, readable characters—while preserving all 76 story jobs, v0.275v/v0.276v save compatibility, `tools/check-data.js`, `CP.Robot.play()`, and `CP.Robot.auto()` at 76/76 with zero stalls or visual regressions.
>
> **Architecture & Deliverables (6 Independent, Verifiable Milestones):**
> - **M0 — `0.276v` Cleanup:** Fix the 10 Round-2 regressions/edge cases before layering new systems.
> - **M1 — Dialogue, Illustrated Portraits & Letter Overhaul:** Load illustrated `.webp` character portraits (3 expressions each) for the 17 core cast members + procedural 24×24 voxel-matched pixel fallback for secondary NPCs; add 9 floating world emotes; upgrade speech bubbles with XSS-safe kinetic text, punctuation micro-pauses, and 6 distinct voice synth archetypes; dock drive-by delivery bubbles instead of deleting them; embed giver portrait + speech inside `Cargo.open()`; add ~15 robot-safe 2-choice Pip replies; add 1-key Letter Peeking (`R`) with 10 character-matched stationery styles (including Genzo's blue-black looping `g`'s).
> - **M2 — Driving as a Toy:** Promote Arcade feel (`V`) to default (with `arcadeChosen` migration + `CP.Input.world` robot guard + collision sub-stepping); add readable drift-charge sparkles & boost bursts; add real `iceGrip` & drift personality per vehicle; add 3 safe road humps near Hibari; add 12 verified region-safe off-road shortcuts (`roadMask` bit 8, zero RNG shift); add Quiet Trails mode; add Drive-by Plain Letter Toss (`Space`/`E` on the move with rising combo chimes and zero fail state).
> - **M3 — Post Classes & Choice Dispatch Board:** Tag 12 existing jobs `express` and 8 `registered`; upgrade Post Boxes to a Choice Dispatch Board with kind badges, cached road distances, and a live fog-of-war mini-map preview (preserving instant `E → Enter` take-all); move `keitruck` unlock later (`after: 'e3'`), split Hinata's full-bag vs. seatless dialogue, and close `dbw|dbe` during the fallen cedar.
> - **M4 — 12 Handcrafted Side Favours & Collectible Economy:** Add 12 optional `side: true` favours (3 Clue, 3 Photo Postcard, 2 Night/Rain, 2 Train/Ferry, 2 Passenger lifts) and anti-farm-guarded one-time coin rewards for Torii, Lost Pages, Camera Stickers, and Postmarks (+810c).
> - **M5 — Island Coin Upgrades & Post-Game Morning Rounds:** Refactor `changes.js`/`props.js` for multi-bridge support; add 9 permanent Island Works upgrades (2 verified shortcut bridges, 4 regional vehicle swap racks, 3 kit upgrades); add endless post-`z2` Morning Rounds hydrated before save validation.
>
> **Verification Gates:** `node tools/check-data.js` exits 0; `CP.Robot.play()` and `CP.Robot.auto()` finish 76/76 with 0 stalls; old v0.275v/v0.276v saves load with `mended === false`; `CP.WorldCheck` confirms zero unintended world shift; desktop browser playtest passes with 0 console errors; `?v=` bumped uniformly across `index.html`; `tools/make-upload.py` packages `assets/portraits/*.webp`; `CONTEXT.md` & `VERSIONS.md` updated.

---

## 2. Recommended Git & Branch Workflow

- Current state: `main` is at `2104d49` (`0.275v`, with `stash@{0}` saved); `orch/review-fixes-combined` is at `41ade76` (`0.276v`, 53 commits across 28 files).
- **Recommended flow:**
  1. Branch `feat/gameplay-and-story-overhaul` off `orch/review-fixes-combined` (avoiding 28-file merge conflicts while leaving `main` and `stash@{0}` untouched).
  2. Execute one milestone per commit group (M0 → M5), running `node tools/check-data.js` after every milestone and both robots after M1, M2, M3, and M5.
  3. Only merge into `main` (and `git stash pop`) once all 6 milestones pass live playtest.

---

## 3. Milestone 0 — `0.276v` Regression Cleanup (10 Surgical Fixes)

| # | File & Line | Bug to Fix | Exact Fix |
|---|---|---|---|
| 0.1 | `src/systems/story.js:286` | Delivering `l5` + `l6` together double-pops `"The isles are talking"` card | Guard with `CP.Post.hintOnce('islesCard')` |
| 0.2 | `src/systems/music.js:826` | Tab switch on Title/Pause resets menu music to `0:00` & double-plays 1.5s | Remove `!hold` from `wantMenu` so `hold` pauses/resumes `menu.el` in place |
| 0.3 | `src/systems/story.js:668`, `src/world/world.js:69` | Mid-transit reload / Free Ride off at sea strands Mochi in ocean (`b4` softlock) | Skip auto-saving `post.state.where` while `aboard()` or `flying`; make `world.teleport()` bring following Mochi along |
| 0.4 | `src/postmarks.js:51, 134, 140-145` | Final stamp lacks close cooldown; 500ms `freeSpot()` yanks mouse cursor; `y=0.85` scored unclamped | Add 450ms `pressedAt` guard; wrap timer with `if (!pointer)`; clamp candidates via `keep()` before scoring |
| 0.5 | `src/feedback.js:212` | `Space` on focused `Close`/`Send now` steals focus into `<textarea>` | Exempt `(e.code === 'Enter' || e.code === 'Space')` on focused buttons |
| 0.6 | `src/minimap.js:112` | `paintRider()` clears 32-angle sprite cache on every lean/pedal step | Cache last `(body, dark, helmet)` and early-return if unchanged |
| 0.7 | `src/post-ui.js:209, 509`, `src/world/world.js:49` | Pressing `B`/`H`/`M` opens modals mid-cutscene (`story.moment`) | Guard `KeyB`, `KeyH`, and `KeyM` with `&& !CP.world.story.moment` |
| 0.8 | `src/ui.js:376, 448, 951` | `Play again` from Menu kills menu music, inherits `.titled` left-pin, wipes save without confirm | Keep `titleUp()` true when Play Again opened from Menu; clear `.titled` alignment; show whenever `Unlocks.state.finished`; confirm `Start again` |
| 0.9 | `src/world/world.js:206`, `src/systems/life.js:191`, `src/systems/sky.js:20, 52` | Tyre hiss plays while flying; honking sheep quacks; late dry night festival breaks into dawn | Gate tyre hiss on `!CP.Terrain.flying`; `startle()` calls `CP.Audio.baa()`; bound `Sky.toNight()` at `into() < CYCLE - 30` & pause `Sky.update()` during `story.moment` |
| 0.10 | `src/cargo.js:200`, `src/post-ui.js:295` | `Post (n)` tab count goes stale after taking/returning letters; double `Audio.page()` on open | Update Post tab label inside `render()`; remove duplicate `CP.Audio.page()` in `openBox()` |

---

## 4. Milestone 1 — Dialogue Overhaul, Illustrated Portraits & Tactile Letter Peeking

### 4.1 Illustrated `.webp` Portraits (`assets/portraits/*.webp` + `assets/portraits.js`)
- Load `assets/portraits.js` right after `assets/icons.js` (`index.html:52`) and update `tools/make-upload.py` to bundle `assets/portraits/*.webp`.
- **File layout:** `assets/portraits/<id>-<expr>.webp` (`256×256`, `#fcf5e8` warm cream background, quality 88).
  - **All 17 core characters (51 `.webp` files) are generated, sliced, and ready in `assets/portraits/`:** `pip`, `genzo`, `hinata`, `ren`, `aya`, `hiro`, `mio`, `tetsu`, `haru`, `kenta`, `chiyo`, `kichi`, `kuro`, `akari`, `uo`, `nagi` (`nagiPort` aliases `nagi`), `mochi`.
- **Rendering container:** `<span class="portrait">` sized `calc(var(--u) * 18)` (~54×54px) inside `.bubble`, `.cargogiver`, and `.shedpanel`, with crisp `--px` `--ink` border and `node.setExpr(expr, talking)` API (switches expression across queued lines + gentle 1px bounce while typing).
- **Zero-404 dual-tier loader:**
  - Explicit registry `CP.Portraits.FILES = { pip: 1, genzo: 1, hinata: 1, ren: 1, aya: 1, hiro: 1, mio: 1, tetsu: 1, haru: 1, kenta: 1, chiyo: 1, kichi: 1, kuro: 1, akari: 1, uo: 1, nagi: 1, mochi: 1 }`. Zero network requests for unlisted characters.
  - **Procedural 24×24 voxel-matched pixel fallback** auto-renders all 20 secondary named NPCs (`fumi`, `nao`, `sana`, `goro`, `tono`, `sato`, `momo`, `shio`, `ebi`, `nami`, `teru`, `yuki`, `okami`, `sumi`, `tomo`, `kaze`, `uki`, `ine`, `kama`, `ume`, `mitsu`) + Road Crew directly from `MANIFEST.people[id]` colors & hats—and acts as an instant zero-flicker/zero-broken-image fallback for `.webp` portraits while loading or on `onerror`.
  - **No portrait** for pure narrator (`!who.id`), `thing: true` props (`scarecrow`, `fox`), or unnamed ambient crowd chatter.
  - Add `id: 'pip'` to the two `pip` speaker objects in `src/systems/story.js:63` and `story.js:419`.

### 4.2 Kinetic Speech Bubbles, Punctuation Pauses & Voice Archetypes
- **CSS Trap Fixed (`src/ui.css:94`):** Rename `.bubble span` → `.bubble .bline` (`display: block; min-height: 1.2em;`) so inline kinetic spans flow horizontally instead of stacking vertically.
- **Zero-Reflow, Word-Wrap-Safe, 100% XSS-Safe Renderer (`src/post-ui.js`):**
  - Pre-build each line once into `<span class="kw">` word wrappers (`display: inline-block; white-space: nowrap`) containing `<span class="kc">` char spans (`visibility: hidden` → `.on` `visibility: visible`), using strictly `document.createElement` + `.textContent` (**zero `innerHTML`**).
  - **Collision-free `parseKinetic(raw)`:** `*text*` → `.kt-shake`, `~text~` → `.kt-wave` (rejects `~~` so `~~~~~~` stays literal), boundary-checked `!text!` → `.kt-big` (0 false positives on existing `content.js` exclamation prose), strict allowlist `[red|blue|ink|gold|green|muted]text[/]`. Respect `@media (prefers-reduced-motion: reduce)`.
  - **`scene()` skip-typing fix (`src/post-ui.js:104-106`):** Call `finishBubble(b)` instead of `b.line.textContent = b.text`.
- **Micro-Pauses (`src/post-ui.js:47-55`):** `, ; :` → `0.12s`; dots in `...` → `0.09s`; sentence-ending `. ! ?` → `0.23s`. Base rate `50 chars/s` (`gruff`/`elder` `42`, `bright`/`child` `58`).
- **6 Voice Archetypes (`src/systems/audio.js:392`, backward-compatible `blip(voice, style, mood, emph)`):** `gruff`, `elder`, `warm`, `bright`, `child`, `dog`.

### 4.3 Floating 3D-Projected World Emotes (`assets/icons.js`, `src/world/folk.js`)
- Add 9 framed 11×11 pixel sprites (`emBang`, `emQuery`, `emHeart`, `emAnger`, `emSweat`, `emNote`, `emDots`, `emBread`, `emFish`) to `assets/icons.js`.
- Draw inside `CP.Folk.drawTop(g, W, H, time)` (`folk.js:200`, after night multiply) using WebGL2-safe `globalAlpha` + `drawImage` (always restoring `globalAlpha = 1`), offsetting `(+8, -6)` when a quest mark is also present.

### 4.4 Fixing Drive-By Ghost Bubbles & Cargo-Covers-NPC Collision
- Raise `tuning.talkAway` (`16 → 24`); pass `{ pin: true }` on delivery/pickup/ferry-lap `speak()` calls so when the speaker leaves viewport/earshot, the bubble docks into a non-overlapping bottom-center `#bottomstack` slot (clear of `#thanks` top-right) instead of deleting mid-sentence.
- When `story.pickUp()` opens `CP.Cargo.open({ place })`, skip the hidden world bubble and render a compact `.cargogiver` strip (portrait + name + kinetic line) right below `<h2>` in `src/cargo.js:135`. Add reactive Genzo portrait beside `.quip` in `openShed()` (`post-ui.js:494`).

### 4.5 ~15 Tiny 2-Choice Pip Replies (100% Robot-Safe)
- Support `{ text, expr, emote, choices: [{ label, reply, expr, emote }, ...] }` across **10 modal scenes** (`opening` ×2, `firstEngine`, `openRoads`, `mendBridge`, `compareBoards`, `blueBlack`, `giveBiscuit`, `blueLetter`, `homecoming`, `everyone`) + **5 non-blocking deliveries** (`a1`, `c1`, `c4`, `d1`, `s1`).
- `.bubble.modal { z-index: 7; pointer-events: auto; }` sits above `#catcher` (`z-index: 6`).
- Two-step reveal: pressing a key while typing calls `finishBubble(b)` only; then `Digit1`/`Digit2`, `Arrow` + `Enter`/`Space`, or click confirms (default `sel = 0`, so `CP.Robot`'s `Enter` auto-advances with zero edits to `robot.js`). Non-blocking road replies are click/tap-only (avoiding `pilot.js:62` `Digit1-9` trail hotkeys) and suppressed during `pilot.on`.

### 4.6 Tactile Letter Peeking (`KeyR`) & 10 Stationery Styles
- Bind `KeyR` on the road (`post-ui.js:208`) and in Backpack (`post-ui.js:515`) to `peekLetter()`; add `['R', 'Peek at a letter in your bag']` to `keyList`. Show non-modal 6s `#peektoast` (`Letter from Hiro — [R] Peek`) after closing a post box / receiving a letter.
- Fix `readLetter(job, o = {})` (`post-ui.js:650`): return straight to road when `o.fromRoad` is true; accept `R`/`Esc`/`Enter`/`Space`; `←`/`→` flips between carried letters.
- 10 character-matched stationery styles (`paper-genzo` with blue-black `#25345c` ink + safe DOM `<span class="loop-g">g</span>` looping descenders + SVG potato seal on `o1`/`y7`; `paper-crayon`; `paper-uo`; `paper-mio`; `paper-shaky`; `paper-ruled`; `paper-paw`; `paper-soup`; `paper-formal`; `paper-urgent`) + `@keyframes paper-open`.

---

## 5. Milestone 2 — Driving Feel, `iceGrip`, Humps, 12 Shortcuts, Quiet Trails & Drive-by Toss

- **Arcade Default + Safety (`unlocks.js`, `moped.js`, `audio.js`, `content.js`):**
  - `arcade: true, arcadeChosen: false` migration in `unlocks.js` (so returning players upgrade automatically unless they toggle `V`).
  - Guard Arcade drift (`moped.js:307`) & windup (`:291`) with `&& !CP.Input.world` (keeps `CP.Robot.play()` untouched).
  - Sub-step movement (`moped.js:250-255`) into `<= 5 px` chunks (prevents high-speed boost tunneling).
  - Fix stopped-turning symmetry (`moped.js:174, 226`) so stopped two-wheelers (`speed < 10`) can pivot while coasting ties to speed, matching trikes/rickshaw.
  - Drift-charge sparks (`driftFor >= 0.55s` → 4 `'gold'` bits + `CP.Audio.driftReady()`) & boost burst (`1.18×` for `0.85s` + pitch kick + 5 puffs + 4 sparks + `CP.Audio.boost()`).
  - Wire `iceGrip` (`jeep: 2.6`, `keisports: 2.2`, `jinriki: 2.0`, `rally: 1.65`, `keitruck: 1.35`, `cafe: 0.85`; fix `moped.js:177` coasting ice grip) + per-vehicle `F.drift` / `F.hopScale`.
- **3 Safe Road Humps Near Hibari (`assets/plan.js`, `src/world/land.js`):**
  - Inject `PLAN.humps` right after `land.js:790` (after road smoothing, before bridge decks & `slope > .62` rock check; max slope `0.29 << 0.62`): `[81.5, 216.2]` (`r: 3.2, tall: 0.60`), `[164, 199.5]` (`r: 3.4, tall: 0.62`), `[97, 181]` (`r: 3.4, tall: 0.60`).
- **12 Verified Region-Safe Shortcuts (`PLAN.shortcuts`, `half: 10`, `roadMask` bit 8 + `DECAL = 8`, zero rail/river/building crossings, zero RNG shift via `leaveOut`/`ghost` in `props.js`):**
  1. `hibari_south_cut` (`west`): `[[136, 204], [135, 224], [136, 250]]`
  2. `hibari_east_cut` (`west`): `[[172, 201], [173.5, 223], [172.5, 244]]`
  3. `plains_scarecrow_cut` (`west`): `[[84, 186], [86, 168], [86, 150]]`
  4. `akagura_meadow_cut` (`west`): `[[77, 183], [80, 200], [82, 216]]`
  5. `west_coast_trail` (`west`): `[[26, 163], [19, 183], [18, 198], [22, 218], [29, 231]]`
  6. `mizuno_nishi_cut` (`west`): `[[26.5, 101], [27, 121], [35.5, 137.5]]`
  7. `tea_ne_forest` (`desert`): `[[236, 17], [245, 24.5], [257, 29]]`
  8. `chaya_spring_cut` (`desert`): `[[197, 56.5], [208, 56], [219, 57], [228, 55]]`
  9. `inari_north_path` (`ruins`): `[[167, 139.5], [166.5, 145], [167, 150.5]]`
  10. `oldtown_alley_cut` (`city`): `[[394, 177], [396, 188], [398, 200]]`
  11. `matsumi_watchtower_cut` (`snow`): `[[414, 42], [429, 42], [445, 38]]`
  12. `yukimura_fuji_cut` (`snow`): `[[346, 50], [356, 51], [366, 51]]`
- **Quiet Trails (`post.js`, `guide.js`, `post-ui.js`):** 3-state `trailMode()` (`quiet` default → `full` → `off`), segment familiarity in `state.seenSegs = {}`, pure render-time dart filter in `Guide.mark()` (hides darts only on familiar straightaways `> 180 px` from target; always draws turns, approaches, shortcuts, waypoints, Auto, and first 2 deliveries).
- **Drive-by Plain Letter Toss (`story.js`, `folk.js`, `world.js`, `audio.js`, `post.js`):** Separate `this.tossTarget` (NOT `this.door`!) within `8.5 u` and `< 2.2` height diff for plain letters only; `Space`/`E` flings high `arc: 2.4` via `folk.fly()` with 4 gold sparkles, rising pentatonic chime `CP.Audio.toss(chain)`, and `+5c` `"Clean toss"` bonus; auto-delivery at `3.4 u` untouched (zero fail state).

---

## 6. Milestone 3 — Post Classes & Choice Dispatch Board

- **12 Express (`kind: 'express'`):** `c2, e4, e5, m2, k2, w1, n1, l1, j4, y1, y4, y13` (`0.85×` clock, exempt from `post.restart()`, `+5` base + `+15` Swift bonus).
- **8 Registered (`kind: 'registered'`):** `e1, s4, k1, o1, x1, l6, y7, y10` (tracked Care meter + `1.25×` bump sensitivity, `+10` base + `+15` intact Care bonus, hanko sound; still auto-delivers at `ringPerson`).
- **Choice Dispatch Board (`cargo.js`, `ui.js`, `post-ui.js`):** `.dispatchwrap` pairing `boxList` + `160×104` `CP.UI.drawDispatchMap()` fog-of-war pin preview; road distances cached once on `open()`; separate Story Post (`Post.inBox()`) & Favours/Rounds (`Post.boardExtras()`) shelves; `Enter`/`Space` with `!cursor` still runs `takeAll()` on `Post.inBox()` only.
- **Rebalance & Fixes:** Move `keitruck` unlock `after: 'b5'` → `after: 'e3'`; split Hinata's full-boxes vs. seatless refusal line; close `dbw|dbe` in `changes.fellTrees()` / open in `clearTrees()`; in `tools/robot.js`, filter `main = CONTENT.jobs.filter(j => !j.side)` and weight `express` at `0.55`.

---

## 7. Milestone 4 — 12 Handcrafted Side Favours & Collectible Coins

- **12 `side: true` Favours (`source: 'box'`, skippable & returnable anytime, ignored by `takeAll()` & robots, ~55–65c each ≈ 700c):**
  - 3 Clue (`favour: 'clue'`, hidden trail & `'???'` until `< 14 u`)
  - 3 Photo Postcard (`favour: 'photo'`, `photos.js:23` keeps active if `post.needsPhoto(q.id)`, `Photos.take()` calls `Post.markPhoto(q.id)`)
  - 2 Night/Rain (`favour: 'weather'`, `when: 'night' | 'rain' | 'nightOrRain'`)
  - 2 Train/Ferry (`favour: 'transit'`, marked by `rail.js` / `ferry.js`)
  - 2 Passenger Lifts (`favour: 'passenger'`, dynamic villager palette in `vehicles.js` + strict double-passenger guard against `z1`/`h1`)
- **One-Time Collectible Coins (+810c, anti-farm guarded before write):** 14 Torii × `15c` (+`50c` for 14/14 = `260c`), 8 Pages × `20c` (`160c`), 12 Stickers × `15c` (`180c`), 21 Postmarks × `10c` (`210c`).

---

## 8. Milestone 5 — Island Coin Upgrades & Post-Game Morning Rounds

- **Multi-bridge refactor (`changes.js`, `props.js`):** Replace single-bridge `.find(r => r.closedKey)` with `Map(closedKey -> bars)` checking `r.upgrade ? CP.Post.hasUpgrade(r.upgrade) : CP.Post.did(r.until)`.
- **9 Island Upgrades (`CONTENT.upgrades`, `state.upgrades = {}`, checked via `CP.Post.hasUpgrade(id)`, `1,580c` total):**
  - 2 Shortcut Bridges (verified clear of rail & ferry): `bridgeLight` (`220c`, after `l2`, `dr9 [224,63] ↔ lh4 [236,92]`) and `bridgeEast` (`260c`, after `y1`, `sn10 [446,38] ↔ hNE [443,95]`).
  - 4 Regional Vehicle Swap Racks (`door.kind === 'rack'`, swap-only shed): `rackChaya` (`120c`, `c2`), `rackOldtown` (`160c`, `s5`), `rackIsles` (`150c`, `x2`), `rackYukimura` (`200c`, `y1`).
  - 3 Kit Upgrades (`Island Works` tab in Genzo's shed; default tab stays `Vehicles` for robots): `upgradeExpressBell` (`140c`, `b5`), `upgradeInsulatedBox` (`150c`, `s3`), `upgradeShockSprings` (`180c`, `s5`).
- **Post-Game Morning Rounds (`state.rounds`):** Unlocks after `did('z2')`; 3–4 mixed-shape procedural jobs/day (~200c/day); sanitized **before** `bag.filter` via `jobOf(id)`; never written to `state.done`.
- **Total Economy:** Sinks `4,930c` (`3,350` shop + `1,580` upgrades) vs. pre-ending earnings `~4,470c` (`2,550` story + `410` post classes + `810` collectibles + `700` favours) + `~200c/day` Morning Rounds.

---

## 9. 18 Bug-Prevention Invariants & Verification Suite

1. `.bubble span` → `.bubble .bline` (`ui.css:94`).
2. `.bubble.modal { z-index: 7; pointer-events: auto; }` above `#catcher` (`z-index: 6`).
3. Boundary-checked `!big!` and `~~` rejection in `parseKinetic()` (0 false positives in `content.js`).
4. `.kw` word wrappers (`white-space: nowrap`) + pre-built hidden `.kc` spans (zero mid-word breaks or jitter, zero `innerHTML`).
5. `scene()` reveal keypress calls `finishBubble(b)` without confirming a choice on the same press.
6. Modal choices use `Digit1`/`Digit2`; non-blocking road replies click/tap only (avoids `pilot.js:62`).
7. `readLetter(job, { fromRoad })` closes back to road instead of `openBagAgain()`.
8. `CP.Portraits.FILES` explicit opt-in map + instant pixel fallback + silent `onerror` (0 404s).
9. `arcadeChosen: false` migration in `unlocks.js` for returning players.
10. Guard Arcade drift/windup with `!CP.Input.world` (`CP.Robot.play()` safety).
11. `<= 5 px` movement sub-stepping in `moped.js` (zero high-speed boost tunneling).
12. `PLAN.humps` injected after `land.js:790` with max slope `<= 0.29` (below `0.62` rock threshold).
13. `PLAN.shortcuts` on `roadMask` bit 8 + `DECAL = 8` + `leaveOut`/`ghost` (never in `ways`/`clearings`, zero RNG shift).
14. `this.tossTarget` kept separate from `this.door`; racks/upgrades use `door.kind === 'rack' | 'upgrade'` (`robot.js:162`).
15. `state.rounds` hydrated **before** `bag.filter` using `jobOf(id)`.
16. `hintOnce()` keys strictly `/^[a-zA-Z]+$/`; upgrades use `hasUpgrade()` (`check-data.js:79, 82`).
17. Double-passenger block in `fits()` + pre-write `!state.stickers[id]` anti-farm check in `putSticker()`.
18. Multi-bridge `Map` in `changes.js` & `props.js`.

**Verification commands before merge:**
- `node tools/check-data.js` (exit 0)
- `CP.WorldCheck.sum()` diff check
- `await CP.Robot.play({ max: 3600, ladder: ['postscoot', 'keitruck', 'parcelvan'] })` → 76/76, 0 stalls
- `await CP.Robot.auto({ max: 7000 })` → 76/76, 0 stalls
- Seeded v0.275v & v0.276v save reload check (`mended === false`)
- Desktop browser playtest (1280×800, 0 console errors) + uniform `?v=` bump in `index.html` + `python3 tools/make-upload.py`
