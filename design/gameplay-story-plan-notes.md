# Gameplay and story plan: details that were only in the chat (prompt 100)

The plan pasted into the chat was longer than [gameplay-story-plan.md](gameplay-story-plan.md). These are the details it had that the file doesn't. Build from both.

## M1

- **Portrait:** bobs 1 px (`translateY(-1px)`) while the text types; no flicker when the face changes. Optional `genzo-ink.webp` after x1 (not made).
- **Emotes:** `CP.world.folk.emote(who, kind, dur = 1.8)`. Fires by itself on `arrive()` (heart or note; sweat or anger when the parcel was hurt), `pickUp()`, `chatter()`, and `say(..., { emote })`.
- **Voices:** gruff (low triangle + wood), elder (hollow wood + sub-sine), warm (wood + gentle rising triangle), bright (crisp wood + celesta sparkle), child (bouncy sine chirp), dog (soft small yip).
- **Text marks:** `*text*` needs a non-space inside both ends. `!text!` only opens at the start or after a space, `(`, `"` or `'`, and closes before the end or a space, `. , ? : ; " ' ) ] !`; `!FISH!!` shows a big `FISH!`. `~~` is never a mark.
- **Docked bubble:** when the speaker is out of sight or further than `talkAway`, set `b.docked = true` and move it to a bottom-centre `#bottomstack` (z-index 3), stacked above `#note` and `#doorprompt`. One docked bubble at a time; a newer one replaces it.
- **Cargo giver:** `Cargo.open({ place, giver: p, lines: job.give, expr })`. Doesn't block; Escape and the robot work as before.
- **Choices, 10 in scenes:** opening (2), firstEngine, openRoads (Ren), mendBridge (Aya/Ren), compareBoards (Chiyo/Kichi), blueBlack (Genzo), giveBiscuit (Genzo), blueLetter (Hinata), homecoming (Genzo/Hinata), everyone (Genzo). **5 on deliveries:** a1 (Hiro), c1 (Hiro), c4 (Kenta), d1 (Chiyo), s1 (Kichi). Road replies fade if ignored. The robot presses Enter every 1.1 s: first press reveals, second confirms choice 0.
- **Peek toast:** `#peektoast`, 6 s, its timer waits while paused; queued when a readable letter joins the bag; shown once the panel closes; never during Auto or a scene.
- **Letter papers:** `paper-genzo` (a4, c4, f3, k1, o1, x2, y7, lost pages p1 to p8, blueBlack, Hinata's blue letter; potato seal on o1 and y7; every `g` in a `loop-g` span; a corner ink blot). `paper-crayon` (Kenta: a3, b7, f2, l4). `paper-uo` (m3, l1). `paper-mio` (b6, n2). `paper-shaky` (Tomo y5). `paper-ruled` (Kaze y6, Sato j3). `paper-paw` (Mitsu y8, y11). `paper-soup` (Goro i5). `paper-formal` (Chiyo, Okami, Momo). `paper-urgent` (Hiro, Akari). Unfold: `paper-open`, 220 ms, `steps(4, end)`.

## M2

- `content.js:844`: drop the word "Test:" from the arcade line.
- **Drift numbers:** `drift: { from: .72, speed: .55, slip: .42, turn: 1.3, grip: .8, charge: .55, boost: 1.18, boostFor: .85 }`. When charged: `driftCharged = true`, 4 gold sparkles (the pool at `life.js:111`), `Audio.driftReady()`. On release: the boost, `tipv -= 2.4; sqv += 2.0`, 5 puffs, 4 gold sparks, `Audio.boost()`, flecks behind.
- **Ice:** at `moped.js:177` multiply `ice.coast` by `F.iceGrip || 1`. Per vehicle: rally `drift { from: .62, slip: .54, boostFor: .95 }`; biscuit, cafe, keisports `charge .48 to .50, boost 1.20 to 1.22`; parcelvan, posttrike, keitruck `hopScale .45, slip .24`; unicycle `hopScale 1.25`.
- **Humps:** west Hibari road (`R1w|s1`) 81.5, 216.2; east Hibari coast (`l2|l3`) 164, 199.5; north Hibari highway (`j1|m1`) 97, 181. Looks only: a hop through `lift()`, no collision, no `bump()`.
- **Shortcuts:** `terrain.js` `onShortcut()` gives road surface `'r'`; `moped.js:448` throws dust; `look.js:213` paints a worn earth track in the season's colours; small non-solid markers at each end, placed after `props.js:1054`.
- **Quiet trails:** road familiarity checked every 0.5 s in `Guide.update()`; `bend` (a turn over 28°) and `familiar` (seen 2 times or more) worked out on `t.line`. Darts hidden only on familiar straights more than 180 px from the target. Always shown: unfamiliar roads, turns, the last 180 px, off-road and shortcuts, waypoints, the shed and train guides, with Auto on, and for the first 2 deliveries.
- **Toss:** plain letters only (`parcel === 'letter'`, no meter, not bulky, not the puppy, not a passenger, not `stops`, kind plain or none). Reach 8.5 units (136 px), height difference under 2.2. Space or E (the honk button or a toss prompt on touch). Arc 2.4. The chime climbs within a 60 s chain. +5 coins, "Clean toss".

## M3

- Express: `expressFactor: 0.85`. Registered: 1.25 times bump sensitivity, a hanko thump on delivery.
- **Board:** road distances worked out once in `Cargo.open({ box: true })`. `CP.UI.drawDispatchMap(canvas, pins, focusId)` reuses the map's fog (`mapPaper`), draws the player, the pins of what's carried and what's on the board (coloured by kind or favour; no pin for an unfound clue; the camera for an untaken photo), and a pulsing ring with a dashed line for the one pointed at. Two shelves: Story post (1 to 9, click or drag) and Favours and rounds (`Post.boardExtras()`, hidden when empty). Enter or Space with no cursor still takes all of `Post.inBox()` and closes.

## M4

- **Clue:** "House with the goat" to Ine; "Lonely jetty angler" to Uki; "Where crows read the post" to the scarecrow. Found within 14 units: a chime, the ring shows, `post.restart()`.
- **Photo:** Fuji to Haru, the lighthouse to Teru, the falls to Mio. `Photos.take()` calls `Post.markPhoto(q.id)` and `post.restart()`.
- **Night or rain:** Goro's soup after dark; an umbrella in the rain.
- **Train or ferry:** a station mail pouch; Captain Nagi's sea parcel. `rail.js` and `ferry.js` call `Post.markTransit('train' | 'ferry')`.
- **Passengers:** Granny Haru and Kenta. `sits(passengerId)` in `vehicles.js`; blocked at `post.js:172` while carrying h1, z1 or another passenger.
- **Coin badge** `+n` on the gate card, the sticker card, the lost page and the postmark press.

## M5

- Multi-bridge spots: `changes.js:72, 130, 141`, `props.js:655`.
- Racks are drawn on the paper map under `show('shed')`. Kit: the express bell (cars yield wider and longer to the horn), the insulated box (warm and cold fade at 0.75), shock springs (bump damage at 0.7).
- **Rounds:** shapes 1x1, 2x1, 2x2, 3x1; express, registered, warm, cold, fragile. Save order in `post.js:18-45`: clean `state.upgrades`; clean `state.rounds` (`day, done, streak, offered, active`) before `bag.filter`; `jobOf(id) = J.get(id) || state.rounds.active[id] || null` in `bag.filter, shapeOf, sizeOf, takenIn, job, parcelOf, fromBox`.
