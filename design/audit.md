# Audit: the whole game at 0.248v

**Since this audit:**

- 0.249v - No dead ends fixed 1.1, 1.2, 1.3, 1.4, 2.4 and Genzo's signature (section 4), and the Auto-only robot now finishes the whole game.
- 0.250v - Settling in did the comfort version: the title card with keys, sound and pause (3.2), save to a file (1.5), one big trail (3.1), and from 3.4 the bag's fixed foot, names on parcels, the shed's view of every vehicle, no counters during the opening, a floor under small type, and a page icon and description. It also fixed one more way to lock a level crossing, which this audit missed: stopping at a shut barrier on the wrong side of the road. Two things in 3.4 wait for a yes or no: place names on the map, and the Google font.
- 0.251v - A fair clock did the balance step: the Swift clock starts again at every stop (2.1), and the floor is 15 seconds (2.2). **2.3 was wrong:** see the note under it. Place names on the map now wait until you've been there (3.4).
- 0.252v - A quicker start did the speed step: loading is about 40% quicker on a return visit (section 6, steps 1 and part of 3). **Two things in section 6 were wrong or too hopeful:** the slowest single thing in loading was a search for where rails cross roads, which no cache was needed for; and the lit windows' second picture was cheap, so drawing it once made no difference that could be measured on this Mac.
- 0.253v - The bug hunt and 0.254v - Stray lines did part of the bug hunt (sections 7 and 8): Auto's false stalls, four story lines, the data check, the other-browser check page, faint streaks in the air at square camera angles, and hay bales, signposts and the paint crew off the railway and roads. The two checking agents were stopped part-way; what's left is at the top of `design/visual-bugs.md`.
- Everything else here is still open: 2.5, 3.3, sections 4 and 5, the rest of 6, and 7 and 8.

Asked for on 10 November 2026 (prompt 25): "check everything in the game, Visuals, visual issues, UI, UX, story, gameplay elements, code, performance and how to improve performance, lingering issues and so on." Nothing in the game was changed for this report.

## In short

The game is in good shape. The whole story plays from the first train to the last line, the data has no broken links, the text is strong, and frame times are comfortable. But the audit found **two bugs that can stop a player for good**, and one of them is in the train lesson added in 0.247v.

**49 findings: 3 bad, 13 medium, 33 small.** Fix these first, in this order:

1. **A level crossing can lock up for good** (bad). You wait at the barrier, the train waits for you, and neither ever moves. Auto never gets out of it.
2. **The train lesson's trail runs along the railway track** (bad). It should run along the path to the platform. Auto follows it into the fence and stays there.
3. **Saying "not now" to the train leaves you with no trail at all** (medium). The trail keeps pointing at the platform you're standing on.
4. **A save the game can't read gives a blank page** (bad if it happens). There's no message and no way to start over.
5. **Saves live in one browser only** (medium). There's no way to back one up or move it.
6. **The speed stamp punishes carrying several parcels** (medium). The robot lost it on 25 of 76 jobs.
7. **A full van covers the road in trails** (medium). Nine trails and nine distance tags at once.
8. **No title screen, no list of keys, no pause** (medium). Keys are taught once and never shown again.
9. **Genzo signs Nagi's letter, which spoils a later line** (small, my mistake in 0.247v).
10. **Loading blocks for 2.3 to 3.4 seconds** (medium). Two thirds of it is building the land from scratch every time.

![The crossing that locked up, the trail on the track, nine trails at once, and the bag with nine parcels](audit/bugs.jpg)

## How it was checked

- **Code and data:** every file parsed; the page's script list held against the files on disk; a script that cross-checks every job, person and place; searches for leftovers and risky code.
- **Play:** the robot played the whole game from the very start. A second robot played with Auto only, pressing nothing but the Auto button.
- **Performance:** frame times measured at 8 places, standing still, turning, by day and at night, and on 4 rides. Loading timed step by step. Memory read at each stage.
- **Visuals:** 49 spots photographed from four sides (the places changed since the last full visual run, the open bug spots, the main towns, five by night), two turning tests, and a check of all 15,614 fixed objects against roads, rails and water.
- **Screens:** every card opened at 1280 by 720 and 1024 by 600, with a script that looks for clipped text, things off the screen and tiny type. Each card opened and closed 10 to 15 times in a row.
- **Story:** all 76 jobs, every person's lines, every scene and every hint read through (11,900 words).
- **Saves:** three damaged saves loaded on purpose.

What it couldn't cover is at the end.

## 1. Bugs that can stop a player

### 1.1 A level crossing can lock up for good (bad)

