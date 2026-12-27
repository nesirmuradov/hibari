# Making the game feel faster (prompt 88)

The user asked: "game draws everything as we go, can we download the whole map when someone enters the link? And we show loading animation with the game style so that it will be on brand."

All the numbers below were measured on 15 November 2026 with 0.274v, in Claude's browser on this Mac, which is fast. On an average laptop, expect it to be slower, but nobody has measured how much yet.

## The short answer

**Building the whole island at the start isn't possible.** It would take about a minute and over a gigabyte of memory. The map isn't something to download: it's made on the player's computer from about 480 KB of code. That's the slow part, not the download.

What players actually feel is:

- a few seconds of building at the start, behind a plain line of words that only shows up once all the code has arrived;
- small stutters while riding;
- short pauses behind the fades when the game jumps somewhere.

Those can each be made better.

## What was measured

**The download.** The first visit downloads 482 KB of code (46 files, compressed). The music (19 MB) and the postmark pictures (2 MB) only load when they're needed, so they don't slow the start.

**Building the island at the start, on a first visit:** 2.9 seconds.
- The land's shape: 1.3 s. It's kept in the browser for the next visit, which cuts it to about 0.5 s.
- The trees, houses and other things on the map: 0.5 s.
- The seasons: 0.3 s.
- The first view: 0.5 s.
- The rest: about 0.2 s.

**Building the whole island at once,** as a test:
- **Time:** 55 seconds. The worst single place took 1.3 s.
- **Memory:** about 880 MB for the buildings and trees, plus 340 MB for the land on the graphics card. That's about 1.2 GB in all.
- **The limit:** the game keeps the buildings and trees under 640 MB. The whole island is 1.4 times that.
- **What happens past it:** the game would throw the far parts away again. And a browser that runs out of graphics memory blanks the game, which has happened before (see `main.js`, "pictures lost").

**Riding,** with Auto on Biscuit for 60 seconds through new places (235 units, from Inari Hill towards Yukimura):
- **No land was ever missing.** The building keeps ahead of you.
- **7% of frames were late,** over 16.7 ms, and the worst one took 108 ms. Those are the stutters.
- **About 11% of frames** spent most of their spare time building.

**A jump without building first** (as a test): land is missing for about half a second (28 frames). The game avoids this by building behind the fade, which is the 0.2 to 3.7 s pause measured in prompt 65.

## The options, best first

### 1. A proper loading screen that appears at once (small, recommended)

At the moment, the page is blank while the code downloads, and then a plain "Building the island..." box appears for the last few seconds.

The new screen would be written straight into `index.html`, so it shows the moment the page opens, even on a slow connection. It would have:

- the game's look;
- a little animation;
- a progress bar that fills as each step finishes.

One catch: while the game builds, nothing else on the page can run, so an animation run by code freezes. The animation must be CSS only, using moves and fades, which the browser keeps playing even while the game is busy. Between the steps, the game would pause for a moment to move the bar on.

There are two ways to make the art:

- **Pixel art,** from the game's own Pip on Biscuit, riding along a little road. It matches the world, and I can build it now.
- **Painted,** to match the new menus. It needs two ChatGPT pictures: a road scene that repeats seamlessly, and Pip on Biscuit from the side.

### 2. Use the time on the title card (small, recommended)

While the title card is up, the game sits idle. It could build what's around you, and along the trail you're about to follow, so the first ride starts with everything ready. The game already does this on trains and the ferry, using "build ahead" in the painter, so this mostly points it at the trail.

### 3. Keep more of the start-up work between visits (medium)

The land's shape is already kept in the browser, which saves about 0.8 s on later visits. The same could be done for the things on the map and the seasons, saving another 0.5 to 0.8 s. It's worth it, but less noticeable than 1 and 2.

### 4. Build on a second thread (big)

At the moment, building and drawing take turns on one thread. A second thread (a Web Worker) could do the building at the same time. That cures:

- the stutters while riding;
- the pauses behind the fades;
- land waiting for its shadows.

It's the real fix, and `CONTEXT.md` has named it since prompt 65. But it's a large, risky change: two or more sessions. **First, measure it on your own computer.** On this Mac, riding is already mostly smooth. To get a report, add `?test` to the address, press T, ride for a minute, and paste the report.

### Not recommended

- **Building everything at the start:** a minute of waiting and about 1.2 GB of memory (see above).
- **Downloading ready-made pictures of the map:** it would be roughly a hundred megabytes or more to download, against 0.5 MB of code now. It also couldn't follow the seasons and the changes the story makes to the map.
- **Keeping built pictures in the browser between visits:** hundreds of megabytes on the player's disk, and fiddly to keep right.

