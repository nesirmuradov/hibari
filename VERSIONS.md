# Versions

Every version has a number and a short name, like "0.1v - First region". The game shows the one you're playing on the title card and at the bottom of the bag. After 0.2v the numbers go up in small steps, 0.201v, 0.202v and so on, because there may be lots of updates.

Each one is saved in git with a tag, so it can be looked at or gone back to at any time. The easy way is to ask Claude: "go back to 0.1v". By hand, `git tag`
lists them and `git checkout 0.1v-first-region` goes to one. v1 is the whole game, and the plan for getting there is in [design/roadmap.md](design/roadmap.md).

When a version is finished: change `version` under `ui` in `content.js`, add it to the top of the list below, commit, and tag it with its number and name,
like `0.201v-the-hills`.

## 0.287v - Breathing room

From the user, with a picture of the title card (prompt 107): the logo is too big and too close to the buttons.

- **The logo is about a fifth smaller,** and nearly the same width as the buttons under it.
- **There's a clear gap under it,** nearly three times the gap between two buttons. Before, the two gaps were about the same.
- On the Keys page it's a little smaller too, with more room above the list.
- Checked, silently: the main page with every button showing at 1024 x 600 and 1920 x 1080, the first-time one at 1440 x 900, and the Keys and Sound pages at 1024 x 600. All fit. Only the card's look changed, so the robots weren't run.

## 0.286v - The logo

From the user (prompt 105): their finished logo on the main menu.

- **The logo is on the title card,** in place of the small letter and the plain name. It stands half out of the top of the card. It's on the pause card too, as that's the same card, and it's smaller on the Keys page, which is tall.
- The picture is `assets/logo.webp` (961 x 711, about 175 KB), made from `games/Letters from hibari logo final.png`. The page asks for it early, so it's there when the card is.
- If the picture can't be had, the name shows as words, as before. Screen readers still read the name.
- Not in the game itself: `tools/drives.js`, which records smooth drives for a trailer, and `tools/drives-trailer.js`, the ten that were recorded. The clips are in `games/letters-from-hibari-clips/`.
- Checked, silently: the title card at 1440 x 900, and the main, Keys and Sound pages at 1024 x 600, all inside the window. No errors. The robots weren't run: nothing in play changed.

## 0.285v - One at a time

From the user, after playing 0.284v online (prompt 103): the trail has gaps, and too many speech bubbles come up at once and stay as you ride.

- **The trail is drawn all the way again.** The gaps were the Quiet setting, which 0.279v made the usual one. Full is the usual one now, in games already under way too. Quiet and Off are still in the bag, if you pick them.
- **One person talks at a time.** Somebody nearer takes over from whoever was talking; anyone else waits their turn. Before, three people met in a row put three bubbles up at once.
- **Ride on, and the talk goes,** answers and all, 12 units away (about half a screen). It used to follow you along the bottom of the screen. Riding is never blocked, and an answer is never needed.
- **Nobody starts small talk while somebody's speaking.**
- The ride home is as it was: Hinata and the crowds talk as you go. So are the story's scenes, where everything waits for your answer.
- A lift's thank-you is said where they get off. It was said from their home, and only reached you by following you.
- The small "Letter from ..." card sits above the notes at the bottom. It lay over them.
- Checked, silently: the user's spot by the post office, 9 of 21 darts before and 21 of 21 now; Haru, Kenta and Hiro met in a row, three bubbles before and one now; riding off with answers up; answering by a click; two people thanked in the same moment, both heard, one after the other; the cargo card opening while somebody else talks; a lift; the ride home; Auto 76/76 (3,714 game seconds, 221 stamps, no stalls); the play robot 76/76 (2,724 s, 215 stamps); saves from 0.276v, none mended. No errors.

## 0.284v - Nobody has to

A small fix found by playing the ending with favours in the bag, which the robots never do (prompt 101).

- **A lift that's waiting no longer draws a trail.** Once Granny Haru's or Kenta's note was handed over, their lift counted as something to pick up, so with an empty bag the trail could point at them for as long as you had no seat. They keep their ring and their mark. The trail is for the post.
- Checked: with Haru's lift waiting, no seat and an empty bag, the trail goes to the post box and she says there's no seat. And the whole ending, with a clue that wasn't found and a blank postcard aboard and Haru's lift waiting: the blue letter comes, Hinata gets on (and Haru's lift is refused while she's aboard), the last sack fits once the favour's letter is put back in the box with one click, the story finishes, and the morning rounds begin. No errors. The robots weren't run again: this only changes what happens for a favour, and they never take one.

## 0.283v - Island works

From the user (prompts 100 and 101): the sixth and last step of the gameplay and story plan. Coins build things that stay built, and there's post every morning after the ending.

- **Island works,** a button in Genzo's shed. It opens a list of seven things coins can build, each once its part of the story is done. The shed itself opens as it always has.
- **Four vehicle racks:** at Chaya (120 coins), in Old Town (160), on Sakura Isle (150) and at Yukimura (200). Each stands beside a post box, with a red roof. E at one lets you change what you ride, from what you own, without going back to the shed. They're marked on the map with the shed's spanner. Where a rack's ring and a post box's overlap, E opens whichever you're nearer.
- **Three bits of kit,** on whatever you ride: the express bell (140; the horn carries half as far again, and cars keep over half as long again), an insulated box (150; warm and cold things last a third longer), and shock springs (180; a bump does less harm to fragile and registered post).
- **Morning rounds.** Once the story's done, there are three new things in the boxes each morning (four every third day), on the favours' shelf: letters, tofu, hot bread, ice, rice flour, lantern paper and the rest, for the people you know, some of it express or registered. 40 coins each, more for something bigger, and 12 more for express on time, registered unmarked, or something fragile, warm or cold looked after. Yesterday's go when the day turns; one you're carrying stays yours. They earn no stamps and are never written into the list of jobs done, so the totals and the save's size stay as they were.
- **The post box list scrolls by itself** when it's long, so your vehicle's boxes stay in sight under it.
- **Not built, because they'd break the game: the plan's two new bridges.** Checked every half unit along each line: the lighthouse bridge crosses the loop railway before it reaches the shore, and the east bridge meets cliffs on both shores and Castle Hill's walls. See `design/gameplay-story-build.md`.
- Checked, silently: the Island works list, building by Enter and by click; all four racks in pictures; E at a rack beside its post box; the rack's card; the bell's reach; a round taken, kept through a reload (not mended), handed over by riding up, and the next mornings' rounds for a week; `tools/check-data.js`; Auto 76/76 (3,759 game seconds, 220 stamps, no stalls); the play robot 76/76 (2,877 s, 209 stamps); saves from 0.276v, none mended. No errors.
- One thing seen: the first of two play-robot runs ran out of its 3,600 seconds at 75 of 76. Its parcel van spent 900 seconds stuck beside Kama's bathhouse, east of Old Town, on the way to hand over i3. The second run didn't. Nothing in this version changes how anything drives, and Auto, which is the stricter test, was clean, but the spot is worth a look.

## 0.282v - Favours

From the user (prompt 100): the fifth step of the gameplay and story plan. Twelve small jobs nobody has to do, and coins for the things you find.

- **Favours.** At a post box, under the post, there's a second shelf. A favour is taken one at a time, can go back in the box, pays coins and no stamps, and isn't one of the 76: the ending, the stamp total and "everything" are as they were. Enter still takes only the post.
- **Find them** (3). The address is a clue, there's no trail, and the distance reads "???" until you ride within 14 units of whoever it's for: the house with the goat, the angler on the lonely jetty, and where the crows read the post. 55 coins each.
- **Take a picture** (3). The trail goes to a camera first, then to whoever asked: Mount Fuji for Granny Haru, the lighthouse for Teru, Otaki Falls for Mio. 60 coins each.
- **After dark, or in the rain** (2). Goro's soup for Akari pays 15 more at night, and an umbrella for Aya pays 15 more in the rain. 50 coins without.
- **By train, or by ferry** (2). The station pouch for Chiyo pays 15 more if a train has carried you with it, and Captain Nagi's parcel for Teru if the ferry has. 50 without.
- **A lift** (2). Granny Haru wants to see the mill wheel go round, and Kenta wants to see the scarecrow. Take their note to them, and they get on, in their own colours, if you've a seat. They leave their spot while they ride, and say thank you from home after. 65 coins for the two parts. One passenger at a time: Hinata won't share.
- **Coins for what you find,** once each: 15 for a torii (and 50 more for the last), 20 for a lost page, 15 for the first picture at a camera, 10 for a postmark pressed into the book. A small "+15" shows on each card.
- One change from the plan: a lift is two jobs, the note and then the ride, handed over the way any job is. The plan had it as one job from the box. That way the passenger would have been waiting inside a post box.
- Checked, silently: the board with eleven favours on it, and Enter taking only the post; a clue from "???" to found to handed over; a picture not taken, taken, and taken again (coins once); soup at night; the pouch after a train; Haru's note, her ride on the sidecar and her thanks, with Hinata refused meanwhile; `tools/check-data.js` (90 jobs: 76 and 14 favour parts); Auto 76/76 (3,797 game seconds, 222 stamps, no stalls); the play robot 76/76 (2,766 s, 215 stamps); saves from 0.276v, none mended. No errors.

## 0.281v - Kinds of post

From the user (prompt 100): the fourth step of the gameplay and story plan. Post comes in three kinds, and the post box shows what's waiting and where it would take you. (There is no 0.280v here: that number is the archived build's.)

- **Express post** (12 of the 76 jobs, among them Hiro's hot bread and Okami's letter to Yuki). It gets a little less time, and its clock doesn't start again when you stop for something else, so it's the one to take first. It pays 5 coins more, and 15 on top if it's on time.
- **Registered post** (8 jobs, among them His Lordship's letters and the Committee's). It has a Care bar, though nothing in it can break: bumps mark it. It pays 10 coins more, and 15 on top if it arrives unmarked. A seal thumps as it's handed over.
- **Plain post** is everything else, and a plain letter can be thrown.
- **The kind shows** on the bag's list, on the post box card and on the thank-you card.
- **The choosing board.** At a post box, each thing waiting says its kind and how far it is by road from where you are. A small map beside the list shows the island as far as you know it, with you, where what's aboard is going, and where each thing in the box would send you. Point at one and its place is ringed, with a dashed line to it. Enter or Space still takes everything that fits and shuts the card.
- **The Kei truck comes later,** after the tea is picked (e3), not after Tetsu's tractor (b5).
- **Hinata has two things to say** when she can't get on: one when there's nothing to sit on, one when there's a seat with no room on it.
- **Not built, because it would break the game: closing the road at the fallen cedar.** Hiro's letter to Chiyo opens at the same time as the bread for Ren. With that road closed there's no way to the Tea Hills, so its trail became a straight line across the sea, 21 seconds long, and the one Auto would follow. This is the fix that was tried and undone in 0.276v. Auto still hands back at the tree, as before. One of the three other answers (the letter waits for the bread, say) is still the user's to choose.
- Checked, silently: an express clock that keeps running through a stop while the others start again; a bump that marks registered post and not express; the pay for each, on time, unmarked and knocked about; the board with a registered letter, its distance and its place on the map; `tools/check-data.js`; Auto 76/76 (3,778 game seconds, 218 stamps, no stalls); the play robot, which now takes express post first, 76/76 (2,658 s, 217 stamps); saves from 0.276v, none mended. No errors.

## 0.279v - The ride

From the user (prompt 100): the third step of the gameplay and story plan. Riding is more of a toy, the map has shortcuts, the trail keeps quiet on roads you know, and a letter can be thrown.

- **The arcade feel is the usual ride now.** Snappier starts and stops, tighter steering, lean, hops and drifts. V switches it off, and back on. A game from before gets it too, unless V has been pressed since.
- **Drifts work from the keyboard, and pay.** Hold a turn at speed and the back steps out. After half a second there's gold off the back wheel and two bright ticks: it's charged. Let go, and you get a kick, smoke, gold and a short boost (about a fifth quicker for under a second).
- **Each vehicle drifts its own way.** The rally hatchback slides early and wide. Biscuit, the cafe racer and the Kei sports car charge quicker and boost harder. The van, the post trike and the Kei truck stay planted and hardly hop. The unicycle hops more.
- **Ice grip.** The hill jeep, Sumi's Kei sports car, the rickshaw and the rally hatchback hold the ice and don't spin out. The Kei truck holds it a little. The cafe racer is worse on it than anything.
- **A stopped bike turns on the spot again,** like a trike. A rolling one still turns with its roll.
- **Nothing quick passes through a fence.** Movement is worked out in steps of five pixels at most.
- **Three humps** in the roads round Hibari: west of the roundabout, on the coast road east, and on the highway north. Go over one quickly and the wheels leave the ground.
- **Eleven shortcuts:** worn earth tracks over open ground that ride like a road, each with a small stake and a red rag at its ends. Six in the farmlands, two in the Tea Hills, one at Inari, two in the White Hills. The trail, Auto and the traffic don't use them; they're yours to find.
- **Quiet trails.** The trail has three settings in the bag: Quiet (the usual), Full and Off. On Quiet, the darts aren't drawn along a straight road you've ridden twice or more. They come back at every bend, for the last stretch, off the road, on a road that's new, for your own pin, the shed and the station, and whenever Auto drives.
- **Throw a letter.** Riding past someone with a plain letter for them, within about 8 units, Space throws it (or E, with nothing to open). It flies in a high arc, there's gold where it lands, a note that climbs with each throw inside a minute, and 5 coins more: "Clean toss". Riding right up still hands it over, as before.
- Changes from the plan, each because the plan's way would have broken something:
  - **The Old Town alley isn't built.** Its line went through a row of buildings, and there's no way between them. Three more shortcuts were bent: two went through rice fields and one through two houses. See `design/shortcuts.md`.
  - **A drift starts at a little less steering** (.68, not .72). With Up and a turn key both held, the keys can only steer to .71, so a drift could never start from the keyboard: it hadn't since the arcade feel was first made.
- Checked, silently: a drift, its charge and its boost with the keys held, on Biscuit, the rally car and the van; the shortcuts and humps against the land and in pictures; `CP.WorldCheck` against 0.276v (only the humps' heights, the shortcuts' marks, the plan and the objects on the tracks changed); a throw with Space, and the horn when there's nobody to throw to; the trail's three settings; `tools/check-data.js`; Auto 76/76 with the arcade feel (3,731 game seconds, 225 stamps, no stalls); the play robot 76/76 (3,186 s, 213 stamps); saves from 0.276v, none mended, the arcade feel on for all of them. No errors.

## 0.278v - Faces and letters

From the user (prompt 100): the second step of the gameplay and story plan. People have faces, their words are harder to miss, Pip can answer back, and letters can be read with one key.

- **Faces.** Seventeen people have painted portraits, three faces each (usual, pleased, cross), from the user's own pictures in `assets/portraits/`: Pip, Genzo, Hinata, Ren, Aya, Hiro, Mio, Tetsu, Haru, Kenta, Chiyo, Kichi, Kuro, Akari, Uo, Nagi and Mochi. Everyone else gets a small pixel face made from their model's colours and hat. The face sits beside the words and changes with them: pleased for a thank-you, cross for something that arrived broken.
- **Speech bubbles.** A bubble is its full size from the start, and the letters appear in it one by one, so nothing jumps about. There's a breath at a comma and a beat at the end of a sentence. Words can shake, wave, be big or be coloured, with marks in the text (`*shake*`, `~wave~`, `!BIG!`, `[red]colour[/]`).
- **Six kinds of voice** as the words type out: gruff, elder, warm, bright, a child's and a dog's.
- **Little signs over heads:** a heart, a note, a bead of sweat, an exclamation mark, a question mark, three dots, anger, and bread and fish for the baker and the fishmonger.
- **Words don't vanish when you ride off.** A thank-you, or what's said as something's handed over, moves to the bottom of the screen and finishes there. People hear you from a little further away (24 units, was 16).
- **The cargo card shows who's handing it over,** with their face and what they say. It used to cover them. What's unsaid when the card shuts is finished over their head.
- **Genzo's face is in the shed,** next to his remarks, and he looks pleased when you buy something.
- **Pip answers back.** Fifteen lines now give two things to say, and each gets its own reply: ten in the story's scenes (1 or 2, or the arrows and Enter, or a click) and five on deliveries (a click only, and not while Auto drives). The first key press only finishes the line, so it can't pick an answer by accident.
- **R reads a letter** you're carrying, without opening the bag. Left and right turn to the others. R, Esc, Enter or Space puts it away. A small card says when a new letter can be read. R works in the bag too.
- **Every letter is on its writer's own paper:** Genzo's blue-black ink with his looped g (on every letter he forged, the lost pages and the blue letter), Kenta's crayon, Madam Uo's damp slip, Mio's floury paper, Tomo's shaky pencil, ruled paper for the watchtower and the schoolmaster, paw prints on Mitsu's, a soup ring on Goro's, a double border for Chiyo, Okami and Momo, a red shop pad for Hiro and Akari, and His Lordship's potato seal.
- Rule 7 has a third exception now: the portraits are picture files, like the music and the postmark pictures.
- Changes from the plan, each because the plan's way would have broken something: the shake and wave marks only open after a space and close before one, like the big mark (or "Hina~a, the shr~ne" on the blue letter would have waved); a giver who's still saying thank you has that bubble moved onto the cargo card, not a second one made; a sign over a head moves beside it while a bubble sits above.
- Checked, silently: the opening with both of its answers, by keys, arrows and a tap; a delivery with a pick-up at the same door (the card, then over the head, then the bottom of the screen); R with two letters aboard, from the road and from the bag; all eleven papers side by side; 2,570 lines of the game's words through the text marks, only the three meant to change did; `tools/check-data.js`; Auto 76/76 (3,895 game seconds, 217 stamps, no stalls); the play robot buying the Kei truck and the van, 76/76 (3,276 s, 207 stamps); saves from 0.276v, none mended. No errors.