- **What happens.** A train stops short of a crossing when somebody is on it. But "on it" reaches as far out as the barrier itself. So a vehicle waiting at a lowered barrier counts as on the crossing. The train waits for it, the barrier stays down for the train, and nothing ever moves again.
- **Where.** Seen at the loop line's crossing north of Inari-mae (111.5, 147.9), twice. It can happen at most crossings: the barriers stand 10 to 27 map pixels from the track, and the "somebody's on it" zone is 21 pixels plus half your vehicle's length. That's 23.4 for the kick scooter, which stood at 23.
- **Proof.** The robot's kei truck locked there from 1,042 game seconds to the end of its run (9 November). Today Auto on the kick scooter locked there on job 16, between 12 and 26 minutes into the game, and was still there when the run ended on day 17, with all three of the line's trains stopped. The first picture above is that moment.
- **How bad.** Bad. Riding by hand, backing away from the barrier frees it, if you think to. Auto never backs away, so Auto users are stuck until they take over.
- **Fix (small).** In `src/world/rail.js`, make `occupied()` (line 461) end short of the barrier line, so only something between the two barriers counts. As a safety net, if a train has waited more than about 10 seconds for a crossing, lift the barrier blocks (line 693) and let whoever is there leave.

### 1.2 The train lesson's trail runs along the railway track (bad, from 0.247v)

- **What happens.** With Mio's letter in the bag, the trail goes to Hibari station. From the level crossing by the red torii it runs along the track bed, inside the fence, where nobody can ride. The real way is the paved path a little further on.
- **Where.** From the crossing at (123.4, 207.5) to the platform at (125, 222). Code: `byTrain` in `src/world/guide.js`, line 43.
- **Proof.** Second picture above. Auto on the kick scooter drove to (122.5, 211.9) and pushed at the fence for 70 seconds, twice. In the Auto-only play-through it stayed there for six game days.
- **How bad.** Bad. It's the first thing the new lesson shows, and it's wrong. By hand you'd find the path. Auto doesn't.
- **Why I missed it.** In 0.247v I checked the lesson with the robot, which finds its own way, and from a picture where the track bed looked like a path. I never ran Auto on it.
- **Fix (small).** Send the trail to the end of the paved path, then onto the platform, or put the platform paths into the road network so every trail to a platform uses them.

### 1.3 Saying "not now" leaves no trail to the mill (medium, from 0.247v)

- **What happens.** If you shut the station map without picking a stop, the trail still points at the platform, where you already are. Its length is zero. Nothing shows the road to the mill until you happen to get within 30 units of Mizuno. Auto just sits there, switched on.
- **Proof.** Tested: after Esc, the trail read "b1 to 125, 222, 0 left", the map didn't open again, and Auto stayed on at the same spot.
- **Fix (small).** Shutting the station map without choosing ends the lesson, and the trail goes by road.

### 1.4 A save the game can't read gives a blank page (bad if it happens)

- **What happens.** If the bag holds a job that no longer exists, the game stops while loading. The page is blank. "Start over" is inside the bag, which can't open, so the only way out is to clear the browser's data by hand.
- **Proof.** Two damaged saves tested: an unknown job in the bag, and fields of the wrong kind. Both gave a blank page, with errors starting at `src/systems/post.js` line 32. An unknown job in the "done" list and an unknown vehicle were both fine.
- **How likely.** Not likely today. It becomes likely the day a job is renamed or removed while friends have saves.
- **Fix (small).** On loading, drop anything in the bag or the done list that isn't a real job. Wrap loading so any failure shows a card: "This save can't be read. Start over?"

### 1.5 Saves live in one browser only (medium)

- **What happens.** The save is kept in the browser's own storage for that site. There's no copy, no export and no import. Clear the browser, change browser or change computer, and it's gone.
- **Proof.** When the app restarted for this session, its browser pane came up empty. Your 70-job save was not in it. It may still be in your own browser, if you play there.
- **Fix (small to medium).** "Save to a file" and "Load from a file" buttons. The save is small text, so this is easy.

## 2. Gameplay

The robot's full game: all 76 jobs, 199 of 228 stamps, 47.5 minutes of game time, 354 bumps, no errors. It bought the post scooter at 3 minutes, the kei truck at 12, the post trike at 21, the parcel van at 25 and all three engines.

### 2.1 The speed stamp punishes carrying several parcels (medium)

