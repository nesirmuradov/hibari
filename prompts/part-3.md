# Letters from Hibari: the building prompts, part 3 of 3

Carry on from part 2. Paste the steps into the chat one at a time, in order, and let each one finish before the next.

---

## Step 43: The cliff rocks

> The grey rocks along the sea cliffs are buggy when the camera turns: they hang over the water or poke into the grass and trees. Remove every cliff boulder. Keep the small stones on the grass and the waterfall's rocks. Check nothing else moves, prove it with pictures from several sides, and save a version.

## Step 44: An arcade feel, and fair speeds

> 1. I want to test whether the vehicles can move in a more arcade-like way, like a Nintendo game. Build a snappier, more playful riding feel (quicker starts and stops, tighter turns, lean and squash, a hop over bumps, drift-like cornering) that can be switched on and off to compare with the current one. Only make it the normal feel once I say yes.
> 2. The first moped you get after delivering on the scooter is far too fast. The player should feel each step up, because they'll need to upgrade. Set every vehicle's top speed on a gentle climb, in the order they open and are bought, with the first moped only a modest step up from the kick scooter.
>
> Show me the numbers before and after, check the robots still finish every job, and check the swift stamp is still fair.

## Step 45: Better sounds and music

> I need better sounds and music. I'm not a fan of polyphonic tones: the music and the sound effects sound like a phone's ringtones. Rebuild them so they sound like real, warm instruments, still made in code with no audio files, and let me hear the result.

## Step 46: A horn for each vehicle

> The kick scooter, the mopeds and the cars should each have their own horn. The new moped sound is good, but cars should sound like cars. The new music sounds better, but it's still not what I had in mind: suggest good open-source AI music makers.

## Step 47: More wind-up, and a rider who looks into the turn

> In the arcade feel, the rock when you go or brake feels sudden. It needs more exaggeration and anticipation, like Mario Kart: a crouch first, then a lurch, then a wobble that settles. On two-wheelers, the rider should turn their head and shoulders into the turn while the bike leans. Keep the usual feel as it is, check it with pictures, and save a version.

## Step 48: Prompts for the music

> Give me prompts for all the music in the game, so I can make it with an AI music maker instead of code: one ready-to-paste prompt for each of the 19 pieces, keeping each one's mood, speed, key, length and instruments.

## Step 49: Notes from inside the game

> Add an in-game feedback system, in the game's own style:
> - N pauses the game and opens a feedback window. Closing it gives the game back as it was.
> - Quick to send, with an optional note and choices that fit the game.
> - It attaches by itself a screenshot from just before the window opened, the real and game times, and the game's state.
> - Notes are stored where you can read them, each with an ID, a status and a summary.
> - When I say "do the notes", work through every unresolved note, with subagents for independent tasks, no duplicated or conflicting work, and a note marked resolved only after it's checked.

## Step 50: Every place that needs music

> The music should fit the game perfectly. It's a cozy delivery game, with different regions, day and night and rain, jobs, an ending, and a main menu and pause menu that need their own music. List every place the game needs music (the regions by day, night and rain, and by how far along you are, the main menu, the pause, the jobs, the story and the ending), and what each one should sound like.

## Step 51: Is this the best way to draw it?

> There are still some performance problems. Are we using the best stack available for this game? Find what makes it slow, and check whether drawing with the 2D canvas is the limit. Test WebGL behind a switch, without changing the game: time both in the city at night and compare the pictures. Drop it if it isn't clearly faster.

## Step 52: A frame meter

> Add a small frame meter that shows only in test mode (`?test`): the frame rate, the slowest recent frames, and how each frame's time splits between the game's thinking, drawing, building new places and the browser's own work. Say when the game has dropped to half speed. Add a Copy report button with a short summary to paste into the chat, with the worst moments and where they happened. It must cost almost nothing when it's off, and the game must look and play the same.

## Step 53: Go to WebGL

> What's next for speed, WebGL or something else? Then go straight to WebGL: move the game's drawing to WebGL2 (built into browsers, no library) with the look the same. Draw every model slice by slice on the graphics card, so the ready-made pictures and the cost of turning the camera go away. Keep the 2D drawing as an automatic fallback, with `?gl=0` to force it. Compare pictures with the 2D drawing across the map by day, night and rain, time it, and save it as a version.

## Step 54: Smooth arrivals

> Make arriving somewhere new smooth. The drop to 30 frames a second becomes temporary, with slow frames while a place is built left out, and full speed back once the work fits. Building gets a smaller share of each frame, so arrival frames stay under 16.7 ms. While you ride a train or the ferry, the place you're going is built in spare time. Measure before and after, check nothing looks different, and save a version.

## Step 55: The menus as SVG

> Give me all the menu screens' UI as SVG files, so I can redesign everything from scratch and give it back to you. Export every menu card as an editable SVG that matches what the game shows: boxes as rectangles, writing as real text, small pixel pictures as pixel squares, and named layers. Also export the parts on their own (each button state, the card, strips, rows, paper) and every pixel icon.

## Step 56: More things to find and do

