# ElevenLabs prompts: region music and vehicle sounds

Prompts 73 and 74 (12 November 2026). Prompts to paste into ElevenLabs: Eleven Music for the music, and Sound Effects for the vehicles. They follow `design/audio-prompts.md` (prompt 72), with the same keys, speeds and instruments, so all of it sounds like one soundtrack. What changed for ElevenLabs: 2-minute region pieces, the sections and their times written into each prompt, ElevenLabs' settings, and file names. Nothing here is in the game yet.

What to make:

- **Daytime, 2 minutes each:**
  - The farmlands: the first region, Hibari, with Inari Hill and the Tea Hills.
  - The isles.
  - The city: Old Town, Minato harbour and the modern streets.
  - The snowy region, the White Hills.
- **Night:** a night version of each, 1 minute each.
- **Rain:** one piece, used anywhere when it rains.
- **Menus and the opening:** the main menu, the pause, and Pip arriving on the first train.
- **The ending:** the blue letter, the ride home, the thanks for Genzo, the lantern festival, and the music for riding on afterwards.
- **Vehicles:** drive, brake and horn for all 17.

That's 17 pieces of music (about 32 minutes) and 51 sound effects. Music uses a lot of credits, and extra takes double it, so check your plan's credits first.

## Settings

**Music (Eleven Music):**

- Turn on **Instrumental** if it's offered. The prompts say "instrumental only" too.
- Set the length to **2:00** for the regions by day, **1:00** by night, and **3:00** for the rain. The other pieces have their length above the prompt.
- Make **two or three takes** of each, and keep the best one.
- Don't add names of composers, films, shows or games. ElevenLabs turns those prompts down, and the music has to be our own.
- If a take ends with a fade-out or a big final chord, try again. The game loops each piece, so the last bars must lead back into the start.
- Make each night piece straight after its day piece, and listen to them one after the other. Keep the pair that sounds most like the same tune.

**Sound effects (Sound Effects, the newest model):**

- **Drive:** switch **Loop** on, length **6 seconds**.
- **Brake:** Loop off, **1.5 seconds**.
- **Horn:** Loop off, **1 second**, or 1.5 if it has two toots.
- **Prompt influence:** about **60%**, so it sticks close to the words.
- Make **three takes** of each, and keep the one that sounds most like that vehicle.

**The drive sound must stay even.** The game raises and lowers its pitch with speed, so the recording itself must not speed up, rev or change gear.

## File names

Put the downloads in a folder called `audio-inbox` inside `delivery-artist`, with these names. Claude can then measure them (loudness, clicks, whether a loop joins cleanly), trim them and wire them in. The listening is yours.

- **Music:** `farm-day`, `farm-night`, `isles-day`, `isles-night`, `city-day`, `city-night`, `snow-day`, `snow-night`, `rain`, `title`, `pause`, `arrival`, `letter`, `home`, `genzo`, `festival` and `afterwards`, each `.mp3`. The last five are the names the game already uses for those moments.
- **Vehicles:** the vehicle's id, then `drive`, `brake` or `horn`, like `postscoot-drive.mp3`. The ids are next to each vehicle's name below.

---

## Made so far (0.274v)

In the game now, made by you: the farmlands, the city and the isles by day and by night; the White Hills by day; the main menu; the ending.

Still to make:

- **The White Hills by night** (piece 8). The game plays its day piece at night for now. Use `audio-inbox/reference-snow-day.mp3`, 30 seconds of your White Hills day piece, as its Audio Reference.
- **The Tea Hills and Inari Hill** (pieces 18 and 19), new. They borrow the farmland music for now. Use `audio-inbox/reference-farm-day.mp3`, from your farmland day piece, as the reference for both, so they sound like neighbours.
- **The rain** (piece 9), **the pause** (11), **Pip's arrival** (12), **the blue letter** (13), **the way home** (14), **For Genzo** (15) and **afterwards** (17). The game still plays the older music for these, or none.

That's every place on the map: Old Town and Minato harbour are part of the city, and Sakura and the lighthouse isle are part of the isles.

---

## Make it all sound like one game