- **What happens.** Each parcel's clock starts the moment you take it, and its time is worked out as if you rode straight there. Take four at once and only the first can be on time. But bigger vehicles and the "two on one trip" bonus tell you to take four.
- **Proof.** The robot lost the speed stamp on 25 of 76 jobs, nearly all while carrying several. It lost the care stamp on only 4.
- **My view.** This is the biggest balance problem. The game rewards a bigger vehicle with coins and takes it back in stamps.
- **Fix (small to medium).** Run a parcel's clock only while it's the next stop, or give each parcel extra time for every stop ahead of it.

### 2.2 The 9-second floor is too tight for the shortest jobs (small)

- Akari's letter to Kuro goes "two doors along". It took 10 seconds and was late. The soup took 15 and was late. A few seconds of turning round costs the stamp. Raise `swiftLeast` in `content.js` from 9 to about 15.

### 2.3 Coins arrive when there's nothing left to do (medium)

> **Checked again for 0.251v: this finding was wrong.** The numbers below are the robot's coins in hand, which pile up once it has bought everything on its shopping list at about 22 minutes. What it earns is steady: 680, 760, 720 and 640 coins in the four quarters of the game. Pay was left as it is.

- **Proof.** The robot had 215 coins at 30 minutes and 1,440 at the end, 17 minutes later. A whole game earns about 2,800 coins, and every vehicle and engine in the shed costs 3,025 together, so the totals are well matched. The timing isn't: most of the money comes in the last third.
- **Why it matters.** The fun vehicles cost 180 to 280. Most players can only afford them when the story is nearly over.
- **Fix (a tuning job).** Pay more early and less late, or give a reason to keep riding after the ending.

### 2.4 Auto doesn't notice it's stuck (medium)

- Auto has a "stuck, handing back" rule, but pushing at the fence at Hibari station it jittered just enough to count as moving. And waiting at a barrier has no time limit at all. Both times it stayed switched on, silently. It should hand back with a line after about 10 seconds of getting nowhere.

### 2.5 Smaller things

- **Two thirds of the jobs are letters** (50 of 76). Only 17 jobs carry something to keep whole, warm or cold. That's fine for the story, but it means care matters in fewer than one job in four. Small.
- **The mill and back is still the longest stretch** (k4 and k5). The robot carried k4 for 298 seconds. It's a train ride now, but nothing tells you. The train trail from 1.2 could work for any long job. Small.
- **Riding times are healthy.** Jobs handed over by a person take 23 seconds in the middle case and 72 at most, at the pace speed stamps are worked out at.

## 3. Screens (UI and UX)

Everything fits and reads at 1280 by 720: no clipped text, nothing off the screen. Opening and closing every card 10 to 15 times left nothing behind and never jammed the controls. The cards themselves are clear.

![The bag, the shed, the map and the cargo card](audit/screens.jpg)

### 3.1 A full van covers the road in trails (medium)

- With nine parcels there are nine coloured trails, nine distance tags and a list of addresses a third of the screen wide. Third picture at the top.
- **Fix (medium).** Draw the next stop's trail in full and the rest faintly, or only on the small map. Keep "Go" in the bag for choosing.

### 3.2 No title screen, no list of keys, no pause (medium)

- The game opens straight into the story. Sound is a switch inside the bag. Keys (B, M, G, E, H, C, K, R, Shift, 1 to 9, F) are each taught by one hint, once. Forget one and there's nowhere to look.
- **Fix (small to medium).** A title card with Continue, New game, Sound and Keys. Put the key on each button too: "Bag (B)".

### 3.3 Lesson hints are on a real-time clock and show once (small)

- A hint goes after its seconds whether or not you saw it (`src/ui.js` line 298). Look away, or switch windows, and the train or ferry lesson is gone for good. Keep a lesson up until it's done, or bring it back while you stand on the platform or the pier.

### 3.4 Smaller things

- **The bag with a full van** scrolls, and Close and the sound switch end up below the fold. Fourth picture at the top. Keep them in a fixed foot. Small.
- **Cargo tiles have no names.** Hovering a parcel doesn't say whose it is. You match colours with the list. Small.
- **The shed shows 17 vehicles one at a time.** Comparing means stepping through them. A row of small pictures would help. Small.
- **The counters and buttons show during the opening scene,** before the game has begun. Small.
- **Type gets small in a small window.** At 1024 by 600 the smallest is 10 pixels. Small.
- **Place names show on the map before you've been there** (Mount Fuji, Castle Hill, the Fish Market). You asked for names on top, so this may be meant. Worth a yes or no.
- **The font comes from Google** (`index.html` lines 8 to 10). It's the game's only outside request. Offline it falls back to a plain font and the layout shifts a little. Small.
- **No icon and no description** for the page, which matters once it's hosted and shared. Small.

## 4. Story and text