> What other collectibles and fun activities could we add? And what could we add to the map to make it feel well thought out? For example, the frozen lake in the snowy region makes you slide when you ride on it. Suggest new collectibles, side activities and small places on the map that react when you ride through them, chosen to fit the post and seasons theme, and give me your honest top pick.

## Step 57: Prompts for ElevenLabs

> Write prompts to paste into ElevenLabs (Eleven Music for the music, and Sound Effects for the vehicles), with the same keys, speeds and instruments, so it all sounds like one game:
> - a daytime piece for each region, 2 minutes each: the farmlands (Hibari, with Inari Hill and the Tea Hills), the isles, the city (Old Town, Minato harbour and the modern streets), and the White Hills;
> - a night version of each, 1 minute each;
> - one piece for rain anywhere on the island;
> - the main menu, the pause menu, Pip's arrival, and the ending;
> - drive, brake and horn sounds for every vehicle.
>
> No vocals and no sounds of nature in the music, since the game plays its own rain, sea, wind and birds. Explain how to keep it all sounding like one game, using Audio Reference.

## Step 58: Bikes that tilt

> The bike still doesn't look angled when it turns. Show me pictures of it leaning more: make picture sheets of the bike and rider leaning at a few strengths, from behind, as the follow camera sees them, so I can pick before anything in the game changes.

## Step 59: Lean 25 degrees

> Let's use 25°. Every two-wheeler tilts into a turn up to 25°, eased in and out with the steering, and Pip leans a little more from the hip, as in the 25° picture. Do it for both the usual ride and the arcade feel. Check it in the game, and save a version.

## Step 60: Postmarks, vending machines, a tower and more

> 1. **Postmarks instead of lost pages.** A stamp for each post box, each with its own picture: the Fuji post box has a Fuji stamp, the city has a tower, and so on. A tab in the post box card opens a postmark book, and the player presses the stamp by hand anywhere they like on the paper, so the book is personal.
> 2. **Vending machines.** The map needs more, I feel. Show me where they are and how many there are, then add more.
> 3. **A tower in Lantern Square,** like Tokyo Tower: a red and white lattice tower.
> 4. **The title card:** the first time, the camera moves over the island in a tour; with a game going, it turns slowly round you.
> 5. **Separate Sound and Music volumes.**
> 6. **Honked cars** shouldn't stop. They move to the side and carry on.

## Step 61: Prompts for the postmark book

> Give me prompts for generating the stamp book and every stamp, so I can make them as PNG pictures in ChatGPT. I'm not happy with pixel ones. Write one shared style, then one prompt per stamp (21, one per post box: its name, its ink colour and its picture), the open book, and how to keep them all alike and where to put the files.

## Step 62: Prompts for Pip's backpack

> I also want to make the backpack Pip wears. When the player presses the bag button, the game darkens and the open backpack appears, with the stamp book inside, and empty equal spaces, in the same style as the stamp book, for the boxes of whatever vehicle they're riding. Write ChatGPT prompts that match the book: the open backpack (an empty lining for the game to fill), one empty space to repeat for each box the vehicle carries (1 to 12), and a closed one for the Bag button. Then plan the new bag screen.

## Step 63: Build the postmark book and the backpack

> I've put all the pictures here: `~/AI builds/games/delivery artist stamps`. Build the postmark book and the backpack bag screen with them, working in the game: inking at a post box, pressing by hand anywhere in the book, the book from the bag, the vehicle's spaces with the parcels in them, and Pip wearing the backpack, so I can try how it looks with the mechanics working.

## Step 64: A waypoint, and a rule

> 1. A custom waypoint on the map: click on the map and a pin goes there. A second click on it takes it away; a click elsewhere moves it. It gets its own trail, and Auto can drive there.
> 2. Add this as a rule: always make surgical code changes, so nothing breaks in any part of the game, or in any app we make.

## Step 65: My own music, and the new book

> 1. Replace the music with the tracks here, in the places and at the times they fit: `~/AI builds/games/Musics for the delivery game`. Each region plays its day track by day and its night track at night, "main menu" plays on the title card, and "ending" at the end. Make each as loud as the music it replaces, and keep the rest.
> 2. Update the stamp book and the stamp from here: `~/AI builds/games/delivery artist stamps/v2`. Make the wooden stamp as big as the stamp designs.

## Step 66: Prompts for the rest of the UI

> Give me a ChatGPT prompt for every UI in this game that doesn't have a ChatGPT picture yet, from the main menu to the pause menu and the post box. Match the style of the backpack and the book, with no words in the pictures (the game writes them), and frames that can stretch.

## Step 67: The name and a subtitle

> The game is called Letters from Hibari. Make sure the name shows everywhere the game names itself. To help with search and AI answers, suggest a short subtitle that carries the words people search for (cozy, delivery, Japan), and check the name against existing games.

## Step 68: Faster

> Think of ways to improve the performance. For example, the game draws everything as we go: could we load the whole map when someone opens the link? And show a loading animation in the game's style, so it's on brand. Measure where the time goes (the download, building at the start, riding, jumps), test whether building the whole island at the start could work, and give me ranked ways to make it faster, with your pick.