## 0.277v - Loose ends

From the user (prompt 100): the first step of the gameplay and story plan (`design/gameplay-story-plan.md`), ten small fixes from a second outside look at 0.276v.

- **The isles card comes once.** Handing Teru the oil and the lantern at one stop used to show "The isles are talking" twice.
- **The menu's music carries on** where it was after you look at another tab. It used to start again from the top, with the old one still fading under it.
- **Mochi can't be left at sea.** Your place isn't remembered while a train or the ferry carries you, or on a free ride, so loading puts you back where you got on. And when the game moves you (Free Ride switched off far out at sea), Mochi comes too.
- **The postmark book.** A second quick press after the last stamp no longer shuts the book. The next stamp stays under the mouse and doesn't jump away from it. A spot near the bottom edge is judged where the stamp would really land.
- **Space works on Close and Send** in the note card (N).
- **The small map's rider** isn't thrown away and redrawn on every lean and pedal step.
- **The bag, the helmet card and the map stay shut during a story scene.**
- **Play again** is in the Menu whenever this browser has finished the game once, and Start again asks first. Opened from the Menu, its card sits in the middle and the menu's music plays on.
- **Sounds and the sky.** No tyre hiss on a free ride. Honking at sheep gets a baa, not a quack. The festival can't run into dawn: a night with under 30 seconds left starts again, and the sky's clock waits during a story scene.
- **The post box card.** The Post tab's count keeps up as you take letters and put them back, and the page sound plays once.
- One change from the plan: the menu music still doesn't begin before the first click, as before. Only once it's playing does a hold pause it where it is.
- Checked: each fix by itself in the browser, silently; `tools/check-data.js`; Auto 76/76 (3,894 game seconds, 222 stamps, no stalls); the play robot 76/76 (2,619 s, 221 stamps); saves from 0.276v from just before b4, c2, x1, y1 and z1 and a finished one, none mended. No errors.

## 0.276v - Mended again

From the user (prompt 95): fix the real bugs in an outside review of the game (its section 2). Four threads did it, each checked by a second reviewer. **Not merged into main and not tagged yet:** it's on the branch `orch/review-fixes-combined` for the user to try first.

- **Trains, ferry and sound.** On a train or the ferry the engine is off, cars don't bump you, and Mochi rides along out of sight and hops off next to Pip. The bell at a level crossing or a lift bridge rings at its own pace, not every frame. The whoosh and beacon sounds no longer cut out. A rainy night before the festival becomes a dry one. Nagi waits where you can reach him when you carry both his letters. Level crossings see big vehicles on the rails. Kick scooters, unicycles, cargo bikes and rickshaws now make a faint tyre hiss.
- **Story, post and screens.** The lost pages open again from the bag (they crashed). Story cards wait their turn instead of landing on top of each other, and the s3 lanterns come on when the bridge is mended. Finding the last collectible after the ending unlocks Free Ride, and the Menu has **Play again** once this game's ending is done. Nothing that needs a box goes aboard while something is tied on top, and loading never drops Hinata or a letter. The Swift clock and the cold and warm meters wait while a train or the ferry carries you. Enter at a post box picks up the parcel you're on, not everything. The maps don't draw the broken bridge or a trail across the sea. Recorded music pauses when the tab is hidden. The postmark book doesn't shut on a quick press. A post box opens again to put post back. A damaged save is mended more carefully.
- **Riding and Auto.** Trikes, the cargo bike and the rickshaw can turn when nearly still. A coasting bike turns with its speed and no longer spins on the spot. Bumping a sheep counts once, not every frame, and it baas. Auto waits at a lift bridge's barrier. Turning Free Ride off far out at sea puts you back on a road you can ride from.
- **Drawing and frame rate.** Rider looks, wet tiles and cleared buildings let go of their pictures on the graphics card. The game keeps its pace when the screen's refresh rate changes. A second loss of the game's pictures, long after the first, recovers again.
- Checked on the merged game: `tools/check-data.js`; Auto 76/76 (3,904 game seconds, 219 stamps, no stalls); the play robot 76/76 (2,694 s, 222 stamps); old saves (b4, c2, x1, y1, z1 with Hinata, a finished one); WebGL against 2D the same as before; `?gl=0`; a train and a ferry ride with Mochi and a cold parcel; Play again; Free Ride off at sea; rider looks. No errors.
- Still open: what Auto does at the fallen cedar on d1, ice grip for the jeep and Sumi's car, and the user's answers on the tyre hiss, Play again and Hinata's "No seat?" line (see CONTEXT.md). Next: the review's visuals and speed.

## 0.275v - Letters from Hibari

From the user (prompt 93): the game has its name.

- **Letters from Hibari** on the title card, in the browser tab, and in the game's messages.
- **A saved game's file** is now called `letters-from-hibari-` and the day. Files saved before still load, and so does the game kept in your browser.
- The web address stays the same for now.
- Checked: the title card, the tab, saving a file and loading one in the old form. No errors.

## 0.274v - Soundtrack

From the user (prompt 85): their own music, and a new postmark book and wooden stamp.

- **New music,** the user's own tracks. Each region plays its day track by day and its night track at night: the farmlands (and the Tea Hills and Inari Hill), the city, and the isles. The White Hills have a day track only, so it plays at night as well.
- **The title card** plays "main menu", and **the ending** at the lantern festival plays "ending". The pause card, the blue letter, the ride home and Genzo keep their music.
- Each track is set to be as loud as the music it replaced. When the night comes, the night track fades in from its start.
- **The postmark book** is the new dotted one, with no rings, so all 21 stamps can go anywhere.
- **The wooden stamp** is the new one, as wide as a postmark: it's held just above where the stamp will land, and comes down right over it.
- Checked, silently: the music in every region by day and by night, the title, the pause and the ending; pressing a stamp from the bag with a real click. No errors.

## 0.273v - Waypoint

From the user (prompt 84): your own waypoint on the map.