The writing is the strongest part of the game. Every voice is its own, the running jokes pay off, and the three turns land in the right order. The numbers that matter hold together: forty years, three years, thirty-one years, Kaze's reports 1,107 to 1,111, Akari's lanterns down to five hundred, Okami's ninth and tenth time of asking.

- **Genzo signs Nagi's letter (my mistake, 0.247v).** The new job a4 is signed "Genzo", and its note says so. But later Kuro says of another letter: "Forty years, and that's the first thing he's ever signed." Take the signature off a4 and say so in its note. The looping g's can stay as the clue. Small, and quick.
- **"The little red train"** in Mio's and Uki's lines: the train you ride is always silver and green, on every line. I took it out of the lesson in 0.247v. These two older lines are still there. Small.
- **Four hundred and twelve, twice.** Akari has "four hundred and twelve to go", and Aya counts "four hundred and twelve letters". If that's not meant, change one. Small.
- **Teru says the same closing line twice** if you bring the oil and the lantern together: "Oil and a good glass, and she'll shine again. Come back after dark." Small.
- **"The ferry captain in Old Town"** (Hiro, job n1). Nagi is at Minato Harbour. Small.
- **Granny Ine's "1998"** is the only real year in the game. Funny, but it dates the island. Your call.
- **The plan says your age is never said** (`design/story.md`). The opening says sixteen, which you chose. The plan is out of date, not the game.
- **Lost letters** are in the roadmap as a collectible and a clue. They aren't in the game. The blue-black scene carries the clue without them.

## 5. Visuals

**Nothing new and serious.** Everything built since the last full visual run looks right from four sides: both lift bridges, the Sakura channel, all eight piers, the new street and the terrace cut, the five new people's spots, and Nagi's spot at Hibari. Night looks good in the square, the city, the harbour and at the post office.

![Day: the Wajima lift bridge, the Sakura channel and two piers](audit/spots-day.jpg)

![Night: the square, the city, the harbour and the post office](audit/spots-night.jpg)

**The object check:** of 15,614 fixed objects, none stands on a railway. One small thing and one thin block stand on a road. The first is the torii over the road by the fountain roundabout (369, 154), which is meant to. The second is at a junction in the White Hills (349, 57), and the pictures of it showed nothing wrong. No road has a step in it anywhere along its middle.

**Still open from earlier reports:**

- Sloped roofs show each step as a dark line, clearest on the brown roofs in the city as the camera turns. Medium. It's the voxel look. The fix is to light roofs by their slope.
- A bare patch of forest floor with no forest on it, by Kagami Lake (44, 40). Small. Third row of the picture below.
- A power pole crowds the red torii on the islet (222, 232). Small.
- The railway fence at Inari-mae runs down the cliff. Small. Not judged this time: four views were too small to tell.
- Sheep leaving their pens, and brown lines in the lake: not seen this time, but not proved gone.

![Lantern Square, Inari-mae, Kagami Lake with the bare patch, and the waterfall](audit/spots-old-bugs.jpg)

**New and small:** from some sides the sloping piers look bowed, like a sagging plank (Lighthouse Pier and Old Town West, looking along the shore).

## 6. Performance

![Where loading time goes, and what a frame costs in eight places](audit/performance.png)

**Frames are fine on this Mac.** A step of the game costs 0.2 to 0.7 milliseconds. Drawing costs 0.7 to 2.4 standing still and 3 to 6.6 while the camera turns. The limit for 60 frames a second is 16.7.

- **The city at night is the heavy spot.** Riding through it averaged 6.6 milliseconds a frame, with 1 frame in 20 at 14.4 or more and 15 of 636 over the limit. By day the same ride averaged 3.3.
- **A slower laptop is the risk.** These are script times on a fast machine. A laptop four times slower would sit at 26 to 58 milliseconds in the city at night, which is 17 to 38 frames a second. The game does halve its frame rate by itself when it can't keep up, which helps.
- **Arriving somewhere new costs a burst.** 130 to 250 tiles and sprites get built over the next second or two. The worst single frame seen was 56 milliseconds.

**Loading takes 2.3 seconds** on a normal load (3.4 measured in a background tab). The world is built from scratch every time, with the page frozen:

- Building the land: 2,157 ms, about two thirds.
- Placing buildings and trees: 526 ms.
- First pictures of the land: 352 ms.
- Everything else: about 330 ms.

**Memory is high for a browser game:** about 160 MB when a new game starts, and 220 to 370 MB while riding around. The land's grids alone are 60 MB. That's fine on a desktop and a real risk on a phone, which waits until after v1.