ElevenLabs can do this with **Audio Reference**, on its newer music model. You upload a clip of up to about 30 seconds, and the new piece follows its sound, instruments, speed and mood. It writes a new tune rather than copying the clip's.

1. **Make the main menu theme first** (piece 10), from the words alone. Make several takes, and keep the one that sounds most like the game. It becomes the game's sound.
2. **Cut a 30-second clip** of its fullest part. Put the file in `audio-inbox` as `title.mp3`, and Claude will cut `reference.mp3` from it. Any audio app can do it too.
3. **Make every other piece with that clip as its Audio Reference,** with its prompt as usual.
4. **For a night piece,** use a 30-second clip of that region's day piece as the reference instead, so the two sound alike.
5. **Listen to each new take next to the menu theme,** and throw out any that don't fit, however good they are on their own.

The prompts help too. They all start with the same words and use the same small orchestra and Japanese instruments, in keys close to each other. The story pieces name the game's own six-note theme, the blue letter's notes (E, D, G, then A, C, D). ElevenLabs may not follow the notes exactly, so the reference clip does most of the work.

**To match the music already in the game** instead (round one's picks), use `audio-inbox/reference-current-title.mp3` as the reference. It's 30 seconds of today's main menu music.

Once the files are in the game, Claude evens out their loudness, so no piece jumps out.

---

## Daytime music

### 1. The farmlands, by day: `farm-day.mp3`

```
Instrumental only. Background music for a cozy Japanese adventure game about delivering letters on a little scooter, scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. One clear, gentle melody you can hum. Calm and even all the way, no big climax, no sudden stops. Sunny summer farmland: rice fields, tea rows on the hills, a small shrine, a village post office. Lead: bright bamboo flute (shinobue) and koto. Behind them: plucked koto patterns, pizzicato strings, a soft string section, light woodblock and shaker, a touch of glockenspiel. Carefree and bright, an easy pace, like riding down a country lane. 96 BPM, 4/4, G major. 0:00 intro, koto and flute. 0:10 main theme on flute. 0:35 main theme again, strings join. 0:55 second tune on violins. 1:15 quiet koto solo. 1:30 main theme, full ensemble. 1:50 back to the intro. No vocals, no synthesizers, no electronic beats, no drum kit, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

### 2. The isles, by day: `isles-day.mp3`

```
Instrumental only. Background music for a cozy Japanese adventure game about delivering letters on a little scooter, scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. One clear, gentle melody you can hum. Calm and even all the way, no big climax, no sudden stops. Small green islands in a calm sea: cherry blossoms, a lighthouse, a little ferry between piers. Lead: flute and harp, with a soft piano. Behind them: warm strings, a light marimba, a gentle plucked sanshin. A swaying waltz, breezy, open and sunny, like a boat ride on a fine day. 104 BPM, 3/4, F major. 0:00 intro, harp. 0:10 main theme on flute. 0:35 main theme again, piano and strings. 0:55 second tune, sanshin and marimba. 1:15 quiet harp and piano. 1:30 main theme, full ensemble. 1:50 back to the intro. No vocals, no synthesizers, no electronic beats, no drum kit, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

### 3. The city, by day: `city-day.mp3`

```
Instrumental only. Background music for a cozy Japanese adventure game about delivering letters on a little scooter, scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. One clear, gentle melody you can hum. Calm and even all the way, no big climax, no sudden stops. A lively harbour city: an old quarter with lanterns and wooden shops, a busy harbour, modern streets with convenience stores. Lead: shamisen, answered by a small brass section (French horn, muted trumpet). Behind them: walking upright bass, pizzicato strings, a little upright piano, light taiko and shime-daiko hand drums. Busy but friendly and a bit playful, a good day in town. 112 BPM, 4/4, D major. 0:00 intro, shamisen and bass. 0:10 main theme on shamisen. 0:35 main theme again, the horns answer. 0:55 second tune, piano and strings. 1:15 quiet shamisen and bass. 1:30 main theme, full ensemble. 1:50 back to the intro. No vocals, no synthesizers, no electronic beats, no drum kit, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

### 4. The snowy region, by day: `snow-day.mp3`

```
Instrumental only. Background music for a cozy Japanese adventure game about delivering letters on a little scooter, scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. One clear, gentle melody you can hum. Calm and even all the way, no big climax, no sudden stops. Snowy hills under a great mountain: quiet villages, a frozen lake, a hot spring inn, snow falling. Lead: shakuhachi and celesta, with harp. Behind them: soft strings, a warm low French horn, a soft wordless choir humming far back. Full of wonder and calm, a little bittersweet, crisp and bright like sunlight on snow, not Christmas music. 76 BPM, 4/4, E-flat major. 0:00 intro, celesta and harp. 0:10 main theme on shakuhachi. 0:35 main theme again, strings join. 0:55 second tune, celesta and horn. 1:15 quiet harp alone. 1:30 main theme, full ensemble with the soft choir. 1:50 back to the intro. No vocals with words, no synthesizers, no electronic beats, no drum kit, no sleigh bells, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

---

## Night music

Same key as the day piece, a little slower, and fewer instruments, so the game can blend from one to the other as night falls. Each is 1 minute, so it repeats often: keep the take whose end joins its start most smoothly.

### 5. The farmlands, by night: `farm-night.mp3`

```
Instrumental only. Night version of a cozy Japanese adventure game's farmland theme, scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. The same kind of gentle, hummable melody as by day, played softly. A summer night on the farms: paper lanterns, fireflies over the rice, riding home. Lead: a low wooden flute and soft felt piano. Behind them: a gentle koto, muted strings, a soft upright bass. Warm, sleepy and safe. 80 BPM, 4/4, G major. 0:00 intro, felt piano. 0:06 main theme on wooden flute. 0:22 main theme again, koto joins. 0:36 second tune, muted strings. 0:48 main theme, flute and strings. 0:56 back to the intro. No percussion, no bells, no vocals, no synthesizers, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

### 6. The isles, by night: `isles-night.mp3`

```
Instrumental only. Night version of a cozy Japanese adventure game's island theme, scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. The same kind of gentle, hummable melody as by day, played softly. Moonlight on a calm sea between small islands, the slow sweep of a lighthouse. Lead: harp and a soft flute. Behind them: felt piano, slow warm strings, a quiet plucked sanshin. A slow, gentle waltz, dreamy and floating. 88 BPM, 3/4, F major. 0:00 intro, harp. 0:06 main theme on soft flute. 0:22 main theme again, piano joins. 0:36 second tune, sanshin and strings. 0:48 main theme, flute and strings. 0:56 back to the intro. No percussion, no vocals, no synthesizers, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

### 7. The city, by night: `city-night.mp3`

```
Instrumental only. Night version of a cozy Japanese adventure game's city theme, scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. The same kind of gentle, hummable melody as by day, played softly. A city after dark: lanterns and shop signs glowing, quiet streets, harbour lights on the water, the last deliveries of the day. Lead: soft upright piano and a muted trumpet. Behind them: walking upright bass, a gentle shamisen, quiet strings. A calm city night, a little jazzy, cosy. 92 BPM, 4/4, D major. 0:00 intro, piano and bass. 0:06 main theme on muted trumpet. 0:22 main theme again, shamisen answers. 0:36 second tune on piano. 0:48 main theme, trumpet and strings. 0:56 back to the intro. No drums, no vocals, no synthesizers, no electronic beats, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

### 8. The snowy region, by night: `snow-night.mp3`

1:00 · loops. Reference: `reference-snow-day.mp3`, 30 seconds of your White Hills day piece.

```
Instrumental only. Night version of a cozy Japanese adventure game's snowy mountain theme, scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. The same kind of gentle, hummable melody as by day, played softly. Stars over deep snow, a silent mountain, warm windows in a small village, steam from a hot spring. Lead: celesta like a music box, and a soft shakuhachi. Behind them: slow strings, harp, a wordless choir humming far away. Still and tender, a little lonely but warm. 66 BPM, 4/4, E-flat major. 0:00 intro, celesta. 0:06 main theme on shakuhachi. 0:22 main theme again, strings join. 0:36 second tune, celesta and harp. 0:48 main theme, shakuhachi, strings and soft choir. 0:56 back to the intro. No percussion, no vocals with words, no synthesizers, no bells, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

---

## The Tea Hills and Inari Hill

New in prompt 77. The game already treats these hills as a region of their own, so their pieces can go straight in. Their files: `hills-day.mp3` and `hills-night.mp3`.

### 18. The Tea Hills and Inari Hill, by day: `hills-day.mp3`

2:00 · loops. Reference: `reference-farm-day.mp3`.

```
Instrumental only. Background music for a cozy Japanese adventure game about delivering letters on a little scooter, scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. One clear, gentle melody you can hum. Calm and even all the way, no big climax, no sudden stops. Green hills of terraced tea fields, a winding road up to a hilltop shrine with rows of red torii gates and stone fox statues, a little tea house, a breeze. Lead: koto and a warm oboe, with a bamboo flute answering. Behind them: pizzicato strings, soft acoustic guitar, a small hand drum and a wooden temple block, a light harp. Sunny and a little playful, with a hint of mystery, like foxes watching from the trees. 82 BPM, 4/4, F major. 0:00 intro, koto alone. 0:10 main theme on oboe. 0:35 main theme again, the flute answers. 0:55 second tune on koto and strings. 1:15 quiet koto and harp. 1:30 main theme, full ensemble. 1:50 back to the intro. No vocals, no synthesizers, no electronic beats, no drum kit, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

### 19. The Tea Hills and Inari Hill, by night: `hills-night.mp3`

1:00 · loops. Reference: `reference-farm-day.mp3`, or a clip of piece 18 once you have it.

```
Instrumental only. Night version of a cozy Japanese adventure game's hill theme, scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. The same kind of gentle, hummable melody as by day, played softly. Night on the tea hills: paper lanterns along a path of red torii gates up to a shrine, stone foxes in the dark, tea fields under the moon. Mysterious but safe and warm. Lead: shakuhachi and koto. Behind them: soft low strings, a gentle harp, a faint deep wooden drum far away. 70 BPM, 4/4, F major. 0:00 intro, koto alone. 0:06 main theme on shakuhachi. 0:22 main theme again, strings join. 0:36 second tune on koto and harp. 0:48 main theme, shakuhachi and strings. 0:56 back to the intro. No vocals, no synthesizers, no electronic beats, no bells, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

---

## Rain music

### 9. Rain, anywhere: `rain.mp3`

It plays over every region, so it has its own key. The game plays its own rain, so there's none in the music.

```
Instrumental only. Rainy-day music for a cozy Japanese adventure game, scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. One clear, gentle melody you can hum. Watching the rain from a porch with a cup of tea, the day slowed down. Lead: soft felt piano and a quiet flute. Behind them: koto plucks like raindrops, a warm cello, light strings. Gentle, a little wistful, comforting. 80 BPM, 4/4, B-flat major. 0:00 intro, felt piano. 0:15 main theme on flute. 0:55 main theme again, koto and cello join. 1:30 second tune on piano. 2:05 quiet koto alone. 2:25 main theme, flute and strings. 2:50 back to the intro. No percussion, no vocals, no synthesizers, no rain or thunder sounds, no nature sounds. No fade-out and no ending: the last bars lead back into the opening, so it loops.
```

---

## Menus and the opening

### 10. Main menu: `title.mp3`

2:00 · loops while the menu is open. Make this one first (see "Make it all sound like one game").

```
Instrumental only. Main menu theme for a cozy Japanese adventure game about delivering letters on a little scooter, scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. This is the game's signature tune: a short six-note theme that falls and rises (E, D, G, then A, C, D), first on a lone bamboo flute, then on the whole ensemble. Warm, full and welcoming: a summer morning on a small island, an adventure about to start. Lead: bamboo flute (shinobue), then strings. Behind them: koto, harp, soft piano, glockenspiel, gentle low strings. 84 BPM, 4/4, G major. 0:00 the flute alone with the six-note theme. 0:15 the theme with koto and harp. 0:45 the theme on full strings, warm and broad. 1:15 a gentle second tune on piano and koto. 1:40 the theme once more, softer. 1:52 back to the opening. No vocals, no synthesizers, no electronic beats, no drum kit, no nature sounds. No fade-out and no ending: it loops.
```

### 11. Pause: `pause.mp3`

1:30 · loops, very quiet, while the game is paused.

```
Instrumental only. Pause menu music for a cozy Japanese adventure game, very small and soft, like a music box on a windowsill: the game's six-note theme (E, D, G, then A, C, D) played gently on a music box and a koto, with a soft harp and a faint low string note underneath. Calm, quiet and patient, sitting in the background while the player reads. Recorded close and warm. 72 BPM, 4/4, G major. 0:00 the music box alone. 0:20 the koto joins. 0:50 the harp takes the theme. 1:15 the music box again. No percussion, no vocals, no synthesizers, no nature sounds. Even, quiet volume. No fade-out and no ending: it loops.
```

### 12. Pip arrives on the first train: `arrival.mp3`

1:30 · plays in the opening, from the train coming in until the farmland music takes over. It's in G major like the farmland music, so one can lead into the other.

```
Instrumental only. Opening music for a cozy Japanese adventure game: early morning, a small local train pulls into a country station, and a young delivery rider steps off with a kick scooter, here for the summer. Scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. Hopeful, fresh and a little shy, then opening up with wonder, like seeing a new place for the first time. Lead: bamboo flute and piano, then strings. Behind them: koto, harp, a soft horn, and at the start a gentle pulse of pizzicato strings like train wheels. 88 BPM, 4/4, G major. 0:00 the pizzicato pulse and piano, the train arriving. 0:20 the flute plays the game's six-note theme (E, D, G, then A, C, D). 0:45 strings and harp open up, a sunny morning. 1:10 calm again, flute and koto. 1:25 settling back towards the opening. No vocals, no synthesizers, no electronic beats, no drum kit, no train or nature sounds. No fade-out: it ends gently, so it can loop if the scene runs long.
```

---

## The ending

In the order they come. All but the festival loop, because the scenes they play under can run long.

### 13. The blue letter: `letter.mp3`

1:30 · loops while the blue letter is read.

```
Instrumental only. A tender story moment in a cozy Japanese adventure game: a long-awaited letter is opened and read aloud, a secret kept for years. Scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. Lead: solo piano and a soft shakuhachi. Behind them: a koto, slow warm strings, a cello. Emotional but quiet, bittersweet and loving, never sad for long. The game's six-note theme (E, D, G, then A, C, D) appears slowly on the piano. 58 BPM, 4/4, C major. 0:00 the piano alone. 0:20 the shakuhachi enters with the theme. 0:50 the strings swell gently. 1:15 the piano alone again. No percussion, no vocals, no synthesizers, no nature sounds. No fade-out and no ending: it loops under the scene.
```

### 14. The way home: `home.mp3`

3:00 · loops on the ride home with Hinata, with people out cheering.

```
Instrumental only. The ride home in a cozy Japanese adventure game: two friends on a scooter riding back across the island after a long journey, people coming out to cheer them home. Scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. Joyful, warm and moving, a homecoming. Lead: bamboo flute and violins together. Behind them: koto, strummed acoustic guitar, upright bass, light taiko and woodblock, horns, glockenspiel. 100 BPM, 4/4, D major. 0:00 intro, guitar and koto. 0:12 main tune on flute. 0:50 main tune with violins and horns. 1:25 second tune on warm strings. 1:55 the game's six-note theme (E, D, G, then A, C, D) on flute over the ensemble. 2:25 main tune, full ensemble. 2:50 back to the intro. No vocals, no synthesizers, no electronic beats, no drum kit, no nature sounds. No fade-out and no ending: it loops while you ride.
```

### 15. For Genzo: `genzo.mp3`

1:30 · loops while everyone gathers at the post office for Genzo.

```
Instrumental only. A heartfelt story moment in a cozy Japanese adventure game: the whole island gathers at the little post office to thank the old postmaster, who kept it going for forty years. Scored like a warm hand-drawn animated film: a small live acoustic group with traditional Japanese instruments, recorded close and warm. Grateful, warm and a little teary, with a smile. Lead: shakuhachi and acoustic guitar. Behind them: koto, soft strings, upright bass, a gentle music box. 76 BPM, 4/4, F major. 0:00 the guitar alone. 0:15 the shakuhachi melody. 0:50 the strings join, warm. 1:15 guitar and music box. No percussion, no vocals, no synthesizers, no nature sounds. No fade-out and no ending: it loops under the scene.
```

### 16. The lantern festival: `festival.mp3`

3:00 · the finale. The one piece with a real ending.

```
Instrumental only. The grand finale of a cozy Japanese adventure game: a summer lantern festival at night, the whole island out, lanterns rising, the story's last moment. Scored like a warm hand-drawn animated film: a live orchestra with traditional Japanese festival instruments, recorded close and warm. Joyful and celebrating, then deeply moving. Lead: festival bamboo flute (shinobue) and full strings. Behind them: taiko and shime-daiko festival drums, a small hand gong, shamisen, koto, horns, harp, glockenspiel. 120 BPM, 4/4, D major. 0:00 festival drums and a flute call. 0:20 a lively festival tune, drums and shamisen. 1:00 the tune with the full orchestra. 1:40 the drums drop away, a gentle middle on koto and harp as the lanterns rise. 2:10 the game's six-note theme (E, D, G, then A, C, D), at last played in full by the whole orchestra, broad and warm. 2:45 a warm, complete ending on a long held chord. No vocals, no synthesizers, no electronic beats, no nature or firework sounds.
```

### 17. Afterwards: `afterwards.mp3`

3:00 · loops. Once the festival is over you can keep riding, and this comes now and then between the region pieces.

```
Instrumental only. After the story ends in a cozy Japanese adventure game: the player keeps riding round the island, everything done, nothing to hurry for. Scored like a warm hand-drawn animated film: a small live acoustic orchestra with traditional Japanese instruments, recorded close and warm. Content, warm and gently happy, a quiet "you did it". Lead: bamboo flute and acoustic guitar. Behind them: koto, soft strings, upright bass, light woodblock, glockenspiel. 92 BPM, 4/4, D major, relaxed. 0:00 intro, guitar and koto. 0:12 main tune on flute. 0:52 main tune with strings. 1:25 second tune on koto. 1:55 the game's six-note theme (E, D, G, then A, C, D), softly on flute. 2:20 main tune, full but gentle. 2:48 back to the intro. No vocals, no synthesizers, no electronic beats, no drum kit, no nature sounds. No fade-out and no ending: it loops.
```

---

## Vehicle sounds

In the order you get them at Genzo's shed. The kick scooter, unicycle, cargo bike and rickshaw have no engine, so their "drive" is wheels, chains or footsteps. Horns follow the game's own rule: a bell on anything you push or pedal, toots on scooters, a rubber bulb on trikes, a real horn on cars, lower on trucks and vans.

### Kick scooter: `kick`
- **Drive:** `Seamless loop of a kick scooter rolling on smooth asphalt at a steady speed: small hard wheels humming, a soft click over pavement seams. Close-up, dry, no footsteps, no music, no background.`
- **Brake:** `A kick scooter slowing to a stop: a rubber foot brake rubbing on the back wheel, a short soft scrape that fades as it stops. Close-up, dry, no background.`
- **Horn:** `A small bright thumb bell on handlebars, two quick rings: ding-ding. Close-up, dry, no background.`

### Red post scooter: `postscoot`
- **Drive:** `Seamless loop of a small 50cc four-stroke step-through delivery scooter cruising at a steady speed: a soft, even putt-putt engine, a little exhaust burble, a metal top box rattling lightly. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `A small step-through delivery scooter braking to a stop: the engine drops to idle, a short gentle squeak of drum brakes, then a quiet steady idle. Close-up, dry, no background.`
- **Horn:** `A small scooter horn, one short high friendly beep, thin and buzzy. Close-up, dry, no background.`

### Biscuit: `biscuit`
- **Drive:** `Seamless loop of a forty-year-old little red 50cc moped, lovingly kept running, cruising at a steady speed: each firing a soft round thump that rings a little in the exhaust pipe, a faint valve tick, an old rack rattling a little. No revving. Close-up, dry, no background.`
- **Brake:** `An old moped coasting to a stop: the engine putts down to idle, worn brakes give a soft creaky squeal, the rack rattles once. Close-up, dry, no background.`
- **Horn:** `An old moped horn, two quick toots, slightly worn and wobbly, cheerful. Close-up, dry, no background.`

### Unicycle: `unicycle`
- **Drive:** `Seamless loop of a unicycle pedalled at a steady speed on asphalt: one tyre rolling, a gentle even creak of the pedals and seat post, about two pedal turns a second. Close-up, dry, no footsteps, no background.`
- **Brake:** `A unicycle slowing to a stop: the pedalling slows, the tyre gives a short squeak on the road, a small wobbly creak, then still. Close-up, dry, no background.`
- **Horn:** `A tiny old-fashioned lever bicycle bell, one fast trill: brrring. Close-up, dry, no background.`

### Cargo bike: `cargobike`
- **Drive:** `Seamless loop of a heavy cargo bike pedalled at a steady speed: the chain ticking, fat tyres on asphalt, a wooden cargo box at the front creaking and knocking softly. Close-up, dry, no background.`
- **Brake:** `A heavy cargo bike braking to a stop: a drum brake hums with a low soft squeal, the wooden box knocks once as it stops. Close-up, dry, no background.`
- **Horn:** `A big classic bicycle bell, two full, round, warm rings: ring-ring. Close-up, dry, no background.`

### Kei truck: `keitruck`
- **Drive:** `Seamless loop of a tiny Japanese kei truck with a 660cc three-cylinder engine cruising at a steady speed on a country road: a busy, buzzy little engine, small tyres on asphalt, an empty flatbed and loose tailgate rattling. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `A tiny kei truck braking to a stop: the engine drops to idle, a light brake squeal, the flatbed rattles once. Close-up, dry, no background.`
- **Horn:** `A small kei truck horn, one short flat beep, thin and a little nasal. Close-up, dry, no background.`

### Sidecar scooter: `sidecar`
- **Drive:** `Seamless loop of a 125cc scooter with a sidecar cruising at a steady speed: a slightly deeper putt than a small scooter, the sidecar's metal frame and third wheel humming and clinking. No revving. Close-up, dry, no background.`
- **Brake:** `A scooter with a sidecar braking to a stop: the engine drops to idle, the brakes squeak softly, the sidecar frame clunks once. Close-up, dry, no background.`
- **Horn:** `A scooter horn, two short cheerful mid-pitched toots: beep-beep. Close-up, dry, no background.`

### Tuk-tuk: `tuktuk`
- **Drive:** `Seamless loop of a three-wheeled auto rickshaw cruising at a steady speed: a rattly little two-stroke engine buzzing, the canvas roof flapping lightly, the body rattling. No revving. Close-up, dry, no background.`
- **Brake:** `A three-wheeled auto rickshaw braking to a stop: the buzzy engine drops to a lumpy idle, a squeaky brake, the body rattles and settles. Close-up, dry, no background.`
- **Horn:** `A rubber squeeze-bulb horn, two quick bright honks: honk-honk, funny and goose-like. Close-up, dry, no background.`

### Little hill jeep: `jeep`
- **Drive:** `Seamless loop of a small, old Japanese mini off-road jeep cruising at a steady speed: a gruff little four-cylinder, chunky tyres on a country road, a canvas top flapping slightly. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `A small old jeep braking to a stop: the engine drops to idle, chunky tyres grind briefly, a soft brake squeak. Close-up, dry, no background.`
- **Horn:** `An old jeep horn, one short gruff mid-low honk. Close-up, dry, no background.`

### Post trike: `posttrike`
- **Drive:** `Seamless loop of a small three-wheeled motor trike for post deliveries cruising at a steady speed: a gentle low putter from a small engine, a locked metal mail cabinet at the back rattling softly. No revving. Close-up, dry, no background.`
- **Brake:** `A small motor trike braking to a stop: the engine putters down to idle, the brakes squeak, the metal cabinet knocks once. Close-up, dry, no background.`
- **Horn:** `A rubber squeeze-bulb horn, two low soft honks, deeper and gentler than a tuk-tuk's. Close-up, dry, no background.`

### Boxy hatchback: `hatch`
- **Drive:** `Seamless loop of a small boxy 1980s hatchback cruising at a steady speed in town: a smooth, quiet four-cylinder hum, soft tyre noise, a comfy creak from the springs now and then. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `A small hatchback braking gently to a stop: tyres slow on asphalt, a soft brake hiss, the springs settle with a creak, then a quiet idle. Close-up, dry, no background.`
- **Horn:** `A small family car horn, a friendly two-note beep-beep. Close-up, dry, no background.`

### Rickshaw and runner: `jinriki`
- **Drive:** `Seamless loop of a traditional Japanese pulled rickshaw at a steady jog: a runner's quick light footsteps in straw sandals on a paved road, two big wooden wheels rolling and creaking softly. No voices. Close-up, dry, no background.`
- **Brake:** `A pulled rickshaw coming to a stop: the runner's footsteps slow and stop with a little shuffle, the wooden wheels creak to a halt. No voices. Close-up, dry, no background.`
- **Horn:** `A small brass hand bell shaken twice: a clear, bright ting-ting. Close-up, dry, no background.`

### Little convertible: `convertible`
- **Drive:** `Seamless loop of a little 1960s convertible roadster cruising at a steady speed with the top down: a warm, burbly small four-cylinder, a sporty but gentle exhaust. No revving, no gear change. Close-up, dry, no wind, no background.`
- **Brake:** `A little vintage convertible braking to a stop: the exhaust burbles down to idle, a short soft tyre squeal at the end. Close-up, dry, no background.`
- **Horn:** `A vintage car horn, a bright cheerful two-tone toot, a little brassy. Close-up, dry, no background.`

### Walk-through parcel van: `parcelvan`
- **Drive:** `Seamless loop of an old walk-through delivery van cruising at a steady speed: a low, even diesel drone, parcels and shelves inside rattling softly, a sliding door clinking. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `An old delivery van braking to a stop: the diesel drops to a chugging idle, a long low brake squeal, parcels shift inside. Close-up, dry, no background.`
- **Horn:** `A delivery van horn, one deep flat honk, held a little longer. Close-up, dry, no background.`

### Cafe racer: `cafe`
- **Drive:** `Seamless loop of a classic 250cc single-cylinder cafe racer motorcycle cruising at a steady speed: a crisp, throaty thump-thump exhaust, sporty but not loud. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `A classic single-cylinder motorcycle braking to a stop: the exhaust thumps down to a lumpy idle, a short tyre chirp. Close-up, dry, no background.`
- **Horn:** `A motorcycle horn, one short sharp beep. Close-up, dry, no background.`

### Rally hatchback: `rally`
- **Drive:** `Seamless loop of a small rally hatchback cruising at a steady speed: a raspy turbo four-cylinder, a sporty exhaust with light crackles, small stones pinging under the car now and then. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `A small rally hatchback braking hard to a stop: a turbo whoosh, a pop from the exhaust, a short tyre squeal, then idle. No crash. Close-up, dry, no background.`
- **Horn:** `A sporty small car horn, one short punchy beep. Close-up, dry, no background.`

### Kei sports car: `keisports`
- **Drive:** `Seamless loop of a tiny Japanese kei sports car with a 660cc turbo cruising at a steady speed: a high, buzzy, eager little engine with a soft turbo whistle. No revving, no gear change. Close-up, dry, no background.`
- **Brake:** `A tiny sports car braking to a stop: a turbo flutter as the throttle closes, a quick tyre chirp, then a high little idle. Close-up, dry, no background.`
- **Horn:** `A tiny car horn, one short high chirpy beep. Close-up, dry, no background.`

---

## When the files come back

- **Music:** the game picks its music by region, so the files need wiring to the four regions. The menus and the story pieces take the place of today's under the same names; `arrival` is new, for the opening, and so is `afterwards`. Inari Hill and the Tea Hills fold into the farmlands. Night and rain blend in slowly over the day piece. The farmlands' two recorded pieces from round one (Morning Post and Rice Wind) would give way to these, or take turns with them: that's your call when you've heard them.
- **Vehicles:** the code-made engines and horns in `src/systems/audio.js` give way to the recordings, and the drive loop's pitch follows the speed. Brake plays when you brake hard, and the horn on its usual key.
- **Checking:** Claude measures each file (loudness, clicks, clipping, whether a loop joins cleanly) and evens out the loudness. Only you can judge how they sound.