## My pick

Do 1 and 2 now, as one small version: a loading screen that appears at once and keeps moving, with a real progress bar, and the title card building your surroundings. Then decide on 4 once there's a meter report from your own computer.

---

## Three more questions (prompt 90, 15 November)

Measured the same way, in Claude's browser. Its pane was hidden, which may slow the browser down. So the numbers are best for comparing one way against another, not as exact times.

### Could another way of making the game have been faster?

Partly, yes.

**How the game works now.** Every house, tree and tile is a little block of voxels (tiny cubes). The computer's main chip lights each one once and turns it into a stack of flat pictures. That's what gives the game its turned, toy-model pixel look. But making those pictures is the slow part, and keeping them is what uses the memory: about 1.2 GB for the whole island.

**The other way.** A true 3D engine, such as Three.js, Babylon.js or Godot made for the web, sends each shape to the graphics card once. The card then draws it and lights it every frame. That would make building far cheaper and use far less memory.

**What that would cost:**
- **The look.** It could copy this one, by drawing at low resolution with big pixels. But it wouldn't be the same turned-slice, toy-model look.
- **Downloads.** Godot or Unity games for the web download 10 to 40 MB before they start, against 0.5 MB now.
- **Starting again.** The drawing engine and the 7,000 lines of world code that sit on it would all have to be rewritten.

**My honest view.** If speed had been the first goal, a 3D engine drawing low-resolution voxel shapes would have been the safer choice for an island this big. Now, a rewrite before v1 isn't worth it. Drawing is already quick (under 1 ms a frame). The slow part is building, and the lighter mode below and the second thread (option 4) both go after that.

### Can we lower the graphics on the game as it is?

Yes. The game already has a lighter mode, which phones use:
- it builds less ahead of you;
- the roads aren't shiny in the rain;
- moving things' shadows are a little coarser.

I measured it on a computer.

**Arriving in Old Town from Inari Hill:**
- Building after you arrive: 5.7 s of work over 11 s normally, against 1.9 s of work over 3.6 s in lighter mode.
- Slow frames: 171 against 78.
- Memory for the city: 368 MB against 253 MB.
- The build behind the fade stayed about the same (2.3 to 2.4 s).

**Riding from Inari Hill to Hibari** (30 s, the same route both times):
- Slow frames: 7.3% normally, against 5.2%.
- Building: 2.8 ms a frame, against 1.9.
- No land was ever missing either way, on Biscuit. A faster vehicle hasn't been tried.

**What doesn't help:**
- **A smaller picture.** The game already draws a small one, at most 640 pixels across, and scales it up. So a big screen costs nothing more, and drawing is under 1 ms.
- **A closer camera,** as on phones. It helped less (building after arriving went from 5.7 s to 4.7 s) and changes how the game looks.

**Suggested:** a "Graphics: Full / Light" choice on the Sound page. The game could also switch to Light by itself when it can't keep up. A small job.

### Does music eat memory and slow the game?

**Not in this game.** It's true for games that unpack their music into raw sound in memory: a 2-minute track becomes about 40 to 45 MB. This game streams its music files through the browser's own audio player instead. That keeps only a few MB per track, and decodes them on a separate browser thread.

**Measured while riding with the music playing:**
- the music took 0.002 ms of the game's frame;
- the sound effects took 0.01 ms.
- Both together are well under 0.1% of a 16.7 ms frame.

The sounds made in code (a few seconds of noise and echo) are about 2 MB. A region's day and night tracks load together, and are let go when you leave. So there's nothing to fix here.

### Other things we hadn't thought about

- **The browser's graphics acceleration.** If it's switched off, the graphics card isn't used and the game crawls. In Chrome, it's under Settings, System, "Use graphics acceleration when available". `chrome://gpu` shows whether WebGL is on.
- **Low-power mode** on a laptop slows the main chip, and the building runs on it.
- **Other heavy tabs and apps** compete for the same chip.
- **Every picture may be kept twice:** once in the computer's memory, where it's made, and once on the graphics card, where it's drawn. Letting go of the first copy once the second is made could save a large share of memory. Not checked yet. It needs care for the 2D fallback, and for when the browser takes the graphics card's pictures away.
- **The memory limit.** The game keeps up to 640 MB of building pictures before it lets go of far ones. That's a lot on an 8 GB laptop, and running out is what blanks the game ("pictures lost"). Light mode could use a lower limit, as phones do (144 MB), at the cost of rebuilding more when you come back to a place.