**How to make it faster, best value first:**

1. **Keep the built land between visits** (medium). Store the finished grids in the browser after the first load and read them back next time. It saves about 2 seconds of every later load. Throw the copy away when the map changes.
2. **Build the world off the main thread** (medium). The loading card could then show progress, and the page wouldn't freeze. It doesn't make loading shorter by itself.
3. **One sprite for a lit building at night** (medium). At night each building is drawn twice, once dark and once for its windows. One combined picture halves the work where it's heaviest.
4. **Fewer sliced objects in the city** (medium to large). The city draws 2,100 to 2,700 slices a frame, against 500 in Hibari, because long rows stay in slices. Cutting rows into pieces that can each become one picture would bring the city close to the country's cost.
5. **Pack the game into one small file for hosting** (small). The hosted copy loads 40 scripts, 1.28 MB, one after another. The upload script could join and shrink them: one request and about half the size.
6. **Lighter grids** (medium, for phones later). The land's 60 MB could shrink with smaller number types or coarser grids where fine detail isn't needed.

## 7. Code

**What's good:** all 40 scripts parse and load, with none missing and none unused. No leftover notes to self, no stray debugging. Every job can open, and no job points at a person, parcel or job that doesn't exist. Storage calls are guarded. The frame loop survives an error in a frame. Nothing uses browser features that Safari or Firefox lack, as far as reading the code can tell.

- **No guard on what a save contains** (see 1.4). Medium.
- **No automatic checks.** The robot and the tools are run by hand in a browser. The data check written for this audit runs in Node with no libraries and takes a second. Keep it as `tools/check-data.js` and run it before every version. Medium.
- **The Auto-only robot can't get past the train lesson** since 0.247v (see 1.2 and 1.3). Once those are fixed it should be run before every version: it found both bad bugs today. Medium.
- **Test hooks ship with the game.** `window.__da` (`src/main.js` line 79) is there for every player, and its picture saver calls a local address. Harmless, but it belongs behind `?test`. Small.
- **The cache number is bumped by hand in 41 places** in `index.html`. Miss one and a player gets an old file. One number in one place would do. Small.
- **Very long lines.** 171 lines in `content.js` are over 200 characters, and the longest is 1,179. It makes changes hard to review. Small, and a matter of taste.
- **Two messages still go to the console** (`src/world/changes.js` line 13, `src/world/land.js` line 248). Both are useful warnings. Small.
- **The folder is 132 MB,** of which 56 MB is test pictures in `.shots` and 42 MB is history. Clearing `.shots` now and then is enough. Small.

## 8. Lingering from earlier work

- **`README.md` says this is version 0.210v.** It's 38 versions behind.
- **`design/roadmap.md`'s "To do"** still lists the new start (done long ago) and lost letters (never built).
- **Waiting on you:** the cargo template, notes on the music, which reward ideas you like, what you think of the viaducts and the new city, and whether the Hanare bridge and the harbour's piers should be concrete.
- **Asked and not answered:** whether to switch the testing tools on by themselves on your own computer (prompt 23).
- **From the map review:** the later chapters still send you out of their own regions now and then. Old Town to the mill is the clearest case (2.5).
- **The step to v1 is the bug hunt:** whole plays by hand, Chrome, Safari and Firefox, and a real phone. None of that has been done yet.

## 9. What this audit couldn't check

- **A play by hand.** Everything here is from robots, scripts and pictures. Feel, fun and confusion need a person.
- **Sound and music.** I can't hear them. The code was read, not listened to.
- **Safari and Firefox.** Only the app's own browser was used.
- **What the graphics card does.** Frame times are script times. The browser pane was hidden, so real frames weren't counted.
- **Every angle of every place.** Four views of 49 spots catch big faults, not thin lines or one-pixel shifts. The every-angle agent last ran on 0.241v.
- **Phones.** Left out on purpose until v1.

## 10. A suggested order of work

1. **A safety version.** The crossing lock (1.1), the train trail (1.2), "not now" (1.3), the save guard (1.4), Auto handing back (2.4) and Genzo's signature (4). All small. Then the Auto-only robot from start to finish.
2. **A comfort version.** A title card with keys, sound and save to a file (3.2, 1.5), calmer trails (3.1), the bag's fixed foot and the small screen things (3.4).
3. **A balance version.** The speed clock (2.1, 2.2) and when coins arrive (2.3), tuned with the robot.
4. **A speed version.** Keep the built land (6, step 1), then night sprites (step 3).
5. **The bug hunt for v1.** The every-angle agent and the map-bugs agent on the final map, a whole play by hand, and other browsers.
