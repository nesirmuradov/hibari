# Prompts for the music, for an AI music maker

One prompt for each of the game's 19 pieces, to make them as real audio and not in code (prompt 48). They were written from the tunes in `assets/music.js`: each keeps its piece's mood, speed, key, length and instruments. The first sentence is the same in all of them, so the 19 sound like one soundtrack.

## How to use them

- Paste one prompt as the description. If the tool has a lyrics box, put `[instrumental]` in it.
- If it has boxes for speed (BPM), key, time and length, fill them in from the line above the prompt. If not, they're in the prompt already.
- Make four or more takes of each and keep the best. These tools are hit and miss.
- Don't add the name of a show, a film or a composer. The music has to be our own.
- **Things to leave out,** if the tool has a box for that: `vocals, singing, synthesizer, electronic, drum kit, electric guitar, 8-bit, chiptune, lo-fi, distortion`
- **A sleepy version.** In the game a region's music starts small and fills out as you deliver there. To keep that, make a second take of each region tune with this on the end: `Sparse version: only the lead instrument and one quiet instrument behind it. Intimate and small.`
- **The blue letter's theme** is six notes, and words can't ask for them. To keep it, give the tool our own recording of the tune to follow (ACE-Step calls this a cover). `tools/listen.js` makes those recordings.

## The farmlands

Sunny, walking pace.

### 1. Morning Post

`farm1` · 96 BPM · 4/4 · G major · about 1:40

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A bright solo flute melody over plucked koto arpeggios and pizzicato string bass. A soft string section joins halfway, with light sleigh bells. A sunny countryside morning, cheerful and gentle, at an easy walking pace. Short intro, the tune twice, a calmer middle on violins, a fuller last time, a soft ending. 96 BPM, 4/4 time, G major.
```

### 2. Rice Wind

`farm2` · 126 BPM · 3/4 waltz · D major · about 1:20

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A lilting waltz. A bright bamboo flute (shinobue) sings the melody over flowing harp arpeggios, with warm strings and a soft French horn underneath. Wind moving across rice fields: breezy, swaying, carefree. 126 BPM, 3/4 time, D major.
```

### 3. Genzo's Bench

`farm3` · 88 BPM · 4/4 · C major · about 1:40

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A fond, slightly comic tune for an old man on a bench. A warm low flute melody over a relaxed stride piano, pizzicato double bass and a soft woodblock. Nostalgic and kind, unhurried. A celesta plays the last few notes. 88 BPM, 4/4 time, C major.
```

## The hills

Thoughtful, a bit misty.

### 4. Two Leaves and a Bud

`hills1` · 82 BPM · 4/4 · D minor · about 2:00

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A breathy solo shakuhachi melody over gentle koto arpeggios, with soft strings and one small hand drum. Violins take the middle section. Tea terraces in morning mist: thoughtful, calm, a little wistful. 82 BPM, 4/4 time, D minor.
```

### 5. Stone Foxes

`hills2` · 66 BPM · 4/4 · A minor · about 1:45

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. Slow and still. A lone shakuhachi with long bending notes, a few sparse koto notes, a low string drone, a distant wordless choir, and a single deep taiko beat now and then. An old shrine with stone fox statues: mysterious, quiet, watchful. 66 BPM, 4/4 time, A minor.
```

### 6. Tea House Afternoon

`hills3` · 100 BPM · 4/4 · F major · about 1:35

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A playful, dainty koto melody over light pizzicato strings and a small high drum. A shakuhachi answers in the middle section. A cheerful afternoon at a tea house: neat, bright, good-humoured. 100 BPM, 4/4 time, F major.
```

## Old Town and the harbour

Busy and bright.

### 7. Lantern Row

`town1` · 116 BPM · 4/4 · G minor · about 1:20

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A lively shamisen melody with taiko and small festival drums, short string chords and proud French horns. A bamboo flute takes the middle section. A lantern-lit old street: bustling, proud, a minor-key festival feel. 116 BPM, 4/4 time, G minor.
```

### 8. Fish Market Morning

`town2` · 132 BPM · 4/4 · D major · about 1:10

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. Fast and funny. A quick shamisen melody with woodblocks, bouncing pizzicato bass, taiko, and a bright bamboo flute joining in. A noisy fish market at dawn: energetic, comic, full of people. 132 BPM, 4/4 time, D major.
```