- **Click the paper map** (M) to put down a red pin. Click the pin again to take it away, or click somewhere else to move it there. It's kept with your game.
- **It gets its own red trail,** on the road (with its distance), on the map and on the minimap (a little red pin, on the rim when it's far). It's the trail to follow, so Auto (G) drives you there, and stops when you arrive. The pin goes when you get there: "You're at your waypoint."
- Its trail shows on the map even with Deliveries hidden in the key.
- For testing (`?test`), Shift-click on the map now takes you there; a plain click puts a pin down.
- Checked: the Auto robot played the whole game, 76 of 76 jobs, 222 stamps, no stalls, in 3,854 game seconds. A pin put down, moved and taken away with real clicks, kept after a reload, and driven to by Auto. No errors.

## 0.272v - Postmarks

From the user (prompts 80 to 83): a postmark for every post box, pressed by hand into a book, and the bag as Pip's backpack, with the user's own pictures, made with ChatGPT. **A test version:** the lost pages are still in the game until the user decides.

- **The postmark book.** Every one of the 21 post boxes has its own round stamp, with a picture of its place in one ink. Opening a box with E inks its stamp. The post box card has two tabs, **Post** and **Postmark book** (Tab goes across); with no letters in the box it opens on the book. You hold the stamp over the open book, under a little wooden stamp, move it with the mouse or the arrows, turn it with R (or a right-click), and click or press E to press it down: it lands where you put it, with the day printed under it, and stays. Stamps can overlap. One not pressed waits for later, in a tray under the book.
- **The bag is Pip's backpack.** B or the Bag button darkens the game and opens the backpack. The postmark book lies on the left (click it, or P), with how many are in it and a red dot when one's waiting. On the right is a space for every box your vehicle carries, in its groups (Biscuit's rack and basket, the van's 12), with your parcels lying in them. Point at a parcel, or move with the arrows, for its address, with Read and Go. Click a space, or C, to pack. Underneath: what's next, the torii, the lost pages, the stickers, the trails, the sound and Close.
- **Pip wears the backpack:** mustard, with brown straps and the red badge, on every vehicle you sit on (in cars it's out of sight).
- The pictures are in `assets/postmarks/`, shrunk from the user's 40 MB to 2 MB (WebP). The upload includes them.
- Checked: the Auto robot played the whole game, 76 of 76 jobs, 222 stamps, no stalls, in 3,878 game seconds. Pressing at a post box with the mouse and with the keys; the book from the bag with 11 stamps and 2 waiting; the backpack with the parcel van's nine parcels; Pip's backpack from the side. No errors.

## 0.271v - The tower

From the user (prompt 80): a tower in the city, a moving camera behind the title card, volume settings, cars that keep going when you honk, and more vending machines.

- **A red and white lattice tower in Lantern Square,** in place of the fountain in the middle of the roundabout. Four legs sweep in as they rise, in bands of orange and white, with arches at the foot, a big deck with lit windows a little under halfway, a small deck higher up, and a mast: about 12.5 units tall, the tallest thing on the island after Fuji. You can ride under it between the legs. Its decks glow at night.
- **The title card's camera moves.** In a new game it tours the island: where you are, then the tower, Yukimura in the snow, the Tea Hills, Inari Shrine, Sakura Isle, the harbour, Otaki Falls, the post office and the lighthouse. It turns slowly at each for about 8 seconds and fades to the next, waiting (5 seconds at most) until the next place is built. With a game going, it turns slowly round you where you are. The veil behind the card is now darker on the card's side and lighter over the island.
- **A Sound page on the title card,** in place of the Sound and Music switches: All sound on or off, a **Sound** bar and a **Music** bar (ten steps each; left and right, or click a block), and which music (recorded or made in code). The levels are kept in this browser.
- **Honk: cars keep going.** Anything close by moves over to the edge of the road and carries on at 80% of its speed, where before it slowed to a crawl. A car with you right in front of it still squeezes past you slowly, as before, which keeps a busy junction from locking up.
- **More vending machines: 61, up from 27.** All 27 were in the city: 12 at the six convenience stores and 15 on the pavements. The ones meant for country roads never appeared (each tried to stand inside its own pole's space). Now 34 more stand by the stations and ports outside the city, the post office, the shrine, the villages, the spring, the frozen lake, the lookout and the beaches. They're put up last, so nothing else moved. Maps: `design/vending/`.
- Checked: the Auto robot played the whole game, 76 of 76 jobs, 223 stamps, no stalls, in 3,836 game seconds. The first try at the honk change locked up a junction in Old Town with Auto in it, which is why a car with you in front of it still crawls past. check-data passed. No errors.

## 0.270v - Real notes

A mend to the notes (N), found when checking whether the user's kept notes had arrived.

- **Playing with `?test` no longer makes a note a test.** The user plays with `?test` in the address, so their first four notes arrived but were put aside as tests: left out of every list, and never asking for a run. Now a note is a test only when whoever is checking the game sets `CP.Feedback.test = true`.
- The four notes (F-0001 to F-0004) are marked real and are open.
- Checked on a test address: with `?test` a note is sent as real; with `CP.Feedback.test = true` it's sent as a test.

## 0.269v - Lean in

The user's pick (prompts 77 and 78): bikes should look like they lean into a turn.

- **A real tilt on two wheels.** The kick scooter, the post scooter, Biscuit, the bikes and the rest tilt into a turn, up to 25° in a hard one, easing in as you turn and back as you straighten. Before, the lean was a small sideways nudge that hardly showed from behind, where the follow camera sits. Pip leans a little more from the hip too. The same in the usual ride and the arcade feel. Cars and trikes are as they were.
- Checked in the game (WebGL): about 10° as a turn starts, 22° to 25° in it, both ways. Pictures: `.shots/lean-277/lean-25-in-game.png`, and the options it was picked from, `.shots/lean-277/lean-options.png`.
- Only the look changed, not how anything rides. check-data passed.

## 0.268v - Arrivals

From the user (prompt 65): "Fix arrivals", after the frame meter (0.266v) and WebGL (0.267v) showed that arriving somewhere new was the slow part.

- **Half speed isn't for good any more.** Up to 0.267v, two slow checks in a row (about four seconds under 40 frames a second) put the game at 30 frames a second for the rest of the session. One slow stretch, like arriving in the city, was enough. Now frames that are busy building a place or copying its pictures don't count, and once the game's own work takes well under a frame again, it goes back to full speed. If that doesn't hold, it waits longer each time before trying again (30 s, then 60 s, and so on). A computer that really can't keep up still settles at half speed. `CP.Pacer` holds it all, for testing.
- **Building takes a smaller share of each frame.** It used to get up to 12 ms, with 3 kept back, and the game's thinking wasn't counted. Arriving somewhere filled every frame, and any spike tipped it over. Now it's at most 9 ms, after the drawing and the thinking, with 4 kept back for the browser. Land already on screen gets up to the same 9 ms, where it got 30 before.
- **Pictures copy to the graphics card about 15 times quicker.** With WebGL, each picture was copied from where the browser keeps it on the graphics card, and that cost a third of a millisecond each, however small. Arriving somewhere copied 100 to 200 at once: 35 to 58 ms in one frame. Now they're kept in ordinary memory (`willReadFrequently`), and the same copy takes 2 to 5 ms. When a story scene or a ride's end builds everything at once behind the fade, its pictures are copied then too, not in the first frame you see.
- **Trains and the ferry build ahead.** While you ride, the place you're going is built in the time each frame has left over, all the way round, as the camera may face any way when you get there. In a test, a 10-second ride had the whole city stop built after 5 seconds, and getting off took 1 ms where it took 0.4 to 1.1 s without. On a short ride, or one through places that still need building, there's less time spare, and less is ready.
- **Less throwaway memory.** Each land tile made a new pixel buffer, up to 400 KB, which came to about 100 MB arriving somewhere new. The browser's clean-ups after it showed as frames of 20 to 35 ms. Tiles now share one buffer.
- **A bug found on the way and fixed:** a building that was asked for again before it was finished started again from scratch. Building ahead got stuck on one big house for good.
- **Measured** (Claude's browser, a new game each time, teleporting as a story scene or a skip does):

  | Arriving at | First frame after | Worst frame after | Frames over 16.7 ms (of 240) |
  |---|---|---|---|
  | Desert | 32 ms (was 132) | 58 (was 132) | 41 (was 56) |
  | East city | 24 (was 91) | 42 (was 91) | 30 (was 44) |
  | Snow | 34 (was 66) | 39 (was 66) | 13 (was 10) |
  | Old Town, night | 21 (was 96) | 38 (was 96) | 12 (was 30) |

- **Not fixed:**
  - The pause behind the fade. When a story scene, a skip or the end of a ride jumps somewhere, everything in view is built at once while the screen is dark. That takes 0.2 to 2.4 s, longer in the city, as it's simply the building. Building ahead removes it for rides that have time.
  - Some land tiles take up to 130 ms, waiting for the houses whose shadows fall on them.
  - Some memory clean-ups still happen.

  The next step for all three would be building on a background thread (a Web Worker).
- The frame meter reports half speed coming and going.
- The picture is unchanged: farmland, snow country and the city, drawn without anything moving, match 0.267v to within 1 in 255 everywhere.

## 0.267v - WebGL

From the user (prompt 64): "Go straight to WebGL", after the WebGL test (prompt 60) and the frame meter (0.266v).

- **The game is drawn with WebGL now,** the browser's own way of drawing with the graphics card, wherever the browser has it on a computer. There's nothing to install and no library. The painter makes the same calls as before, and a new file, `src/stack/gl.js`, does them with WebGL. Every picture the painter draws from is copied once onto big sheets on the graphics card: 2048 pixels square, 10 to start, up to 24. A frame's thousands of calls then go in about 13 draws.
- **Every model is drawn slice by slice.** With WebGL there are no ready-made pictures at an angle, so turning the camera costs nothing extra, and buildings no longer jump a pixel while it turns.
- **Measured in Claude's browser, the drawing alone:**
  - The city at night: 0.68 ms a frame, against 1.62 ms for 0.266v's 2D canvas (2.4 times quicker). By day: 0.45 against 1.19.
  - Turning the camera a full circle: 1.1 ms a frame on average, against 4.4 (4 times quicker). After the first turn there are no slow frames at all.
  - Arriving in the city at night: 17.7 ms a frame typically, against 20.9. 216 of 300 frames went over 16.7 ms, against all 300, and the worst was 61 ms against 83.
  - Arriving is still slow, because building fills the frame. That's the next fix.
- **The picture is the same.** It was compared pixel by pixel with the 2D canvas at the same moment: in the city by day, dusk and night, in rain by day and night, on farmland, at sea, in snow country, and from three camera angles. 0.04% to 0.3% of pixels are a little different, and at most 0.11% by much. That's the edges of turned shapes, which the 2D canvas softens and WebGL keeps sharp. `tools/gl-check.js` does the checking.
- **The 2D canvas stays as the fallback.** A browser without WebGL2 gets it by itself, and `?gl=0` in the address forces it. Phones keep the 2D canvas until v1; `?gl=1` tries WebGL there.
- **A bug found on the way, and fixed.** Since 0.259v, things in moving groups (traffic, sheep, gulls, street lamps) had no squash number. Drawn slice by slice, they had no place on the screen. The ready-made pictures don't use that number, so players never saw it, but WebGL would have.
- If the browser takes the graphics away, the game keeps itself and loads again, as with the 2D canvas. This was checked by taking them away on purpose.
- The frame meter says which drawing is in use, and how many draws a frame takes.
- **Not checked:** the user's own browser (Brave, on this Mac), Safari, a real screen with the pane in front (Claude's pane was hidden, so frames were stepped by hand), and the lighthouse's turning beam at night. The calls the beam uses were checked on their own.

## 0.266v - Frame meter

From the WebGL test (prompt 60): before deciding between WebGL and a background thread, find what the user actually feels on their own computer (prompt 62, "Add the meter").

- **A frame meter, for testing only.** Open the game with `?test` at the end of the address and press **T** to show or hide it (`?test&meter` opens with it showing). Without `?test` it isn't there at all, and T does nothing.
- **It shows** the frames a second, the screen's own pace, a graph of the last five seconds (one bar a frame, with dashes where the screen wants the next one and a red tip on every late frame), and where each frame's time went: **thinking** (the game moving everything), **drawing**, **pictures** (models made at a new angle, which is what turning the camera costs, and lit windows at dusk), **building** (places built as you reach them), **browser** (time none of that explains: the browser, the graphics chip or the computer) and **waiting** (for the screen's next refresh, which is spare time when a frame is on time). It says when the game has dropped to half speed for good, and since when.
- **It keeps everything from the moment the game loads,** so it can be opened after a stutter and still show it. **Copy report** puts a short write-up on the clipboard to paste into a chat: the computer and browser, the pace, how many frames were late, the eight worst stutters with what the game was doing, where Pip was and on what, and whether the game's own work was too long or something outside the game held it up, the frame rate minute by minute, and the long frames the browser itself noticed. **Start again** clears it, to measure one stretch.
- **A note (N) takes the meter's summary along** when `?test` is on.
- The painter now keeps the time each frame spends building and making pictures (`CP.Stack.stats`), always; it costs next to nothing. The meter itself costs about 0.1 ms a frame with its panel showing, and almost nothing hidden.
- Checked in Claude's browser: the panel, T, Copy report's text, a note's summary, and the game with and without `?test`, with no errors. The pane was hidden, so frames were stepped by hand on a pretend 60 Hz screen. **Not checked:** the user's own browser, which is the point of it.

## 0.265v - Recorded

The first recorded music (prompts 57 to 61): the user's picks from round one, made with ACE-Step 1.5 from our own tunes, as they are. Wherever they picked nothing, the music made in code stays.

- **Recorded:** Morning Post and Rice Wind in the farmlands, each in four versions (sparse, full, night, rain); the main menu; the pause; The Blue Letter, The Way Home, For Genzo, and The Lantern Festival. 14 files, 19 MB, in `assets/music/`, listed with how loud each is in `assets/recorded.js` (written by `AI builds/music-ai/to_game.py`).
- **Still made in code:** Genzo's Bench, every other region's tunes, and the jingles.
- **The versions fade into each other.** When night falls, the rain starts or stops, or a third of the farmlands' jobs are done, the tune moves to the version that fits over 3 seconds, starting the new one at the same spot. Night wins over rain, as before.
- **The title card has its own music.** Just after the game loads it plays the main menu's music. Opened during play, it plays the pause music, and the region's tune waits under it and carries on from the same spot.
- **A switch on the title card:** Music, Recorded or Made in code. It's kept in this browser, like the arcade switch. A file that won't load falls back to the code-made piece by itself.
- **As loud as before:** each file is set to the loudness of our own tune, with the usual 20% drop at night and in the rain.
- `tools/serve.py` can now send part of a file, which a browser needs to jump to a spot in a tune. Restart it to get this. `tools/make-upload.py` takes the music files too.
- Checked silently, every audio element muted: the main menu after loading, the pause in play and back again, night, rain and day switches in step to within 0.1 s, a story piece, a missing file, and the switch. **Not heard by Claude:** the user's ear is the test.

## 0.264v - From a file

The user's three kept notes still wouldn't send: "Failed to fetch" (prompt 56). Nothing had reached the server, which is what happens when the game is opened straight from its file and not through the local server.

- **A game opened as a file can send notes now.** A page opened from a file can't post beside itself. So `tools/serve.py` leaves a pass in the game's folder, `feedback/desk.js`, with its address and a secret word, and the game uses that to reach it. A web page somewhere else can't read the folder, so it can't know the word.
- **A clearer reason** when a note can't go: "the desk isn't running", or "opened as a file, and the desk has never been set up".
- Checked: the pass is taken, a page without it or with a wrong word is refused, and a note sent the file's way arrived and was answered. **Not checked in a real file page:** Claude's browser won't open one, so the user's own browser is the proof.

## 0.263v - Lost and found

The user sent two notes and couldn't find them (prompt 55): the game had said "Nobody was at the desk", so they were kept in their browser, and nothing showed that.

- **The card shows notes that are still waiting,** in red: how many are kept in this browser, why they didn't go, and a **Send now** button. They still send themselves a few seconds after the game loads.
- **The server writes down every note that arrives,** taken or refused, in `feedback/log.txt`, and any sent from a folder that has no desk. A note that goes missing can be traced.
- Checked in the browser: a note the server won't take is kept with its reason, the card shows it, Send now fails while the server refuses and sends once it answers.

## 0.262v - Press N

From the user (prompt 53): a way to leave feedback from inside the game, which is stored, tracked, and acted on by itself. It's written up in [design/feedback.md](design/feedback.md).

- **N opens a note for the maker,** anywhere: while riding, on the title card, over the bag or the map. The game waits while it's up, and Esc puts everything back as it was.
- **Quick to send.** Nine things a note can be about, ticked with the keys 1 to 9: Something broke, Looks wrong, Not sure what to do, Riding feels off, Too slow or too far, Too hard or too easy, Sound or music, Runs slowly, An idea. A line of your own if you like. Enter sends. One tick and Enter is a whole note.
- **What goes with it, by itself:** a picture of the game from just before the card came up, the real time and the game's, where you are and on what, how far along you are, the version, the screen, and the last ten errors.
- **Kept and tracked.** Each note is a file with a number (F-0001), a status (open, in-progress, waiting on the user, resolved) and a line on what was done. `python3 tools/feedback.py list` shows them. The card shows your last three notes and how they stand.
- **A new server for the preview:** `tools/serve.py` serves the games as before and takes the notes. Only pages on this computer can send one.
- **Acting on notes.** The steps are in `design/feedback.md`: one run at a time, each note claimed before it's touched, and resolved only once the fix has been checked. A new note wakes a watcher (tested). **The automatic start isn't switched on:** the Claude app wouldn't let Claude create a task that changes code by itself, so that's the user's to add (`design/feedback-task.md`). Until then, say "do the notes" in a chat.
- **Not yet:** notes from the online game. There, a note is kept in the player's browser and doesn't reach us.
- Checked in the browser: opening over the title card and while riding, the ticks, typing, sending, the stored note and its picture, a note kept when nobody answers, an empty note refused, and the game's state the same after closing.

## 0.261v - Wind-up

From the user's notes on the arcade feel (prompt 47). Only with V on; the usual ride is the same.

- **A wind-up and a bigger, bouncier rock.** Setting off from nearly still, it crouches for a moment, then lurches back with a pop and a puff of exhaust, swings past level and settles. A hard brake nods it right forward, then it swings back past level. Like a kart off the line.
- **Riders look into the turn.** On anything with two wheels, Pip turns their head and shoulders the way you're steering, before the bike leans.
- check-data passed. The Auto robot with the arcade feel on did all 76 jobs (222 stamps, no stalls).
- Pictures: `.shots/arcade-259/look-and-rock.png`.

## 0.260v - Sound check

From the user's two asks. Prompt 45: "better sounds and musics", because the old ones sounded like a phone's ringtones. Prompt 46: a horn of its own for the scooter, the mopeds and the cars, and cars that sound like cars.

- **The music is played, not just read out.** The same 19 tunes, with every instrument rebuilt. It's all still made in code, with no recordings. It's written up in [design/music.md](design/music.md).
  - **Sounds that move.** The players in a string section drift against each other. A flute has breath in it. A plucked string starts with a snap and shimmers as it dies.
  - **Notes with feeling.** A held note comes in, grows and eases off. A soft note is a darker one. A flute's vibrato arrives late. Notes that belong together are slurred, and the shakuhachi slides between them.
  - **A performance.** The tune leans on the strong beats, rises to the middle of each phrase, rolls its chords, and slows up at the end. The piano holds its pedal down.
  - **A bigger hall, and a fuller low end.**
  - **Three instruments are gone:** the clarinet, the oboe and the solo violin, which sounded most like a ringtone. Their tunes went to the flute, the shakuhachi and a small group of violins.
  - **A bug fixed on the way.** The pieces that go round (the blue letter, the ride home, Genzo's) lost their first notes each time they started again.
- **No more beeps.** Picking up, handing over, coins, chimes, the torii, talking and the bells are struck wood, metal and bowls now: each is a handful of pure notes dying away at their own speeds, with the knock of what hit it. Horns are a buzz through a mouth that opens. Everything sits in a small room.
- **The engines.** A moped's is one soft thump each time it fires: putt, putt. A car, a kei truck or a van hums, goes up through its gears, and has tyres on the road at speed.
- **Every vehicle has its own horn.** The kick scooter has a bell (ding ding), the bikes a longer ring, and the rickshaw a hand bell. Each moped has its own toot. The trikes have a rubber bulb. Each car has its own two notes, lower on the kei truck and lowest on the van.
- **Checked without listening.** Every tune's bars and chords read, every instrument in tune and looping with no click, each tune as loud as it was, each effect about as loud as the one it replaced, and all 45 sounds played with no failure. Claude can't hear, so **whether it sounds good is for the user to say.**
- `tools/listen.js` records the tunes and the effects into .wav files with nobody playing.
- **The user's word so far (prompt 46):** the moped's engine sounds good. The music is better, but still not what they had in mind. They're looking at AI-made music next, which would mean audio files in the game.

## 0.259v - Step by step

From the user's two asks (prompt 44): try a snappier, more playful "arcade" riding feel, and make each vehicle you buy a clear but gentle step up, starting with the red post scooter.

- **The arcade feel, as a test switch.** Press **V** to switch it on or off (the Keys list says so). It's off unless you choose it, and your choice is kept in this browser, not in the game's save. With it on: quicker starts and stops, tighter and quicker steering, more lean, a drift on hard turns at speed (the back steps out, dust flies, and a drift held for over half a second gives a short boost as you come out), a hop at the start of a drift, off walls and over the top of a rise, a squash when you land, and the vehicle rocking back as it picks up and forward as it brakes. Top speeds don't change, so the Swift stamp is the same either way. Auto gets the bounce and squash but never drifts. The numbers are in `content.js`, `garage.arcade`.
- **A gentler speed climb.** Every vehicle you buy is slower than before except the kick scooter, the unicycle, the rickshaw and Biscuit. The first step, kick scooter to post scooter, is now 6.5 to 8.5 units a second (was 6.5 to 11.75). The full list, before and after, is in `design/vehicle-speeds.md`.
- **Robots, normal feel:** the play robot did all 76 jobs (221 stamps, Swift missed on 2, 2,658 game seconds, up from about 2,340). The Auto-only robot did all 76 (220 stamps, no stalls). With the arcade feel on, the Auto robot did all 76 too (222 stamps, no stalls).
- Pictures of the poses: `.shots/arcade-259/poses.png`.

## 0.258v - Bare cliffs

At the user's word (prompt 43): the cliff rocks were "still buggy even after the update", so they're gone.

- **No more big grey boulders along the sea cliffs.** All 488 left in 0.257v are removed. The small stones on the grass and the rocks at the waterfall stay. Nothing else moved: the census before and after differs only by those 488.
- check-data passed. Rocks never blocked the way, so play is the same; the Auto-only robot did all 76 jobs (221 stamps, no stalls, 7 bumps).
- Pictures before and after, from four sides at two coasts: `.shots/fix-255/rocks-gone-*.png`.

## 0.257v - Rocks at rest

The grey rocks along the sea cliffs, at the user's word (prompt 42): "these rocks on the cliffs are still buggy when turned around … either remove them or glue them to the cliffs".

- **A cliff rock now lies flat at the foot of the cliff, or isn't there.** Each one used to stand at half the ground's height under its middle, so on a cliff it was half inside the rock: turned one way it was hidden, turned another it jutted out over the sea or poked up through the grass and trees above. Now a rock is only put where the ground is nearly flat all under it (less than half a unit from its lowest to its highest), and it sits on the lowest of it. Too big for its spot, it's made smaller first; if even the smallest won't lie flat, it's left out.
- 488 of the 967 rocks are kept (most in the surf at the cliff foot), 479 are gone. Nothing else on the map moved: the census before and after differs only by those 479. Rocks never blocked the way, so play is the same.
- check-data passed. The Auto-only robot did all 76 jobs (221 stamps, no stalls, 4 bumps). The robot player wasn't run: rocks never blocked the way.
- Pictures before and after, from four sides at three coasts: `.shots/fix-255/rocks-*-before-after.png`.

## 0.256v - Way back

The last thing left from the bug hunt, at the user's yes (prompt 40).

- **When the browser drops the game's pictures, the game comes back by itself.** A browser can take a page's pictures away when it's short of graphics memory or the graphics chip restarts. Before, the world went blank (only the sea, a few floating things) until you reloaded the page. Now the game keeps your game at once, loads again when the browser hands the pictures back (or after 3 seconds), and you're where you were, on the title card, with a line saying what happened.
- If it happens again within a minute, the game doesn't keep reloading: it stops and a card says your game is saved, to close a few tabs and reload.
- Checked by sending the browser's two messages by hand, both ways (with the pictures handed back, and without): the same spot to the pixel, all 76 jobs kept, the note on the title card, and the card the second time. A real loss can't be caused on purpose, so that part is untested.
- The Auto-only robot did all 76 jobs (219 stamps, no stalls). The robot player wasn't run: nothing in play changed.

## 0.255v - Mended

The bug hunt's list, fixed in a fresh Opus chat (prompt 39). 19 of the 21 are fixed, one is left as meant, one is still open. Before-and-after pictures are in `.shots/fix-255/` (`ba-*.png`).

- **No more thin blue lines along cliff tops** with the camera square to the map, the fixed camera above all. Each tile of land now also paints three rows of its neighbours' cells, not one, so a cliff face at a tile's edge has no gaps for the sea to show through. The band on the tall north cliff went with it.
- **No bare rails over the sea** at the Minato quay or the castle viaduct's south end: the short pieces of bridge left beside a viaduct are kept.
- **Nobody stands in the road at the festival**, and the cars no longer drive through anyone. Two of the lantern crowd and one of the homecoming crowd moved off the road too.
- **The sailing boats keep clear of the ferry** at every pier: three loops redrawn, 7.4 units from any berth at the least.
- **The snow heaps are on the verges** by the White Hills bridge, not in a lane or on the railing.
- **No strip of water across the road** at the ends of the falls-top bridge and the spring's pond bridge.
- **Haru and Tetsu's bench is on open grass**, not inside the cottage's roof.
- Small ones: both camera tripods off the road, the Kojima banner out of the sea, the plains banner out of the maple, the flower bed gone from under the railway, no bamboo through Shimizu's shelter, no flowers in the fountain, no power poles inside city buildings, no fire stairs over the street, smooth snow round Fuji station (the slope's light was in half-unit squares), and three post boxes' letter piles off the road (Pinewatch's box moved back a little).
- Left as meant: the sandy edge round the turning loop by the warehouse. Still open: one pale piece of the Isles Line's bridge (125.6, 131.4), cause not found. Waiting for the user: a way back when the browser drops the game's pictures.
- Checked: `tools/check-data.js`; the robot player 76/76 (224 stamps, 2,316 game seconds); Auto 76/76 (217 stamps, no stalls, 4 bumps); a list of every object before and after, which shows only the things meant to move did.

## 0.254v - Stray lines

The bug hunt, picked up after the usage limit and closed early at the user's word (prompt 30).

- **Faint lines hanging in the air are gone.** When the camera was square to the map, the land along the edge of a tile picked up one line from the next picture on its sheet, so thin streaks showed over the sea (by the red torii, for one). Each level's picture now has a clear line between it and the next. Found from a picture; the map agent saw it too ("thin green lines over the water").
- **Things moved off the railway, a road and the sea.** Four hay bales (three were on the rails, one on the fence), three signposts (one in the level crossing by Inari Hill, one on the snow road, one in the sea at Hanarejima), and the paint crew, who stood where the yellow line's track runs.
- **No power pole beside a torii.** The one by the red torii crowded the gate. The same rule took two more away, at Hanarejima and by the lighthouse.
- The letters on the tool buttons are never smaller than 11 px.
- Checked before the last map changes: Auto did all 76 jobs with no stalls, the robot player all 76, every card fits a 1024 by 600 window, and nobody else stands on rails or in the sea. Safari ran the whole check with no errors (with the Mac locked, so slowly).
- **Not finished.** The two checking agents were stopped part-way to save usage. What they had found is in `design/hunt-angles.md` and `design/hunt-map.md`, and what's still open is listed in `CONTEXT.md`. The robots weren't run again after the hay, signpost and tile changes; those were checked against the map in code and in pictures.

## 0.253v - The bug hunt

10 November 2026. Prompt 29, the first part of the bug hunt. **It was cut short when the usage limit was reached**, so this is what was found and fixed up to then. What's left is at the top of "Where it stands" in CONTEXT.md.

- **Auto no longer gives up with nothing in the way.** It did, about once a game, in two places.
  - North of the scarecrow it cut a corner into a signpost, backed off, aimed at the same spot and hit it again, three times. Now, if the straight way to where it's aiming isn't clear, it looks less far ahead and keeps to the trail's own line.
  - Leaving Mio's mill it was only turning round after a hand-over. The "getting nowhere" check from 0.249v counted that as stuck and backed off, which undid the turn. Now anything that's moving gets four looks to get nearer before that counts.
- **Four lines that no longer fitted.** "The little red train" in Mio's and Uki's lines (the train isn't red), Hiro's "ferry captain in Old Town" (he's at Minato Harbour), and Teru saying the same closing line for the oil and for the lantern.
- **A note waits while you can't see it.** Its seconds don't count while the window is hidden or the menu is up, so a lesson isn't lost by looking away.
- **The testing hook is behind `?test`.** It used to be there for every player.
- **Tools.** `node tools/check-data.js` checks that every job, person, place, station and hint points at something real: it found nothing wrong. `tools/browser-check.html` tests the game by itself in any browser. The Auto robot writes down everything round it when Auto gives up.
- **The README, the roadmap and the story notes** are brought up to date.
- **Checked:** the robot on Auto alone played the whole game with no stall at all, 76 jobs and 219 stamps. The robot that shops did all 76 jobs, 213 stamps. No errors. These runs were before the note and testing-hook changes, which are small.
- **Not finished:** the two checking agents were stopped part-way, so their findings are partial (`design/hunt-angles.md` and `design/hunt-map.md`, if they got that far) and none are fixed. Safari loaded and started the game, but its report hadn't come back. Nobody has played by hand.

## 0.252v - A quicker start

10 November 2026. Prompt 29, the speed step of [design/audit.md](design/audit.md) (section 6). Nothing in the world changed: every speed-up was checked to give the same result as before.

- **The game loads quicker.** Building the world took about 3.5 seconds in this app's browser. It now takes about 2.7 the first time and about 2.1 after that. On a quiet machine the same loads are 2.1, 1.75 and about 1.3 seconds.
  - **Where rails cross roads.** The game tried every piece of every railway line against every piece of every road, a hundred million pairs. That one search was a quarter of the whole loading time. It now skips the pairs that are nowhere near each other, and takes a fiftieth of the time.
  - **The land's shape is kept between visits.** Working out the shape of the land is the longest step that makes nothing but numbers. They're now kept in the browser, 17 MB, and read back next time: 2 thousandths of a second where it took half a second. The copy has a key made of the plan and of the code that does the shaping. Change either and it's worked out again. If the browser can't keep things, the game builds as it always did.
- **The city after dark does less work.**
  - A slice of a building with a lit window was drawn twice, the building and then its panes. Once the lights are fully on it's drawn once, from one picture: 750 fewer pictures a frame in the city.
  - Each lamp and window asked every building on the screen whether it was in the way. Now it only asks the ones in its own strip of the picture: about a sixth of the questions.
  - **Honest note:** on this Mac the time for a frame didn't change that I could measure: about 9.5 thousandths of a second riding through the city at night, either way, and 5.5 by day. These two were cheap here already. They should help most on a slower machine, which I couldn't test.
- **Held back, on purpose.**
  - Keeping the painted ground too would save another third of a second, but the painting is tangled up with marking where the roads are, so a mistake there would be a wrong map.
  - What the city really costs, by day and night, is 2,200 slices a frame, because its long rows are drawn slice by slice so that their pieces meet exactly as the camera turns. Turning them into single pictures is the big win, and the kind of change that made buildings jump about before (prompt 19). It needs its own careful go.
- **Tools.** `tools/world-check.js` turns everything that's built into a number for each part, to prove a change to the building hasn't changed what's built. `CP.loadTook` and `CP.Land.took` time each step of loading. `CP.Stack.plainNight = true` draws the night the old way, for comparing.
- **Checked:**
  - The world's numbers before and after the faster search, and built against read back: every grid, the roads, the railway, the crossings, the stations, the plan and all 15,976 objects the same.
  - A kept shape with the wrong key, and one with a grid cut short: neither was used, and the land was built again, the same.
  - Night pictures the old way against the new at five places in the city: four had no pixel different. The fifth differed from itself too, drawn twice the same way, because something in it moves.
  - 646,572 lamp-behind-a-building questions asked both ways on a night ride: the same answer every time.
  - The robot that shops, on a world read back: all 76 jobs, 218 stamps, no errors. The robot on Auto alone: all 76 jobs, 216 stamps, no errors. It gave up once, by Mio's mill this time, and went on when pressed again: one more for the bug hunt.

## 0.251v - A fair clock

10 November 2026. Prompt 29: "Let's fix Balance, Speed and the bug hunt on this chat". This is the balance step of [design/audit.md](design/audit.md) (2.1 to 2.3), with the map names asked for in prompt 28.

- **The Swift clock starts again at every stop.** Each parcel's clock used to start when you took it, and its time was worked out as if you rode straight there with it. Carry four and only the first could be on time, so a bigger vehicle earned more coins and fewer stamps. Now, whenever you pick something up or hand something over, everything aboard gets its time again from where you are. The stamp is for riding the next stretch well, in whatever order you choose.
  - Something warm or cold still spoils by how long it's been aboard, whatever the clocks say. The soup doesn't know about the stops.
  - A one-time note says so, the first time you hand something over with more aboard: "The blue bar under an address is its Swift clock. Every stop fills them all up again, so carry as much as you like."
- **Fifteen seconds at least**, where it was nine. Akari's letter to Kuro goes two doors along, and turning round used to cost the stamp.
- **Mochi's stamp can be earned.** His clock started at Aya's door for a ride from her door to her door: nine seconds to go and find him and walk him home. Now it's the ride to wherever he is, and it starts again when you find him.
- **Coins: nothing changed, because the audit was wrong about them.** It said most of the money comes in the last third of the game. That was the robot's coins in hand, which pile up once it has bought everything on its list. What it earns is steady: 680, 760, 720 and 640 coins in the four quarters of the game, about 37 a job. A game with nothing bought earns about 30 a job, a little more as it goes on. So pay stays as it is. The fast cars come late because the story brings them late, not because of money.
- **Place names wait until you've been there.** A name used to show on the paper map as soon as the middle of the place was drawn, which was from a little way off. Now it shows once you've ridden into the place, the moment its name comes up on the screen. A whole region's name also waits until its middle is on the map. A game saved before this keeps every name its map already had, and the whole-map reward still shows them all.
- **Tools.** `tools/tally.js` writes down every delivery a robot makes: when, how much was aboard, the time against what was allowed, the stamps and the coins. The robot now follows the game's own trail onto a platform. From some sides its own way led to the fence, and with nothing bought it never got on the train.
- **Checked:**
  - Two letters taken at the post office, then something from Hiro, then one handed over: each stop set every clock to nought, with the time worked out afresh from there. A warm thing and a cold one kept spoiling through a stop at the same pace as before.
  - The robot that shops, from the very start: all 76 jobs, 215 of 228 stamps where it had 199, and 8 Swift stamps lost where it lost 24. With two aboard it lost 1 of 27, where it lost 9. What it still loses is its own fumbling.
  - The robot on Auto alone: all 76 jobs, 221 stamps where it had 211, no errors. It gave up once, in the rice north of the scarecrow, and went on when pressed again. That spot has done it before, and it's on the list for the bug hunt.
  - A new game's map after the opening: one name, "Post office". An old save loaded with all 35 names it had.

## 0.250v - Settling in

10 November 2026. Prompt 27: "Do next", for the comfort version in [design/audit.md](design/audit.md) (3.2, 1.5, 3.1 and 3.4). Pictures: [design/settling-in.jpg](design/settling-in.jpg).

- **A title card.** It's up when the game loads, and whenever you press Esc or the new Menu button. Nothing moves while it's up, so it's the pause too: the clocks, the traffic and the trains all wait, and the music plays on.
  - Continue (or Start, on a new game), New game, Keys, Sound, Save to a file and Load from a file. Up and down move between them, Enter presses one, Esc goes back.
  - As the game loads, the card sits to the left and the rest of the screen keeps out of the way, so you see where you are: Pip on the platform beside the train, or the road where you left off.
  - New game asks first, and lands on Back. It used to be "Start over" at the bottom of the bag.
- **Keys.** A card that lists what every key does. And the buttons under the small map say their keys underneath: Bag B, Map M, Auto G, Menu Esc.
- **Save to a file, and load from one.** "Save to a file" puts your game in your downloads as `delivery-artist-2026-11-10.json`. "Load from a file" opens the browser's own file chooser, then shows what's in the file (deliveries made, stamps, coins, when it was saved) and what it would replace, and only loads on a yes. A file that isn't one of ours says so and changes nothing. A loaded game goes through the same check as any save.
- **One big trail.** Only the trail you're following is drawn in full, with its distance on the road. The others are small darts, and they only show where they go another way. So the road ahead has one line on it, and each turning has one. On the small map and the paper map the others are thin lines.
  - The one to follow is the nearest, and it only changes for one that's clearly nearer. Or it's the one you choose: press its number, or click its address in the list. Auto goes there too.
  - The way to Genzo's shed, when you can first afford the post scooter, is still always in full.
  - With more than four things aboard, the list on the road only writes out the address you're going to next. The rest are just who they're for, with how far. All nine whole addresses took a third of the screen.
  - A one-time note explains it: "The big trail is your next stop, and the small ones are where the rest go."
- **The bag's Close stays in view.** With a full van the bag was taller than the screen, and Close and the sound switch ended up below the fold. Now what's in the bag scrolls, and Trails, Sound and Close stay put at the bottom.
- **Small things from the audit's list.**
  - Point at a parcel in the list of boxes, on the road or on the cargo card, and it says whose it is: "Letter, for Hiro".
  - The shed can show every vehicle at once: a small picture each, its name, and its price or "Yours". The button is "All 17", or press up. A click looks closer at one.
  - The counters, the buttons and the bag's card don't show until the opening scene is over.
  - The smallest writing never goes under 11 pixels, however small the window.
  - The page has its own little picture (a letter with a red seal, drawn in the page, so still no image file) and a description.
- **A new dead end, found and fixed.** The robot stopped at a shut barrier on the wrong side of the road, in Old Town, in a parcel van. The oncoming cars couldn't get off the crossing past it, so the train waited for them, the barrier stayed down, and the robot waited for the barrier. A player could do the same. Now a driver who's held up by you with a shut crossing to get off, or with somebody behind who has, pulls over and squeezes past, the way they do when you honk.
- **The robot runs fast again.** Its loop no longer rests on a timer, which a tab that's out of sight only runs once a second. A whole game takes about two minutes.
- **Checked:**
  - The title card: Continue, New game and back, Keys, the sound switch, Esc from every card, the Menu button, and that it won't open over the bag or the map. With it up, the game's clock didn't move.
  - A game saved to a file, changed a little, and loaded back: it came up as saved. A file that wasn't a save, and one that wasn't JSON: "That file isn't a saved game of Delivery Artist."
  - Nine parcels in a parcel van: one trail in full and one distance on the road, where there were nine of each. A number, a click on an address and Auto all changed which.
  - The bag with nine parcels at 1290 by 1000 and at 1280 by 720: Close in view at both.
  - The crossing in Old Town, parked on the wrong side for 15 game minutes: without the fix the barrier came down once and stayed down, 775 seconds, till the test ended. With it, the barrier came down and went up again 19 times, and the longest wait was 8 seconds.
  - The robot riding by itself, from the very start: all 76 jobs, 199 of 228 stamps, 2,577 game seconds, no errors. Its first try on this version is what found the crossing: it stopped at 46 jobs.
  - The robot on Auto alone: all 76 jobs, 211 stamps, 3,942 game seconds, 6 bumps, no errors, and it never gave up anywhere.
- **Not done, on purpose:** two things in the audit's list need a yes or no first. Place names show on the map a little before you reach them. And the font comes from Google, the game's only outside request: keeping a copy in the game would mean adding a font file.

## 0.249v - No dead ends

10 November 2026. Prompt 26: "Yes, fix them", for the safety fixes at the top of [design/audit.md](design/audit.md). Pictures: [design/no-dead-ends.jpg](design/no-dead-ends.jpg).

- **Level crossings can't lock up.** A train used to stop for anybody "on the crossing", and that reached out as far as the barrier. So whoever waited at a barrier held the train up, and the train held the barrier down, for ever. Now:
  - A train only stops for something really on the rails: its own width, plus yours.
  - While a crossing is shut, nothing gets past its barriers, or nearer the rails than a train needs. That matters where a road crosses at a slant and the far end of a barrier is almost on the rails.
  - If somebody is on the rails after all, whatever shut them in is taken away, so they can always get off.
  - Auto keeps going if it's already past the barrier when the crossing starts to close, as the traffic does. It used to stop dead where it was.
- **The train lesson's trail follows the path to the platform.** It ran along the track bed from the level crossing, inside the fence. Now it leaves the road where the station's paved way does, and follows that over the track and onto the platform. Auto rides it down the middle, and says "Here we are" on the platform.
- **"Not now" ends the train lesson.** Shut the station map without choosing a stop and the trail goes by road, with a note: "By road, then. M on any platform calls a train." It used to keep pointing at the platform you were standing on.
- **Auto hands back when it's getting nowhere.** Getting somewhere now means getting nearer along the trail than it has been yet. Pushing at a fence, it used to back off and come back, which counted as riding, and it never gave up. Now it says "Auto can't see a way through. Over to you." after about 13 seconds. And if anything holds it up for 45 seconds, it says so and hands back.
- **A save the game can't read no longer blanks the page.** Anything in a save that isn't the kind of thing it should be is left out, and so is any job, vehicle or colour the game no longer has. You're told once, and the old save is kept aside in the browser (the save's name with ".unread" on the end). If the game can't start at all, for any reason, a plain card says so, with "Try again" and "Start over".
- **Nagi's letter is signed "The post office".** It was signed "Genzo", which spoiled Kuro's line later: "Forty years, and that's the first thing he's ever signed." The looping g's are still the clue.
- **The robot on Auto** takes the train for Mio's letter now, as the lesson says.
- **Checked:**
  - At the crossing north of Inari-mae, a scooter held at the spot where Auto locked before: two trains passed in 110 seconds. A scooter standing on the rails: the train waited the whole 70 seconds, nothing shut the scooter in, and once it left the trains ran again.
  - At the yellow line's slanted crossing by Inari Hill, a scooter waiting right by the near end of the barrier: six trains passed in two minutes.
  - Mio's letter on Auto, from the post office: on the platform with the station map open in about 11 seconds, with no part of the trail on anything solid. After "not now", Auto rode on by road.
  - Three damaged saves loaded, and the game started each time. With one script broken on purpose, the card came up, and "Start over" put the save aside.
  - The robot played the whole game from the very start: all 76 jobs, 202 stamps in 2,691 game seconds, no errors. Its first try stopped three jobs short: at a shut barrier on the ride home it decided it was stuck, went off to look for another way, and ended up in a fenced corner. That was the robot's own habit, not the game, so the robot now waits at a shut crossing, as a player would.
  - The Auto-only robot, which presses nothing but Auto, finished the whole game for the first time: all 76 jobs, 215 stamps in 3,847 game seconds, 4 bumps, no errors. It took the train for Mio's letter and Nagi's lap by itself. Before this version it locked up on job 7 and again on job 16. Auto gave up once, in the rice north of the scarecrow, and went on when pressed again. Two tries to make that happen again both got through.
- **Not checked:** a play by hand.

## 0.248v - Out of earshot

9 November 2026. Prompt 24: "npc speech is still keep appearing and not going away when I am driving away".

- **What was wrong.** Two things. A bubble stayed for its full time however far you rode, and once the person was off the screen, it stuck to the screen's edge and went round with you. After a delivery, the thank-yous could follow you for 12 seconds. And "stopped beside someone" counted any moment you were nearly still, like a bump or getting caught on something, so chat could start while you were really still riding.
- **Now,** people's words stay over their heads, and when the person goes out of sight, so do their words. Small talk ends once you're 7 units away, and anything else, like thanks, once you're 16 units away. People only start chatting once you've been stopped beside them for a second. The story's words over you, the big scenes, Hinata on the ride home and the crowds cheering you home work as before. The numbers are in content.js (`tuning.chatWait`, `chatAway` and `talkAway`).
- **One thing to know:** if you hand something over on the move and ride straight on, you may only catch the first thank-you now. Stop by them to hear the rest.
- **Checked:** delivering to Nagi and riding off: his words stayed over him, hid when he went off the screen, and closed at 16 units (before: 12 seconds stuck to the bottom edge). Riding past Genzo: nothing. Stopped by him for 0.6 seconds: nothing. For 1.8 seconds: he chatted, and his words had gone by 10 units as I rode off. The robot played the whole game from the very start: all 76 jobs, 202 stamps in 2,856 game seconds, no errors.

## 0.247v - First rides

9 November 2026. Prompt 22: "Yes, build it", for the plan in [design/tutorial-train-ferry.md](design/tutorial-train-ferry.md). Pictures: [design/first-rides.jpg](design/first-rides.jpg).

- **The first train ride, Mio's letter (b1).** While the train is the quicker way, the trail goes to Hibari station's platform instead of along the road, and a note says once what to do: ride onto the platform, pick Mizuno, and the train takes you right there. On the station map, a station near where something in your bag is going has its name in gold, so Mizuno stands out. Once you're near Mizuno, by train or not, the trail goes on to the mill. Mio's thanks now end with "The train goes back the way you came. Lovely ride."
- **The first ferry ride, a new job (a4).** Once b1 is done, Genzo has a letter for Captain Nagi, who has brought his ferry round to Hibari Port to try the engine. It's about his engine parts, which have sat in Genzo's shed for eleven years. Nagi waits by the pier, and once he has his letter, the trail shows you onto it. Press E on the pier, and with a note on how the ferry works, he takes you once round Hibari's bay and back, about 15 seconds aboard (Space skips). Back on the pier he says "One passenger. It's a start", and when you ride off, he goes back to Minato. The ferry still rests until n2, as before.
- **Nagi's letter only opens until the city does (s5).** A save that's already past s5, like yours, never sees it, and its stamps don't count in the total. If you're carrying it when the city opens, he waits at Hibari for it, and the lap still works. If you skip the lap, he goes home once the city's open and you've ridden off. So the letter can always be delivered, and he's never stuck at Hibari when Minato needs him (from i2).
- **Auto** takes you onto Nagi's pier too, and stops there. There's no trail while you're on the lap.
- **No "little red train" for the ride from Hibari.** The train that comes for you there is the loop line's silver and green one, so the new lines just say "the train". Uki's older lines about the little red train to Kagami Lake stay: that's the red line on the map.
- **The robot** now takes the train for b1, picking the station on the map nearest where it's going, and rides Nagi's lap.
- **Checked:** the robot played the whole game from the very start twice, before the last rule for Nagi's letter: all 76 jobs both times, the second in 2,682 game seconds with 201 stamps, no errors. Each time it took the train to Mizuno for b1 and rode Nagi's lap. A third run, on the final code, did the same first rides, then got stuck on a level crossing (below) at 1,042 game seconds. In a test tab: the trail to the station, the station map with Mizuno in gold, the ride to Mizuno and back, Nagi's letter and lap, the trail onto the pier, and Auto to the pier. Three kinds of save: past s5 without the letter (it stays closed and Nagi stays at Minato), carrying it past s5 (he waits, the lap works, then he goes home), and the lap skipped (he goes home once you ride off). Your own save: the letter stays closed. Not checked: the whole opening played by hand.
- **Found, not fixed: a trap on a level crossing.** In the third run, the robot's kei truck got onto the loop line's crossing just north of Inari-mae (111, 148 on the map) as the barriers came down. It was shut in between them, and the train waited for it to get off, so neither could ever move. A player could get stuck the same way, most easily in a big vehicle. It isn't from this version: the barriers only shut once nobody's on the crossing, but something half on it when they shut can still end up inside.

## 0.246v - The terrace cut

9 November 2026. Prompt 21: "error on map", with a picture of the new street in Old Town. Picture: [design/terrace-cut.jpg](design/terrace-cut.jpg).

- **What it was.** The street that 0.243v added, from the harbour road up to Old Town's west arc, climbs the edge of Old Town's terrace exactly where there were broad stone steps. It rode up the steps' own slope, so its heights looked right, and that's all that was checked then. But the steps, with their two side walls, were still drawn right across the street.
- **The fix.** Those steps are now a plain slope cut through the terrace's edge, as wide as the street, with nothing on it. The street climbs evenly from the harbour level to Old Town, and Biscuit rides it at full speed both ways. The terrace wall still stops either side of it.
- **Checked:** the street from eight sides, close up where the steps were, a ride both ways, and every road on the map for anything standing on it or any steps across it: none.

## 0.245v - On deck

9 November 2026. Prompt 20: the moped on the ferry, people's chat while riding, speed on paving, stations and ports on the small map, old UI problems, and a plan for a first train and ferry ride. Pictures: [design/on-deck.jpg](design/on-deck.jpg). The plan: [design/tutorial-train-ferry.md](design/tutorial-train-ferry.md).

- **Pip on the ferry.** The smaller ferry's foredeck was too short, so the bike overlapped the cabin, and Pip was drawn over the whole boat, even when the cabin was nearer. Now the deck is flat (it rose to the bow and showed as stacked layers from the side), the cabin is shorter, and the cabin is a piece of its own: it hides Pip when it's nearer the camera, and Pip shows in front when he's nearer. Minato's own ferry, the same boat, matches.
- **People keep their chat to themselves while you ride past.** It only comes up once you stop beside someone. Hinata on the ride home, and the crowds cheering you home, still talk. It's one setting (`tuning.chatter` in content.js: 'stopped', or 'always' as before).
- **Paving rides like road.** The post office's yard and every paved square counted as grass, so the kick scooter crawled across it (2.6 units a second; now 6.5). Nothing laid out on the map moved.
- **Stations and ferry ports on the small map:** a little train in its line's colour for each station, and a white anchor on blue for each open port, upright as the map turns.
- **Old UI problems fixed:**
  - "Pack it for me" kept everything where it already was, so it mostly did nothing, and when you'd just picked something up it shut the card. Now it packs everything again from scratch, biggest first, so the room left is in one piece, and the card stays open. It's greyed out when it wouldn't change anything.
  - The testing buttons in the bag (next tune, skip to dusk or rain, try the ending, the frames a second) and clicking the map to jump there only show with `?test` in the address. Starting over and the version are still there for everyone.
  - The "Press E" prompt and people's chat no longer show over or under an open card.
  - In Genzo's shed, the vehicle's name and the arrows stay at the top while the paint and helmet rows scroll.
- **Checked:** pictures of the ferry from seven sides, the cards, the small map and the speeds; the robot played the whole game from the very start: all 75 jobs, 207 stamps in 2,214 game seconds, no errors.

## 0.244v - Every angle

9 November 2026. Prompt 19's last part: the visual bugs the user found, and the ones the new angle-bugs agent found by turning the camera all the way round at every part of the map. Its report is at the top of [design/visual-bugs.md](design/visual-bugs.md); before and after: [design/every-angle.jpg](design/every-angle.jpg).

- **The "big blue streaky shape" was the waterfall** in the north-west, not something by the Akabashi Bridge. It was 12 units wide, more than twice the stream that feeds it, so it read as a striped slab, and at night as a blue patch. It's now as wide as its stream, and its water is lit by how steep it really is, so its rows don't stripe.
- **The truck beside the road was really there.** One of the expressway's routes kept to its wide outer lane on the ordinary roads too, 2 units out from the middle: on the verge, the cliff edge and the railway at the Akabashi crossing. It now keeps to the ordinary lane off the expressway.
- **The lines on buildings are gone.** A wall at a slant to the map's grid is a staircase of tiny blocks, and at every step you saw one block inside the wall, which took the dark colour of the wall's inside. Now it takes the lit outside's. Walls at a slant are also lit by the wall's own direction.
- **Less shifting while the camera turns.** To keep up, a building's picture made at a nearby angle stands in for a frame. It could be up to three angle steps out, so buildings jumped by a pixel or two. Now it's at most one step out, and more are made each frame on a computer. Frames take as long as before.
- **Things in the way, from the older bug list, all fixed:** the power pole in the snow road below Fuji, the cherry tree and the post box in Sakura's lane, the stone lanterns on the lane under Inari Hill, the fish rack across Kojima's lane, the post box in the street at the fish market, the fortune-slip rack in the lane by the duck pond, the pole in front of the tea torii, the wires into the ring torii, the fence running down the cliff at Inari-mae, and the little trees at the top of the Shimizu and Miharashi piers. (The piers themselves were fixed in 0.242v.)
- **Checked:** pictures of each fix from the same spot before and after, the camera turning over the same city wall, frame times while turning, and the robot playing the whole game from the very start: all 75 jobs, 206 stamps in 2,268 game seconds, no errors.
- **Left as they are:** the snow on the inn's roof at Frostholm shows each step of the roof's slope as a pale line, which is how a sloped roof of blocks looks; the sheep that wander out of their pens; the brown lines in the lake; two bare patches of forest floor; and a street lamp beside the red torii.

## 0.243v - New neighbours

9 November 2026. Prompt 19, the rest of the map review's fixes: a street where the city needed one, and something to do in the places that had nothing. Picture: [design/new-neighbours.jpg](design/new-neighbours.jpg).

- **A street from the harbour road to Old Town.** From h2 up to the end of the west arc at cW. They were 31 units apart and 177 by road; now it's 31. The buildings along it moved to make room, and only those.
- **Five new jobs, 75 in all,** with four new people:
  - **b6, Mio to Uki** at Kagami Lake, once the mill's wheel turns (after b1). Uki fishes off the old jetty at the end of the red line, and puts them all back.
  - **b7, Kenta to Granny Ine** at Westfarm, once the scarecrow has written back (after c4). In crayon, very big. She has a goat.
  - **m3, Madam Uo to Ume,** the diver at the end of the far south quay (after m1). She hasn't brought an urchin in a month.
  - **i5, Goro to Kama,** at the bathhouse at the city's east end, which had no job at all (after i1). Forty years his smoke has gone in Goro's window.
  - **y13, Sumi to Kaze,** a warm potato, a short ride inside the White Hills (after y5 and y7). "Report one thousand, one hundred and ten and a half."
- **Checked:** the robot played the whole game from the very start: all 75 jobs, 208 stamps of 225, in 2,247 game seconds, quicker than with 70, thanks to the new street. No errors.

## 0.242v - The Sakura channel

9 November 2026. Prompt 19: the map review's fixes, a smaller ferry, and Sakura cut off so the ferry can come back through the middle instead of down the east edge. Notes and times: [design/sakura-channel.md](design/sakura-channel.md); pictures: [design/ferry-network.jpg](design/ferry-network.jpg), [design/sakura-channel.jpg](design/sakura-channel.jpg) and [design/piers.jpg](design/piers.jpg).

- **The Sakura channel.** Sakura is a real island now, with a narrow channel between it and the city's tip, so its locked gate holds. The road from Wajima to the city moved a little east and crosses the channel's mouth on a longer bridge.
- **A second lift bridge,** on that road at Wajima, and a gentle hump in the loop line's sea bridge, so the ferry gets from Minato into Kojima Bay. The expressway was already high enough.
- **The ferry's new way.** Minato, Kojima Bay, the Wajima lift bridge, the channel, the middle sea, then west to Hibari, east to Old Town West, or north up the strait to Shimizu and on along the north to Miharashi. No more east edge. Minato to Hibari is about 30 seconds aboard (85 before). Minato to Miharashi is the one trip that got longer: 55 seconds (41).
- **A smaller ferry,** three quarters of its old size.
- **Four island piers on the same ferry,** in place of the review's second boat: Sakura Pier (opens with j1), Lighthouse Pier (l2), Fuji-minami (y1) and Old Town West.
- **Piers meet the land.** Every pier starts level with the end of its road and slopes gently down to the water. Before, the new ports' piers started at the foot of the cliff, a step of up to 1.8 below the road.
- **Trains wait for you** on the first job (a1) and the ride home with Hinata (z1), so no barrier comes down on your way.
- **Okami's letter (y3) rides home with Hinata,** instead of sending you from the White Hills to the post office and back mid-chapter. Genzo reads it in the homecoming.
- **The city's houses** have dice of their own for each row and plot, so a change to one road only moves the houses along it. They were shuffled once by this.
- **Fixed:** raising part of a railway bridge no longer drops the rest of it.
- **Checked:** every fixed object before and after; 20 ferry trips; the piers from four sides; the robot played the whole game from the very start: all 70 jobs, 193 stamps in 2,292 game seconds, no errors.

## 0.241v - Fair speeds

9 November 2026. The last part of prompt 18: "Speed of the vehicles are not balanced. Check that." The check and the table are in [design/vehicle-speeds.md](design/vehicle-speeds.md), with a chart: [design/vehicle-speeds.png](design/vehicle-speeds.png).

- **The check.** Every vehicle rode the same countryside loop and town loop three times, driven like a careful player with the keys, with the traffic out of the way. The test is kept as `tools/vehicle-bench.js`.
- **What was wrong.** The cafe racer and the kei sports car had more top speed than the roads let you use: in town they were no quicker than Biscuit and bumped into walls 25 to 45 times a lap, which hurts fragile parcels. The hill jeep got stuck scraping round corners in town. The rally hatchback was as quick as the sports car in the countryside, with 4 boxes and a seat. The kei truck and the parcel van struggled in town.
- **What changed.** The cafe racer's top speed went from 17.2 to 15.6 units a second, and the kei sports car's from 17.8 to 16.4, with tighter turns and better grip. Now they're the two quickest in town and country, with 5 and 6 bumps a lap in town. The rally hatchback is about as quick as Biscuit on the road and as quick as before off it. The jeep, kei truck, hatchback, parcel van and convertible pick up a little quicker and turn a little tighter; the jeep went from 92 bumps a lap in town to 14. Nothing else changed.
- **The ladder now,** quickest first: the kei sports car, the cafe racer, Biscuit, the post scooter, the rally hatchback, the convertible, the hatchback, the sidecar, the jeep, the kei truck, the tuk-tuk, the post trike, the parcel van, the cargo bike, the kick scooter, the rickshaw and the unicycle. The fewer boxes, the quicker, on the whole.
- **Checked:** the robot played the whole game from the very start: all 70 jobs, 192 stamps in 2,289 game seconds, with no errors. It only rides the post scooter and Biscuit, which didn't change.

## 0.240v - Sightseeing

9 November 2026. Prompt 18: rides on the train and the ferry should be "a chill travel with sightseeing", skippable for anyone in a rush; the red line should be green like Tokyo's Yamanote line, and the green line red; and the lines on the map should be softer, in full colour only where you pick where to go. Notes: [design/map-trains-ferry.md](design/map-trains-ferry.md); pictures: [design/sightseeing.jpg](design/sightseeing.jpg).

- **Slow rides.** With you aboard, your own train runs at about 12 units a second instead of 27, and the ferry cruises at 11 instead of 42. Both still come quickly to fetch you and go off quickly after. Hibari to Minato by train is about 39 seconds aboard (was 17). By ferry, Shimizu to Hibari is 27 (was 17), Minato to Miharashi 41 (was 17), and Minato to Hibari, the long way round, 85 (was 41).
- **Look around.** While you ride, left and right turn the view round you, the way they'd turn you on the road, and it stays that way till you get off. Place names pop up as you pass.
- **Skip.** Space, Enter or the Skip ride button still goes straight there. The note when you board says so.
- **New colours.** The loop line is Yamanote green, and its trains are silver with a green band, like the real ones. The Kagami Line is red, and its train red with a cream band. Station boards match. In the code the lines are now `loop` and `kagami`.
- **Softer lines.** On the paper map and the small map, the railway, the stations, the trains and the ferry's way are softer: less strong, a little towards the paper, with a faint dark edge so a light line still shows on grass. On the station map and the ferry's map they're bold and in full colour.
- **Checked:** train trips on one line and across lines (Hibari to Minato, Kagami Lake to Minato, Sakura to Hibari, Takimi to Mizuno), ferry trips (Shimizu, Miharashi and Minato to Hibari), looking around and getting off, pictures of both new trains, and the maps.

## 0.239v - The lift bridge

9 November 2026. Prompt 17: the user chose option A for Hibari Port, "raise one of the bridge and make another one a raising bridge that raises its road to pass the boat and then returns back to normal", with a smooth look for all the new road and bridges. Pictures: [design/lift-bridge.jpg](design/lift-bridge.jpg); the notes are in [design/map-trains-ferry.md](design/map-trains-ferry.md).

- **The ferry sails to Hibari.** No fades are left: every trip sails the whole way. From Shimizu Port it goes down the Tobishima strait, under the lift bridge and the red line's viaduct, across the bay, under the yellow line's bridge and into Hibari's bay. Aboard, Shimizu to Hibari is about 17 seconds, Miharashi to Hibari 26, and Minato to Hibari, all the way round, 41. Space skips.
- **Which bridges.** Option A as drawn went in by the castle channel, but a closer look found a third low bridge that way: the red line's viaduct by Castle-kita, 2.4 to 3.8 units high. The way down the Tobishima strait from Shimizu Port passes only two low bridges, and the red line's Tobishima viaduct, which was nearly high enough already. So:
  - **The lift bridge** is the causeway's road bridge, the first one out from the Tea Hills. Its middle 6.6 units rise 3 units straight up between two pairs of blue steel towers on piers, joined at the top, with a machine house on each.
  - **The raised bridge** is the yellow line's bridge from Inari Hill to Sakura Isle, now a tall, gentle arch, 4.8 units high where the ferry passes, with a wide span in the middle. It still comes down before Sakura's ring lane.
  - **The red line's Tobishima viaduct** rises a little more in the middle, from 4.4 to 4.8, and its piers stand clear of where the ferry passes.
- **How the lift works.** As the ferry comes near, a barrier comes down across the lane going in at each end, with lamps flashing and the bell, like a level crossing on a wide road in Japan. Once nobody's between the barriers, the span rises, the ferry passes under, and the span comes down; then the barriers go up and the traffic goes on. Cars already past a barrier, on their way off, drive out. The ferry slows and waits if the span isn't up yet, and while it's up, nobody can ride off the ends.
- **Smooth.** While it's down, the span is the bridge's own deck, the same road as either side, markings, snow and all. Only while it moves is it a model of its own. It keeps the deck's gentle arch, so there's no bend where it meets the fixed road. The yellow bridge's arch has no sharp bends; its steepest climb is 1 in 5.9, and the red viaduct's 1 in 7.2.
- **In the painter:** a fixed object can be put out of sight and back (`off`), and a moving model can be drawn after another one wherever they stand (`over`): the span over the ferry passing under it.
- **Checked:** the robot played the whole game from the very start: all 70 jobs, 196 stamps in 2,295 game seconds, with no errors. Every ferry trip past the lift (Shimizu, Miharashi and Minato to Hibari and back), and a skip halfway. Three lift cycles with traffic: no car was ever on the span while it was up, the longest wait for the road between the barriers to clear was 1.2 seconds, and the traffic went on after. A count of every object on the map, against 0.238v on the same save, found nothing changed more than 16 units from the three bridges.

## 0.238v - The ferry sails

9 November 2026. Prompt 16: the ferry should sail between the ports, since the map is islands. Pictures: [design/ferry-sailing.jpg](design/ferry-sailing.jpg) and [design/ferry-options.png](design/ferry-options.png); the notes are in [design/map-trains-ferry.md](design/map-trains-ferry.md).

- **It sails.** Between Minato Harbour, Miharashi Port and Shimizu Port the ferry now sails the whole way, with you on its foredeck and the camera on you: out of Minato's harbour, round the east of the islands past the city and the White Hills, and along the north coast into the strait below Shimizu Spring. Quick out at sea, easing off on the bends, and slow by the piers. Minato to Miharashi is about 17 seconds, Miharashi to Shimizu 14, and Shimizu to Minato 27. Space still skips.
- **No more fade between those three.** The boat comes in from out of sight on the side it'll set off towards, so it only swings round at a pier where the sea road ends (Minato and Shimizu).
- **Hibari Port still crosses with a fade.** Its bay is ringed by bridges only 1.8 to 3 units high, and the ferry is 3.6 tall. Two ways to fix it are drawn in the options picture, for the user to choose: raise two bridges, or move the port to open sea by Wara Hollow.
- **A correction.** 0.237v said the land reaches the map's top and right edges. It doesn't: open sea runs all the way round, which is where the sea road goes. What does block the ferry is the low bridges, and Sakura Isle being joined to the city by land.
- **On the map,** the dashed blue line is now the sea road itself, plus Hibari's own way in.
- **For checking:** the picture saver can run on a second port (`python3 tools/save-pictures.py <folder> 5332`), so two can run at once.
- **Checked:** the robot played the whole game from the very start: all 70 jobs, 195 stamps in 2,280 game seconds, with no errors. Every trip was taken: Minato to Miharashi and Shimizu and back, Miharashi to Shimizu, and to and from Hibari with the fade. The sea road keeps at least 2.2 units from land all the way, and Minato's own ferry carries on from where yours went.

## 0.237v - The ferry

9 November 2026. The last part of prompt 15: ship ports, and quick travel by ferry round a loop. Pictures of all of prompt 15 are in [design/map-trains-ferry.jpg](design/map-trains-ferry.jpg), and the plan in [design/map-trains-ferry.md](design/map-trains-ferry.md).

- **Four ports, one loop:** Minato Harbour, Hibari Port, Shimizu Port and Miharashi Port, and back to Minato. Hibari's is a short pier at the end of the lane north of Hibari. Shimizu's is on the right side of the Shimizu Spring island, at the end of a new lane, out into the strait. Miharashi's is past the watchtower, on the White Hills' east coast. Each new port has a sign with a white anchor on a blue board, and Shimizu and Miharashi have a shelter.
- **Taking it.** Ride onto a port's pier and press E. The map opens on the ferry's loop, with the other ports lit up and numbered. Pick one, and the ferry comes in from the sea and ties up across the end of the pier. You ride aboard onto its foredeck, it swings round and sails out, the picture fades, and it comes in at your port. You ride off onto the pier, and it sails away. About 15 game seconds, and Space, Enter or Skip goes straight there.
- **When it runs.** From job n2, when Captain Nagi has his passengers. Before that, E on a pier says the ferry's resting. Miharashi Port opens with the White Hills (job y1), so the ferry never takes you round a road block.
- **The way round.** No water inside the map joins all four ports: Sakura Isle is joined to the city by land, and the land reaches the map's top and right edges. So on the map the loop runs through the middle between Minato, Hibari and Shimizu, and out round the edge of the map, in the open sea, between Shimizu, Miharashi and Minato. The crossing itself is the fade.
- **Minato's own ferry** still sails round the outer harbour, and it's out of sight while yours is out. After a trip that ends at Minato, it carries on from where yours sailed out.
- **On the map:** the dashed blue loop, an anchor at each port you've been near (grey until it's open), and a little ship wherever the ferry is. The key has a row for it.
- **Standing on things:** the painter now draws whatever you're standing on before you, so you're never hidden behind the ferry's deck.
- **Checked:** the robot played the whole game from the very start: all 70 jobs, 193 stamps in 2,319 game seconds, with no errors. Trips were taken between all four ports, a trip was skipped, and the hand-back at Minato was checked. A count of every object on the map found nothing changed more than 16 units from the three new ports.

## 0.236v - The Kagami Line

9 November 2026. The second part of prompt 15: a train line from Kagami Lake to Akagura Farm, joining the red line. The details are in [design/railway-network.md](design/railway-network.md), and the plan in [design/map-trains-ferry.md](design/map-trains-ferry.md).

- **The green Kagami Line.** It leaves the red line just west of Akagura and runs 208 units north up the west side of the farmlands, past Akagura Farm, the plains and Mizuno's watermill, to the foot of the slope below Kagami Lake.
- **Four halts:** Akagura Farm, Inaho, Mizuno and Kagami Lake, each with a platform, a shelter, a name board with a green stripe, a lamp and a way to the nearest road.
- **A green train,** green with a cream band, goes up and down between Kagami Lake and Akagura Farm, stopping at every halt.
- **Your own train goes there too.** Pick a green halt on the station map from anywhere, or a station anywhere else from a green halt. The line joins the red line facing west, so a train between the green line and Akagura or Hibari stops at the junction and goes back the other way, like a switchback. Kagami Lake to Hibari takes about 21 game seconds.
- **Seven level crossings,** with barriers, at 66 to 89 degrees. It's open from the start, since nothing blocks the west.
- **On the map,** the line is green, with green station icons, and its train shows where it is.
- **What moved:** the sheep pen on the plains stood where the line goes, so it moved just east of the line, with its sheep. A random field and a few trees by the pen's new place moved to make room, and the lost page by Akagura Farm moved 4 units, off the track. Nothing else moved more than 7 units from the line.
- **Checked:** the robot played the whole game from the very start: all 70 jobs, 190 stamps in 2,316 game seconds, with no errors. Your own train ran from Kagami Lake to Hibari and back. The green train ran up and down for a minute. Every halt's way out reaches a road without crossing the track. Pictures were taken at each halt, the junction and two crossings.

## 0.235v - The map

9 November 2026. The first part of prompt 15: a map you can zoom, a key you can hide, names on top, a smaller Pip, the trains on the map, and a memory leak fixed. The plan is in [design/map-trains-ferry.md](design/map-trains-ferry.md).

- **Zoom.** The mouse wheel zooms in and out where you point, up to four times as close. + and − (the buttons or the keys) do the same, and Whole map goes back out. Drag the map to move it, or hold the arrow keys. A click that isn't a drag does what it did before. The map opens as close as it was last time, round you; the station map always opens on the whole map.
- **A key** in the bottom corner: place names, deliveries, post boxes, Genzo's shed, stations and trains, torii and cameras, each with its picture. Click a row to hide that kind of mark, and again to bring it back. Hide, or K, folds the key away to a small button. Both are remembered.
- **Names on top.** Place names are drawn last of all, with a dark edge, so nothing covers them. A name that would sit on another name, or on Pip, moves a little up or down to where it's clear. Zoomed in, the post office, the watermill and the log cabin get their names too.
- **Pip, smaller:** half the size it was, with a smaller ring.
- **Trains.** Each station is a little train front on a square of its line's colour. Every train shows where it is, as a short bar in its line's colour with a pale stripe of windows, on the map, on the station map and on the small round map.
- **Open sea round the edge.** The map has a strip of sea all round it, for the ferry, which comes later in prompt 15.
- **A memory leak, fixed.** The painter keeps a picture of each thing on one of a dozen big sheets, and wipes the oldest sheet when they're full. It also noted where each picture was, and when a sheet was wiped those notes were kept, though they could never be used again. After one whole game there were 173,000 notes, 99% of them dead, and they kept growing the longer you played. Now a wiped sheet takes its notes with it.
- **Nothing else grows without end.** The pictures themselves are capped, and the ones far away are thrown out, so picture memory goes up as you explore and then holds (around 1 GB at most in a long test, which is the cap working as it was set). The sound cleans up after every note, and the number of things on the page stays the same.
- **Checked:** the robot played the whole game from the very start with the picture drawn as it played (all 70 jobs, 192 stamps in 2,235 game seconds) while memory was watched. With the fix, a second run had each sheet wiped about 48 times in its first 450 seconds, with about 2,000 live notes and no dead ones. Zooming, dragging, the key and the station map were tried with the mouse.

## 0.234v - The cargo screen

9 November 2026. The last part of prompt 14: a clearer cargo screen that's nicer to use. Pictures are in [design/cargo-screen.jpg](design/cargo-screen.jpg), and the plan in [design/parcels.md](design/parcels.md).

- **Parcels drawn whole.** Each one is a single block across all the boxes it takes, in its trail colour, with its picture in the middle, bigger for bigger things. Fragile, warm and cold things show a bar for how they're doing.
- **Drag and drop.** Pick a parcel up and drag it. While you drag, it turns see-through, and the boxes it would land in show green if it fits and red if it doesn't. Let go to put it there. Clicking still works too: click a parcel, then a box.
- **Turning:** R, a right-click, or the Turn button, even in the middle of a drag.
- **What it is.** Point at a parcel, or pick it up, and the card says what it is, who it's for, its size, and whether it's fragile, warm, cold or bulky. When someone hands you something, it's already in the best box, and the card says so.
- **The post box:** drag a letter straight from the box into one of your boxes, or click it to put it in the best one. Drag one back over the list to put it back.
- **Room at a glance:** a pip for every box, in the colour of what's in it, and what's tied on top.
- **The bag strip** at the top left shows your vehicle's places as little grids, with everything aboard drawn whole.
- **The keys stay:** arrows and Enter, R, numbers at a post box, and Esc.
- **Checked:** the robot played the whole game from the very start: all 70 jobs, 194 stamps in 2,343 game seconds, with no errors. Dragging was tried with the mouse: moving a parcel, dragging a letter in from the post box and back again, turning one mid-drag with R, and dropping one where it won't fit (it stays where it was).

## 0.233v - Room and coins

9 November 2026. The second part of prompt 14: what each vehicle carries, what it costs, and what deliveries pay. The plan is in [design/parcels.md](design/parcels.md).

- **Bigger things pay more.** A delivery pays 15 for something small, and 10 more for each box after the first: 25 for something long, 35 for the lantern paper and 45 for something big. Stamps and trips add the same as before. The thanks card says how many boxes it took.
- **New prices** for the vehicles that now do a job nothing else can: the kei truck 200 (was 170), the cargo bike 60 (was 40), the post trike 180 (was 160) and the parcel van 320 (was 260).
- **The shed shows each vehicle's room** as little grids of boxes, with their names (top box, basket, bed and so on), so you can see what fits before you buy. Under a price you can't pay yet, it says how many coins you still need.
- **Checked:** the robot played the whole game from the very start, on the red post scooter and then Biscuit: all 70 jobs, 192 stamps in 2,298 game seconds, earning about 2,530 coins. Buying the kei truck and the van as soon as it could (at 356 and 1,665 seconds), it also did all 70, but took 3,279 seconds, because they're slow and turn wide. Auto drove the van through Old Town's narrow streets to the fish market without trouble.

## 0.232v - Parcel sizes

9 November 2026. The first part of prompt 14: parcels come in sizes, and the kick scooter carries one. The plan is in [design/parcels.md](design/parcels.md), with a picture in [design/parcels-plan.png](design/parcels-plan.png).

- **Four sizes.** Small, 1 box: letters and small things. Long, 2 boxes in a row: rice flour, the blossom branch, bread for forty and Chiyo's tea set. Very long, 3 in a row: the lantern paper. Big, 2 by 2: the tea chest, the shogi board, the paint, the lamp oil, lantern five hundred and a box of fish. Long things turn, to go along or across.
- **The jobs follow it.** The first eight are all small. The rice flour is the first long thing, and the big things start in the Tea Hills. Hiro's bread for Mr Sato's forty (j4) and Madam Uo's fish for the cats (y9) are bigger now, as their words always said. Every letter is still a letter.
- **One box on the kick scooter,** the basket. Three on the red post scooter: a top box for something long, and the basket. Before, they had three and five.
- **Too big? Tied on top.** Anything too big for all of your boxes is tied on top when nothing else is aboard, and you're slower. With something else aboard, you're told it won't fit, and to come back with nothing aboard or on something bigger. Nothing can get stuck.
- **What it looks like:** the shogi board, lantern five hundred, the fish box, the oil drum, the tea set, the bread and the branch each have their own look when tied on top.
- **Packing** tries every way things could go, so a truck takes the tea chest and the rice flour side by side, and the van takes the oil, the lantern and the paper together.
- **Old saves** are packed again. Anything that no longer fits goes back to the post box, or to whoever handed it over, to be picked up again.
- **Checked:** the robot played the whole game from the very start, on the red post scooter and then Biscuit: all 70 jobs, 193 stamps in 2,301 game seconds. That's 2,118 before; the extra is one box at the start and big things tied on top.

## 0.231v - Modern houses in the country

9 November 2026. The last of prompt 13. A picture is in [design/modern-village.jpg](design/modern-village.jpg).

- **About one house in five** in the farm villages (Millford, Westfarm, Larkfield, Hay Hollow and Dry Creek) is a modern two-storey house now, in render with a balcony, on the plot where the old one stood. The snowy villages keep their log houses.
- **Nothing else moved:** the houses are laid out exactly as before, and only what stands on their plots changed.

## 0.230v - The modern city

9 November 2026. Prompt 13: the city is modern Japanese buildings, joined up along its streets. The plan is in [design/modern-city.md](design/modern-city.md), the layout in [design/modern-city-plan.png](design/modern-city-plan.png), and pictures in [design/modern-city.jpg](design/modern-city.jpg).

- **Rows, wall to wall.** Every street in Old Town and Minato has a row of buildings down each side, each facing its street, with an alley now and then. The space behind is built on in short rows with yards, and a few plots are little gardens. No more houses standing apart on grass.
- **Every building different:** one to five storeys. Render in soft colours, tile, concrete or siding. Flat roofs with water tanks, aerials and washing, roof terraces with a room on top, or low tiled roofs. Balconies with futons and plants, air conditioners, drainpipes, and outside stairs on some corners.
- **Shops below** about half of those along the streets: glass fronts or shutters, awnings, and their names on boards in Japanese (ラーメン, そば, パン, くすり, やおや and more), with upright signs on half of them. No two shops next door sell the same thing.
- **Six convenience stores,** Kotori Mart (ことりマート), on corners near the stations and squares. Their stripes and name glow after dark, with vending machines and bins outside. The name is made up.
- **Small apartment blocks** on some wide plots, big signs down a few tall corner walls, and a few of the old timber shop-houses still standing in Old Town.
- **At night,** a window's glow, a lantern's, car headlights and the trail's arrows no longer show through a nearer building's roof.
- **Nothing else moved:** checked object by object against 0.229v, nothing outside the city changed. Trees that would stand inside a new building are left out; the rest are as they were.
- **Checked:** the robot did all 70 jobs from the very start: 186 stamps in 2,118 game seconds. A frame takes about 2 ms by day and 5 ms at night in the middle of the city.

## 0.229v - Longer trains

9 November 2026. The last of prompt 12: some trains have several cars. Pictures are in [design/three-car-trains.jpg](design/three-car-trains.jpg), and the details in [design/railway-network.md](design/railway-network.md).

- **Three-car sets.** Every other red-line train is three shorter cars, with a cab at each end of the set. At 9.3 units it's as long as a platform. The others are still the railcar and the post wagon, and so is your own train.
- **They stop clear of the path.** Where a station's paved way to the platform crosses their track, at the platform's end, a set stops a little off the middle, so you can still get over.
- **Checked, with all of prompt 12:** the test robot played the whole game from the very start: all 70 jobs, 186 stamps in 2,106 game seconds. It bought the red post scooter and saw Genzo's scene, and pressed E at every post box and at the shed. Auto alone did 14 deliveries in its first 700 seconds, handing back at each post box. In 150 seconds of trains, no set ever stood on a platform's path. A count of every object on the map, against 0.224v, found nothing moved but the new block and its board, and one piece of a bridge a quarter of a unit.

## 0.228v - Genzo notices

9 November 2026. Genzo notices your first moped (prompt 12). The scene is in [design/new-start.md](design/new-start.md), and a picture in [design/press-e-and-genzo.jpg](design/press-e-and-genzo.jpg).

- **When you leave the shed with your first moped** (the first thing you buy with an engine, normally the red post scooter), Genzo says so. The deal was letters for a moped, so it's done, and Pip stays on: "An engine! So that's what you were saving for." "Well. That was the deal. You don't have to carry my post any more." "...Unless you liked doing the job?" Pip: "I liked doing the job." "Then there are more deliveries to do! Plenty more. Off you go."
- It plays once, and only before Biscuit.
- Tested with the rest of prompt 12: see 0.229v.

## 0.227v - Press E

9 November 2026. Post boxes and the shed open when you ask (prompt 12). A picture is in [design/press-e-and-genzo.jpg](design/press-e-and-genzo.jpg).

- **Nothing opens just because you rode in.** In the ring of a post box with post in it, or of Genzo's shed, a prompt shows: "Press E to open the post box", or "Press E to go into the shed". E opens it, the way C takes a picture at a camera. On a touch screen, tap the prompt.
- **Auto** brings you to a post box or the shed and hands back, and E opens it.
- **By the post office,** where the camera's ring and the post box's overlap a little, the two prompts stack.
- The first hint says to press E. In the shed, E still buys the engine, and the E that opens it doesn't.
- Tested with the rest of prompt 12: see 0.229v.

## 0.226v - The expressway, shut

9 November 2026. The expressway stays closed until the story reaches the city (prompt 12). Pictures are in [design/expressway-shut.jpg](design/expressway-shut.jpg), and the details in [design/expressway.md](design/expressway.md) and [design/road-blocks.md](design/road-blocks.md).

- **Shut, for a reason.** It's new, and the road crew open it once they've finished the Akabashi Bridge, which they can't do till their red comes. They do one job at a time.
- **Where:** striped barriers and a row of cones right across all four lanes, where its bridge leaves the shore. There's water both sides from there, so there's no riding round. A crew member stands at it, very sorry, and a board stands where it leaves the south road at Wara Hollow.
- **Sana's vermilion opens it** (job s5), the same moment as the Akabashi Bridge and the city. The crew say so, and so does the card.
- **Nobody drives on it till then,** and trails and Auto keep off it. Afterwards the traffic comes out.
- **Fixed:** something a job puts up on a bridge, a barrier or a load, is always drawn on top of the deck.
- Tested with the rest of prompt 12: see 0.229v.

## 0.225v - Smooth bridges

9 November 2026. The first of prompt 12: the road on a concrete bridge is the same smooth road as on the land. Before and after pictures are in [design/smooth-bridges.jpg](design/smooth-bridges.jpg).

- **One smooth road over every concrete bridge.** The top of a deck is painted by the same code as the road on the land, spot by spot: the same grey, the same speckle, and the same markings, lined up with the road at each end. Before, a deck was built from short slabs, each lit on its own, so lines showed across the road between them, and the markings were drawn slab by slab.
- **No step onto a bridge.** Each bridge now leaves the land at the height the road there ends up at, and never dips into the bank. Some used to start lower than the road, so a strip of bank showed between the road and the deck.
- **Evenly lit.** An arched deck is no longer lighter on one side of its top than the other, and a deck throws no dark line across the road where it comes down onto the bank.
- **Nobody floats.** On a sloping deck, riders, cars and people sat up to 4 pixels above it. Now they're on it.
- **Unchanged:** the walls, rails and piers, and the bridges kept wooden or stone (Akabashi, Kojima and Hanare), and the harbour's piers.
- Tested with the rest of prompt 12: see 0.229v.

## 0.224v - The opening, finished

9 November 2026. The last of prompt 11: the opening finished, with Pip's age. The plan is in [design/new-start.md](design/new-start.md), and pictures in [design/opening-train.jpg](design/opening-train.jpg).

- **Off the first train.** The game starts on Hibari's platform with the morning train just in. "Your first morning on the island. You came on the first train, with your scooter." The train goes on its way, and Pip rides out over the track and along the road to Genzo's shed.
- **Pip is 16.** Once Pip's ridden over, Genzo asks: "How old are you?" "Sixteen." "Moped age, then. Not moped money, by the look of that scooter."
- **Everything else in the opening is as before:** Pip wishing at the shed, Genzo calling over, the helmet, the offer and the blue letter.
- **Checked:** the test robot played from the very start, through the new opening: all 70 jobs, 185 stamps in 2,103 game seconds.

## 0.223v - The Isles Line

8 November 2026. The yellow line across the isles, with its branch to Lighthouse (prompt 11). The plan and what's built are in [design/railway-network.md](design/railway-network.md), and the pictures in [design/isles-line.jpg](design/isles-line.jpg).

- **Inari-mae, Inari, Sakura and Akabashi.** The yellow line leaves the red line just north of Inari-mae, crosses the strait, runs along Inari Hill's north slope, crosses to Sakura Isle and through its ring lane, then crosses back to the farmland and runs down the coast to join the red line just east of Akabashi.
- **The branch to Lighthouse,** from the yellow line on Inari Hill, past Hanarejima, to a halt on Lighthouse Isle.
- **Halts:** Inari, Sakura and Lighthouse each have one track and a platform beside it, with a shelter, a bench and a name board with a yellow stripe.
- **Yellow trains:** one shuttles between Inari and Sakura, and one waits at Lighthouse.
- **Ride anywhere on both lines.** The station map shows both lines and every station you can reach. Your own train runs from one line onto the other where they join, and goes back the other way where a junction faces away from where it's going.
- **Opens with the isles:** Inari Hill (b5), Sakura (j1) and Lighthouse Isle (l2).
- **Nothing else moved,** checked object by object. Rocks and wild flowers are now laid out spot by spot, so nothing anywhere else can shift when something new is built.
- **Fixed:** a line with only two stations could mix up its stretch of track; the first train on one would have stopped the game.

## 0.222v - The expressway

8 November 2026. A four-lane highway bridge from Wara Hollow to Minato Harbour, along the line the user drew (prompt 11). The plan, and why it takes the north-east ending, are in [design/expressway.md](design/expressway.md). Pictures are in [design/expressway.jpg](design/expressway.jpg).

- **Two lanes each way,** from the south road at Wara Hollow, along the coast, and out over the bay on a long concrete bridge south of Akabashi Isle and Kojima, beside the railway's sea bridge.
- **High over the water,** 4.6 units up, so the trains pass under it where it crosses the railway, and the boats under it anywhere. It starts on piers over the beach, so it never dips to the water's edge.
- **Into Minato** beside the railway, onto the west quay, where the old wooden pier was.
- **Traffic both ways,** cars, buses and trucks inside and slower vans outside. A signpost where it leaves the south road points to Minato Harbour.
- **A real shortcut:** 16 seconds from Wara Hollow to the quay on Biscuit. Trails and Auto take it when it's quicker.
- **The paper map** now shows the road bridges, the expressway's among them, instead of just the water under them.
- **Nothing else moved.** Trees and rocks are laid out as if the expressway weren't there, and only the ones on it are left out. The old pier went; its fishing boat moved to the east pier.

## 0.221v - Your own train

8 November 2026. The train is a shortcut now, picked on the map (prompt 11). The details are in [design/railway-network.md](design/railway-network.md).

- **Pick your stop on the map.** Ride onto a platform, or press M on one, and the map opens on the railway. What's open of the line is bold, your station says "You are here", and every station you can go to is lit up, numbered and pulsing. Click one or press its number. Stations on stretches that aren't open yet stay grey.
- **Your train comes straight in.** It pulls into the platform within two seconds, you're on its post wagon, and it takes you the short way round, a little quicker than the timetable's trains, without stopping on the way.
- **Skip the ride.** Space, Enter or the Skip ride button gets you to your stop at once, with a quick fade.
- **Only your train shows.** While it's out, the other trains wait out of sight and don't move, so nothing can meet it. They come back where they were once it's gone. Crossings still come down for your train.
- **Gone:** the old card with a button for each station, and waiting on the platform for the timetable's train.

## 0.220v - Straight track, concrete bridges

8 November 2026. Three things from prompt 11: Auto on every vehicle, a straight track at the crossings, and concrete road bridges. Pictures are in [design/straight-and-concrete.jpg](design/straight-and-concrete.jpg).

- **Auto works on everything you ride,** from the kick scooter at the start, not just Biscuit. The button and G are there from the first minute. On Biscuit the words still say she knows the way.
- **Fixed: cars and vans on Auto hardly turned.** Auto set the steering straight every moment, which only mattered for things that steer like a car. That's why it once got a car stuck in Hibari, and why Auto was kept to Biscuit. Now a car on Auto looks further ahead, slows for bends, turns round forward at full lock, and backs up in three goes when it's stuck. The parcel van did 15 deliveries in 10 game minutes on Auto without once handing back.
- **The track is straight.** The line no longer bends itself to meet each road square, which put a wobble either side of every crossing. It crosses each road at whatever angle it meets it, 79 to 90 degrees nearly everywhere.
- **By Fuji, the road moved instead.** The snow road crossed the line at a sharp angle right where Fuji's two tracks join, so the track twisted between the station and the bridge. The road now bends to cross square, 4 units further from the station.
- **Gentler points.** Where a station's two tracks part and meet, they swing out over a longer stretch and share long sleepers, instead of lying across each other.
- **Concrete road bridges.** Every road bridge is now the road itself carried over the water: asphalt with its markings, a concrete wall each side with a steel rail, and round concrete piers in pairs. The red stone Akabashi Bridge and the little wooden bridges out to Kojima stay as they were. So does the old Hanare bridge, which Ren builds from a fallen cedar, and the harbour's wooden piers.
- **Fixed: crossings shut for ages by a station.** A train held at a station while it waited for the line ahead kept the crossing beside it shut the whole time. Now the barriers stay up until 3 seconds before it leaves.

## 0.219v - The loop joins up

8 November 2026. The red line is one loop round the whole map now. From Castle-kita it goes over to the White Hills, through Fuji, across the Tobishima strait to the Tea Hills, and back to Chaya. The plan is in [design/railway-network.md](design/railway-network.md), and the pictures are in [design/red-loop.jpg](design/red-loop.jpg).

- **Two viaducts.** From the city, the line crosses the arc road on the level and climbs over the channel. It then passes on a raised viaduct over the road between two junctions below Yukimura, with room for a bus underneath. A second viaduct carries it all the way across the Tobishima strait, high over the causeway road and its islets, and well clear of both torii.
- **Two new stations,** so eleven in all. Fuji sits inside Yukimura's loop of road, below the mountain, on a low bank. Tobishima sits on the Tea Hills' cliff top, at the far end of the strait.
- **Opens with the White Hills.** Castle-kita to Fuji opens with the snowplough (job y1). Fuji to Tobishima opens with the rocks off the Tobishima bridge (job y11), and that joins the loop. Until then, a red and white barrier stands across each stretch.
- **Trains both ways round.** Once the loop joins up, four trains run, two each way, and each keeps to its own track at the stations. From any platform you can ride to any of the ten others, the short way round.
- **The way down into Fuji is the steepest bit,** about 1 in 5, because the viaduct has to clear the road and the station is close by. Trains are drawn level, so they step a little on it. Only a station's platform has to be flat now, so the track can start sloping where the two tracks come back together.
- **Fixed: a step at the end of two bridges.** Where the bridges over the inlet and the sea met the land, the deck was up to 0.8 units lower than the track beside it. Each bridge now starts at the track's own height on its bank.
- **What moved:** the line's first point near Chaya moved 3 units inland, off a cliff edge. Trees and scattered fields near the new line keep off it.
- **Checked:** four trains ran round the loop for 15 game minutes and never waited more than 12 seconds at a station. Before the rocks are cleared, three trains run from Tobishima to Fuji and back. A ride from Tobishima to Fuji over the strait worked. The test robot did all 70 jobs from the start: 186 stamps in 2,043 game seconds.

## 0.218v - The red line, city

8 November 2026. The red loop line goes on from Akabashi over the sea to the city, and up through it on the ground to Castle-kita. The plan for the whole loop is in [design/railway-network.md](design/railway-network.md), and the pictures are in [design/red-line-city.jpg](design/red-line-city.jpg).

- **A long sea bridge.** From Akabashi the line crosses 150 units of sea, south of both Kojima islands, and comes ashore on the quay at Minato. It's low and concrete, like the other new bridges.
- **Three city stations:** Minato by the harbour, Old Town at the foot of the Old Town terrace, and Castle-kita, where the line stops for now. The line runs on the ground through the city, with five square crossings.
- **Opens with the paint (job s5).** Until the Akabashi Bridge is painted, the sea bridge is shut too, with a red and white barrier across the track at its farmland end. Trains turn round at Akabashi until then.
- **A third train** runs once what's open has seven stations or more, so you don't wait too long. Three trains can always pass each other at the stations.
- **Every station is level now.** Old Town stands where the terrace steps down, so its platform would have sloped. The line now stays flat through each station and climbs either side.
- **What moved:** city buildings that would have stood on the line are left out, and every other building stays exactly where it was. The terrace wall stops either side of the line, like it does at a road. A rack of fishing nets on the quay moved 9.5 units east, off the track. The ferry now sails round the outer harbour, and two sailing boats keep to one side of the bridge, because their masts wouldn't fit under it.
- **Checked:** three trains ran for 10 game minutes over the whole line and always passed at a station. A ride from Minato to Castle-kita worked: the card said about 35 seconds, and the train came at 35. The test robot did all 70 jobs from the start: 186 stamps in 2,085 game seconds.

## 0.217v - The red line, west

8 November 2026. The first part of the red loop line, from Chaya in the Tea Hills round the farmlands to Akabashi. The plan for the whole loop is in [design/railway-network.md](design/railway-network.md), and the pictures are in [design/red-line-west.jpg](design/red-line-west.jpg).

- **A new railway underneath.** The line is single track, with a passing loop at every station: the track splits in two round an island platform, so trains going opposite ways can pass. A train only sets off when the stretch ahead is clear and there's a free track at the next station, so nothing ever meets head on. Two trains run, turning round at each end of what's open. When the whole loop is built, there'll be two each way.
- **Six stations:** Chaya, Takimi, Inari-mae, Hibari, and two new ones, Akagura in the bottom-left farmlands and Akabashi on the south-east coast. Each has a shelter, a bench, a name board and a lamp. A paved way leads from the end of each platform, over one track, to the nearest road. A train stops for anyone on it.
- **The line to Chaya opens with the cedar.** The storm that brought the cedar down on the road brought one down across the track too, before its bridge. Both go with job c2.
- **Riding:** on a platform, the card asks where to. If a train going that way is in, you're on it. If not, the card says how long it'll be, and you get on when it comes.
- **Square crossings.** The line bends itself to meet every road square on. Eight crossings, all within a few degrees. The three old ones, which were 80 to 87 degrees, are square now too.
- **Modern bridges:** a concrete deck on a blue steel girder each side, a low concrete wall along each edge, and concrete piers. A new one crosses the channel to the Tea Hills, and the old one over the inlet has the same look.
- **One railcar** with a cab at each end, and the post wagon. Its windows light up after dark.
- **The maps** draw the line in red, with a white square for each station.
- **What moved:** the line keeps south of the two sheep pens and away from the junction south of the roundabout. A cottage below Takimi moved 4.5 units west, off the track. Trees keep a little further from the track, so their crowns don't hang over it. Some trees and randomly placed fields near the new line are gone.
- **Checked:** the trains ran both ways for 200 seconds and always passed at a station. A ride from Hibari to Akagura worked from start to finish. The test robot did all 70 jobs from the start: 188 stamps in 2,055 game seconds.

## 0.216v - The new start

8 November 2026. The game opens with Pip on a kick scooter, and Biscuit comes in the middle of the story. The plan is in [design/new-start.md](design/new-start.md).

- **A new opening.** It's Pip's first morning on the island. A letter brought them here for the summer, signed "a friend of your mother's". Pip rides in along the road on a kick scooter, in a straw hat, and stops at Genzo's shed to look at the vehicles lined up at its front: the red post scooter, and something under a dust sheet. "I wish I could buy one. What's under the sheet?" Genzo: "Not for sale. You. With the scooter. Come here." He offers letters to deliver so Pip can save up, hands over the old helmet (Pip puts it on) and the blue letter.
- **The kick scooter is yours,** with 3 boxes: a basket on the bars and a shoulder bag that holds two. Nothing breaks on it.
- **The first jobs stay near Hibari.** The long rides to the mill and Ren's cabin (b1, b2) now wait until you've taken Tetsu's letter to Haru (b5).
- **A fair clock on slow vehicles.** On anything slower than the pace swift times are worked out at, the swift clock gives you longer to match, so the kick scooter can earn the swift stamp too.
- **The red post scooter is the first buy,** at 80 coins: Genzo's own, from his rounds. Once you have 80 coins the trail shows the way, and the shed opens on it.
- **Biscuit is a gift, right after the handwriting twist.** You bring Genzo the blue-black ink, and once the twist is out he changes the subject as badly as he can: "You'll be wanting to get back to Old Town. Quickly. Before you think too hard about anything." He pulls the sheet off, a little tune plays, and you're on Biscuit, if what you're carrying fits. Then he hands you his reply for Kuro.
- **Auto waits for Biscuit.** The Auto button is hidden, and G does nothing, until she's yours. The first hints don't mention it.
- **Genzo's shed** shows Biscuit as "Under a sheet: Not for sale" until then, and her paint only once she's yours. Genzo's lines about Biscuit wait for her too. Whenever you're not riding her, Biscuit waits at the front of the shed, in her paint.
- **Words that changed:** Mio's two lines about Biscuit grumbling, the ice hint, the end card, Genzo's last line ("Biscuit was always going to be yours"), and Hinata's last line if you come up on something else. "Genzo has letter to go" now reads "Genzo has a letter for you", and the same for every parcel.
- **The twist still works.** The blue letter now says the summer letter that brought you here was Genzo's too: you didn't stop at his shed by chance.
- **Fixed:** a red banner that went up after job c1 stood on the Hibari level crossing. It blocked the road there, and the test robot was stuck behind it for 13 minutes. Anything a job puts up is now left out if it would stand on the railway. The cherry tree on the track between Hibari and Inari-mae is gone too, without moving any other tree.
- **Checked:** the test robot did all 70 jobs from the very start, buying the red post scooter and then riding Biscuit from the twist on: 189 stamps in 2,040 game seconds, about 3 minutes longer than the old start on Biscuit. A second run that saved up for the kei truck, the post trike and the parcel van also did all 70. A game saved before this version keeps its Biscuit.

## 0.215v - Better rounds

8 November 2026. The jobs are tuned so more of them are real rides and fewer send you back and forth, with small changes to the story. The problems came from the job check in [design/job-distances.md](design/job-distances.md).

- **Seven letters are handed over by the people who wrote them.** Before, they waited in a post box right beside the person they go to, so the ride took a second or two.
  - Hiro gives you his letter for the tea house with the hot bread for Ren (d1).
  - Kenta gives you his letter to the fox (f2).
  - Chiyo makes her shogi move in person, so it can go to Inari Hill with Aya's letter (s1).
  - His Lordship's letter comes in on the fish boat, and Madam Uo gives it to you with his fish (o1).
  - Hiro hands you both ferry letters at the bakery: his own, and the one Mio left on his counter (n1, n2).
  - Genzo gives you his reply to Kuro himself (x2).
- **The trip from Old Town to Genzo is one loop.** Kuro's ink no longer waits for the ferry letters. You take the ink to Genzo, then ride back to Old Town with his reply and both ferry letters.
- **The lighthouse is one trip.** Akari's lantern and Nagi's oil both open once Ebi has his boat back, so they can go together. Teru's words work whichever comes first, and the lamp lights once it has both.
- **Tobishima: the long way round only once.** The road crew throw Mitsu the digger keys, and the bridge opens as soon as their letter arrives. Their apology goes the short way, forty metres.
- **The blue letter no longer waits for Okami's letter to reach Genzo.** You don't have to cross the map to the post office and straight back. Okami's letter can ride home with Hinata.
- **Kept on purpose:**
  - The jokes meant to be short: "two doors along" and the potato.
  - The paper from the mill, a long trip the City Line will turn into a train ride.
  - The opening jobs, which change with the new start.
- **Checked:** the test robot on Biscuit did all 70 jobs with 195 stamps. It finished the game 42 seconds sooner than before, even though seven letters that took a second or two are now real rides of 13 to 41 seconds.
- **Plans:**
  - The railway now goes through the city on the ground, in one loop with the North Line ([design/railway-network.md](design/railway-network.md)).
  - What Japanese developers would do for the new start is in [design/new-start.md](design/new-start.md).

## 0.214v - The post box

8 November 2026. Packing happens at the post box, and the crop fields are back.

- **The post box opens the cargo card.** The letters in the box are along the top, and your vehicle and its boxes are underneath. Tap a letter to take it, and it goes in the first free box and stays in your hand. Tap another box to move it there, or tap the letter again to put it back in the post box. Take what fits and go works as before, and so do the number keys and Enter.
- **C only takes pictures.** It used to open the cargo card as well, so at a camera it did both. The cargo card is still in the bag, under Cargo.
- **Every crop field is back,** rice, greens, soil and tea. A check added for the railway in 0.212v ran after a field had marked its own ground as used, so it found the field in its own way, and no field was drawn. That's why the scarecrow stood in an empty patch instead of the rice. Tea hedges are solid again too.
- **The train no longer gets stuck on a level crossing.** If you were on a crossing when the train had already started across it, it stopped and waited for you. If the train was in your way, you could never get off, so you both waited for ever. The test robot found this at the crossing on the road to Inari Hill, where it waited ten minutes. Now, once the train's nose is on the crossing, it only stops for something right in front of it.
- **Two checking agents** now live in `.claude/agents` (in AI builds). One looks over the whole map for visual bugs and writes `design/visual-bugs.md`. The other maps every job and writes `design/job-distances.md` and `design/job-map.png`.
- **Proposals,** not built yet: a railway over the whole map ([design/railway-network.md](design/railway-network.md)) and a new start on the kick scooter ([design/new-start.md](design/new-start.md)).
- **CONTEXT.md** is the file to give a new chat. It has the rules, where the game stands, and a log of every prompt and decision.

## 0.213v - Tidy cards

8 November 2026. The cards are laid out properly, and trying the ending plays the real one.

- **Play again** has a strip for each choice: Camera and Free ride, with the buttons on the right and a line about each underneath. A choice counts as soon as you tap it, so the new Keep riding button keeps it too. Start again is the big button, and Forget the ending sits apart under "For testing".
- **The end card** shows how it went as four tiles, for stamps, torii, lost pages and stickers. A tile turns gold when you found them all.
- **The bag** has a strip each for lost pages, cargo and stickers, with the button on the right. The test buttons and the version are kept apart at the bottom.
- **Genzo's shed** fits on the screen with every vehicle, so Back on the road always shows. The paint swatches sit beside their name instead of on top of it.
- **The cargo card** shows the vehicle and its boxes side by side again on a wide screen.
- **Trying the ending** (in the bag, for testing) has a new first button that plays the real ending: every job done but the last, every torii, page and sticker found, and the game loads beside Genzo with the sack in your bag.
- **Free ride** switches on by itself the first time you finish with everything. On a touch screen a Fly button appears beside Auto, as there's no F key.
- **On a phone,** the cards use the whole width, and the paint swatches and cargo boxes are bigger.

## 0.212v - The railway

8 November 2026. A railway up the middle of the farmlands. The plan is in [design/railway.md](design/railway.md).

- **The Hibari Line.** 174 units of track from beside the post office, past the bridge to Inari Hill, over the inlet and up to the foot of the falls. Three stations: Hibari, Inari-mae and Takimi.
- **A bridge just for trains,** 30 units long, vermilion girders on concrete piers, over the inlet.
- **Three level crossings,** each square on to its road, with striped barriers, two red lamps that flash in turn, and the bell. They come down a few seconds before the train and go up once it's gone. Cars wait behind them, Auto waits, and the barriers stop you. If anyone is on a crossing, the train stops short of the road and toots until it's clear. The train is solid, so nothing ends up inside it.
- **The train:** two little railcars, cream with a red band, with a post wagon between them. It runs up and down all day, stopping 7 seconds at each station and 12 at the ends. Its windows light up after dark. Hibari to Takimi takes about 26 seconds, stop included.
- **Riding it.** Ride onto a platform while the train's in, choose where to, and your vehicle rides on the post wagon. When it isn't in, you're told how long it'll be. Your deliveries' clocks keep running, nothing gets handed over from a moving train, and Mochi gets off with you.
- **It's a shortcut.** Hibari to Takimi is 288 units by road and 155 by rail. Inari-mae to Takimi is 246 by road and 93 by rail.
- **A fence along the track,** a paved way from each platform to the nearest road, and the line on the small map and the paper map.

## 0.211v - The garage

8 November 2026. Seventeen vehicles from the vehicle lab, cargo in boxes, and riders who lean. The plan is in [design/vehicles.md](design/vehicles.md). The other 42 vehicles wait in `games/vehicle-lab`.

- **Seventeen vehicles at Genzo's shed,** from the kick scooter to the walk-through parcel van. Each has its own speed, grip, turning circle and room, and something it's good and bad at: the jeep is quick off the road, the post trike keeps hot and cold things longer, the unicycle earns tips, the hatchback is gentle on fragile things. New ones turn up at the shed as the story goes on, each from someone you've met.
- **Cargo in boxes.** Biscuit has a basket with 1 box and a rack with 2. A letter takes 1 box, and bulky things take 2 side by side. You can see what you carry on the vehicle, unless it's in a closed box or a boot.
- **The cargo card,** like the helmet card. Your vehicle turns on one side, with each place laid out flat on the other. When someone hands you a parcel it opens with the parcel in your hand, and one tap puts it where you want it. Open it any time with C, or from the bag.
- **Riders lean.** On anything with two wheels, the rider's body tips into the turn as well as the bike.
- **Every torii shows the whole map.** Ride through all 14 and the paper map fills in.
- **Coins.** A delivery pays 15 instead of 10, and the bag upgrades are gone, because vehicles do that job now.
- **Auto is Biscuit's.** Only Biscuit knows the way, so on anything else the Auto button says so.
- **Hinata needs a seat** for the ride home. On anything without one, she says so and waits for you to come back.

## 0.210v - The music

7 November 2026. An orchestra, with Japanese instruments sprinkled over it. All of it is original and made in code, with no recordings. It's written up in [design/music.md](design/music.md).

- **Nineteen pieces.** Three for each of the five regions, each with its own key, speed and lead instrument, and four for the big moments: the blue letter, the ride home, the sack and the festival.
- **Twenty-one instruments,** from strings, horns, harp and piano to shakuhachi, shinobue, koto, shamisen and taiko.
- **A theme for the blue letter.** Six notes that don't quite finish. It's hidden in the region music, it plays in full when Hinata reads the letter, it carries the ride home, and it finally lands at the end of the festival.
- **The music follows the game.** A sleeping region sounds small, and fills out as your deliveries wake it up. Night and rain are softer, with no drums or horns. Going somewhere new fades one tune into the next.
- **The island's own sounds.** Rain, the sea, wind in the snow and water at the falls, as loud as they ought to be where you are. And now and then a small bird, crickets, gulls, a wind chime, and a temple bell at dusk.
- **A button to try it all.** The bag's test row goes through every piece at full strength.

## 0.209v - Smooth on phones

7 November 2026. The game was far too heavy for a phone, so this is all about speed. What you see hasn't changed. How it was checked is in [design/testing.md](design/testing.md).

- **Far fewer drawings each frame.** Everything that stands on the map used to be drawn as a pile of up to a hundred thin slices, every frame. Now most of it is one ready-made picture for each angle. That's about a sixth as many drawings.
- **No more stops when you ride somewhere new.** A building used to be worked out all in one go the moment it came near, which could stop the picture for a fifth of a second on a fast computer and much longer on a phone. It's now about twice as fast, and it's done a little at a time between frames, nearest and most needed first.
- **Memory stays under control.** Nothing used to be thrown away, so a phone could run out as you rode round the island. Far-off buildings are now dropped and made again when you come back.
- **A phone adjusts itself.** It draws a little fewer pixels, leaves out the reflections on wet roads, and settles at a steady 60 or 30 frames a second. If it still can't keep up, it draws fewer pixels again.
- **The speed in the bag.** The bag's test row shows how many frames a second you're getting.

## 0.208v - Helmet stickers

7 November 2026. The cameras, and the helmet you can turn. It's written up in [design/helmet-stickers.md](design/helmet-stickers.md).

- **Twelve cameras on tripods,** at good views round the island. Stop by one and press C, or tap on a phone, and the game takes a real little picture of the place as it is just then: the time of day, the weather, whoever's about, and you, if you're in the way.
- **Each picture goes on your helmet as a sticker,** in a set place. Open the helmet from the bag, or press H, and turn it round with the mouse or a finger. It's the same helmet you paint at the shed, so the stickers sit on your own colour.
- **The old sticker.** The helmet comes with one on the back, too faded to make out, until you've been to the shrine under Fuji.
- **Finishing with every collectible** now includes the stickers.

## 0.207v - Real road blocks

6 November 2026. Every blocked road is now something that could really happen. The list is in [design/road-blocks.md](design/road-blocks.md).

- **No more three-year picnic.** Sakura Isle has a locked garden gate, and Mr Sato has the key.
- **No more snowman.** The bridge to the White Hills has a plain snowdrift, with a buried barrier.
- **The cats don't block anything now.** The Tobishima bridge has a rockfall from the typhoon. The digger is on one side and the keys are on the other, so you take them the long way round. That's two more deliveries. The cats still get their fish.
- **The Kojima bridge** has the fishermen's nets and crates stacked on it, because nobody comes over any more.
- **The times are real too.** Tetsu's tractor broke down at harvest, the road crew ran out of red in the spring, Ebi's boat came with the typhoon, and the Hanare Bridge takes a week to rebuild.
- **Traffic turns round at a closed road.** It used to queue behind it for ever, and the queue at the snowdrift backed up round the roundabout and stopped Biscuit for good.
- **Biscuit waits during a big moment,** even while the camera's away looking at something. You could ride off without seeing where you were going.

## 0.206v - The way home

6 November 2026. The finale, so the story now runs from start to finish. It's written up in [design/the-finale.md](design/the-finale.md).

- **Hinata gets on the back of Biscuit.** The sun goes down and waits, lanterns come on along the road just ahead of you, and everyone's out shouting as you go by.
- **The post office.** Forty years, and they talk about a moped.
- **The sack.** Every post box on the island is full, and every letter is for Genzo, in people's own terrible handwriting. They all knew. Each of them thinks they're the only one who does.
- **The Lantern Festival,** by order of a Committee that nobody can find.
- **A real ending,** with your score, and you can carry on riding afterwards. There's a good blue under Biscuit's red, at the shed.
- **Fixed:** something opened up by a delivery could start in the same moment, before its big scene.

## 0.205v - The White Hills

6 November 2026. The fifth region, and the second twist. It's written up in [design/the-white-hills.md](design/the-white-hills.md).

- **Two more blocked bridges:** a snowdrift with a snowman on top, cleared by Yuki and her plough, and a great many cats at Tobishima, cleared with fish. Every blocked bridge now has its own story. The list is in [design/road-blocks.md](design/road-blocks.md).
- **Ten new deliveries,** with a hot-spring inn, a man who's been fishing on a frozen lake for three years, a sweet potato that has to get to him hot, and a watchtower that's been sending reports nobody asked for.
- **A letter from His Lordship.** You know who wrote it by now. You deliver it anyway.
- **The blue letter is delivered at last.** You were the delivery.
- **Fixed:** the card that follows a big moment measured its wait in real time, which only showed when a robot was playing fast.

## 0.204v - The isles

6 November 2026. The fourth region. It's written up in [design/the-isles.md](design/the-isles.md).

- **Three more bridges, three more stories:** a picnic that's been on the Sakura Isle bridge for three years, nets drying on the Kojima bridge, and a boat washed up on the Lighthouse bridge.
- **Letters that are really theirs:** after the twist, you can tell. Kenta writes to Nami, and nobody helps.
- **The lighthouse** gets oil and lantern five hundred, and after dark its beam turns right across the water.
- **Fixed:** the way-finder could pick a pier that doesn't join the roads, and send you straight across the sea.

## 0.203v - Old Town and the harbour

6 November 2026. The third region, and the first twist. It's written up in [design/old-town.md](design/old-town.md), and the plan for the rest of the map is in [design/whole-island.md](design/whole-island.md).

- **Every blocked bridge now has its own story.** The Tea Hills road has the fallen cedar, the Inari bridge has Old Tetsu's tractor, and the Akabashi Bridge is closed for painting. The bridges still to come each have their own too.
- **The city comes alive:** Akari's lanterns and Kuro's ink on Lantern Row, Goro's noodles, Madam Uo at the fish market, Old Tono at the castle gate, and Captain Nagi's ferry, which sails round the bay once it has passengers.
- **A festival tower** goes up in Minato Square, a bit at a time, as the deliveries go in.
- **The first twist.** A Festival Committee that doesn't exist, a Lord who's been away for some time, and a bottle of blue-black ink.
- **Lost pages:** eight of Genzo's practice sheets, hidden round the island. You can read them again in the bag.

## 0.202v - The garage

6 November 2026. Coins finally buy something, at Genzo's shed beside the post office.

- **You start with room for one parcel.** Bigger bags are for sale up to five, and the first costs about two deliveries. A trail shows you the way to it when you can pay.
- **Extra coins for two or more on one trip,** so that a bigger bag pays for itself.
- **Nobody gets stuck:** an empty bag takes anything, with what's too big strapped on the rack.
- **The engine:** three levels, each quicker to pick up, and a quarter faster at the top. Biscuit's own easy pace stays the same.
- **Paint:** six moped colours and six helmet colours. The shed's card sits to one side, so you can see them on Biscuit as you choose. The small map shows them too.
- **To do:** each blocked bridge should have its own story. See [design/roadmap.md](design/roadmap.md).

## 0.201v - The hills

6 November 2026. The first new part of the map: the Tea Hills and Inari Hill, with fourteen new deliveries. The whole thing is written up in [design/the-hills.md](design/the-hills.md).

- **The Tea Hills:** real hills now, with long rows of tea following them round. Chiyo's tea house at Chaya, Fumi and her sisters picking, and Nao's ice stall at a bigger Shimizu Spring, with a bridge across it that you can ride.
- **Inari Hill:** a shrine on a stone terrace, with steps you can ride up, stone foxes, lanterns, a sacred cedar, Priest Kichi and Sana.
- **The Hanare Bridge:** it fell thirty-one years ago. Ren mends it with the three cedars he cut down, and Aya counts the planks. It's a big shortcut between the hills.
- **A new parcel:** shaved ice melts quickest in the sun. There's also tea powder, a tea chest that rides on the rack, and a shogi board.
- **The story moves on:** Chiyo and Kichi have played shogi by post for thirty-one years, and when they finally sit down their boards don't match. It's the first real clue to the twist. The blue letter's address gets clearer too.
- **Trails are smarter:** they no longer aim at the back of a building, or through a wall.
- **Not yet:** the garage and the one-parcel start, stickers, the other regions, and the finale.

## 0.2v - Let Biscuit drive

6 November 2026. Biscuit can now drive itself, and the story is agreed.

- **The Auto button, or G:** Biscuit follows the nearest trail at an easy pace, keeping left, slowing for bends and traffic, and beeping at anything slow. Any steering takes straight back over.
- **Choosing where:** click an address or press its number to go there first, or press Go in the bag.
- **It can't cost you anything:** nothing fragile breaks while it's driving, though it misses a few more swift stamps. On its own it rides the first region in about 7 minutes and earns 31 stamps of 36.
- **Cars see you now:** a bug meant cars on the wider roads could run into Biscuit from behind without slowing down. That's fixed for riding by hand too.
- **The story:** [the whole thing](design/story.md) is agreed, with its three twists. It isn't in the game yet.

## 0.1v - First region

6 November 2026. The game so far, on our own sprite stack engine, in a Japan with a season for each part of the island.

- **The first region:** twelve deliveries on the farmlands, from post boxes and people, handed over without stopping. Letters you can read, and places that change as jobs finish, up to the fallen cedars coming off the three bridges.
- **Finding the way:** a coloured trail on the road for each parcel with its distance, a round minimap, the big paper map that draws itself, and signposts.
- **Time and weather:** five minutes of daylight and two of night, with a clock round the minimap, and rain all over the island every seventh day. The White Hills always snow.
- **The island:** wide roads with traffic on the left, Mount Fuji far too big to see all at once, a small frozen lake to slide on, and fourteen torii to collect, one on each island.
- **Not yet:** a story beyond the first region, the shop, stickers, music with a Japanese colour, and the finale.