### 9. Harbour Lights

`town3` · 76 BPM · 4/4 · B flat major · about 1:30

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A warm French horn melody over slow harp arpeggios and soft strings. Violins take the middle section, with one gentle cymbal swell. A celesta plays the last few notes. Evening over a calm harbour: peaceful, wistful, glowing. 76 BPM, 4/4 time, B flat major.
```

## The isles

Airy, with the sea in it.

### 10. Sakura Isle

`isles1` · 108 BPM · 3/4 waltz · E major · about 1:35

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A light, graceful waltz. A flute melody over rippling harp arpeggios, with soft strings and a little celesta. Cherry blossom petals drifting over the sea: airy, delicate, happy. 108 BPM, 3/4 time, E major.
```

### 11. Bottles on the Tide

`isles2` · 88 BPM · 4/4 · A minor · about 1:45

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. Solo piano leads, with a flowing left hand. A flute joins the melody the second time, then soft strings and a harp. Messages in bottles on the tide: lonely but hopeful, gentle waves. 88 BPM, 4/4 time, A minor.
```

### 12. The Lamp

`isles3` · 64 BPM · 4/4 · A flat major · about 1:50

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. Very slow and tender. A celesta twinkles slowly over a soft wordless choir and low strings. A flute and a French horn share the melody, with violins in the middle and a harp later. A lighthouse at night over a wide dark sea. 64 BPM, 4/4 time, A flat major.
```

## The White Hills

Clear and quiet.

### 13. Snow on the Road

`snow1` · 72 BPM · 4/4 · D major · about 1:45

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A clear celesta melody over soft pizzicato bass and hushed strings. A flute takes the middle section, with a harp and a faint choir near the end. Snow falling on a quiet road: still, clean, gentle. 72 BPM, 4/4 time, D major.
```

### 14. Hot Spring

`snow2` · 96 BPM · 3/4 waltz · F major · about 1:45

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A relaxed waltz. A warm shakuhachi melody over a soft piano waltz, with a koto taking the middle section and quiet strings. A steaming hot spring at a snowy inn: cosy, easy, content. 96 BPM, 3/4 time, F major.
```

### 15. Under the Mountain

`snow3` · 58 BPM · 4/4 · C minor · about 2:00

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. Very slow and vast. A lone shakuhachi over a soft wordless choir and deep low strings, with a few koto and celesta notes later. Standing under a great snowy mountain: solemn, huge, quiet. 58 BPM, 4/4 time, C minor.
```

## The story

Only when the story asks for them.

### 16. The Blue Letter

`letter` · 58 BPM · 4/4 · C major · about 1:05, loops

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. Solo piano, slow and tender. A simple six-note theme that never quite finishes, played twice. Soft strings join the second time. Reading an old letter: bittersweet, close, quiet. It should loop smoothly. 58 BPM, 4/4 time, C major.
```

### 17. The Way Home

`home` · 100 BPM · 4/4 · D major · about 1:15, loops

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. Full orchestra, heartfelt and soaring. French horns carry the theme, then high violins, with harp, koto, taiko and a cymbal swell. A bright bamboo flute joins on top the second time. Riding home at last: proud, warm, moving. It should loop smoothly. 100 BPM, 4/4 time, D major.
```

### 18. For Genzo

`genzo` · 76 BPM · 4/4 · F major · about 0:50, loops

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A gentle piano tune with an easy stride left hand. A warm flute joins the second time, over soft strings. A present for an old friend: grateful, kind, simple. It should loop smoothly. 76 BPM, 4/4 time, F major.
```

### 19. The Lantern Festival

`festival` · 120 BPM · 4/4 · D major · about 1:25

```
Instrumental. Cozy, warm anime-soundtrack orchestra with traditional Japanese instruments. Live acoustic players in a concert hall, natural reverb, a tune you can hum. No vocals, no synthesizers, no drum kit. A joyful festival finale. Bamboo flute and shamisen lead over taiko, small festival drums and bells, with strings, harp and French horns. It ends with horns and a wordless choir on one grand, fully resolved final chord. Lanterns everywhere: happy, big-hearted. 120 BPM, 4/4 time, D major.
```
