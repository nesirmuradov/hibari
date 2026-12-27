# Character Portrait Prompts — *Letters from Hibari* (17 Core Cast × 3 Expressions = 51 Portraits)

## Current Status (All 17 of 17 Complete — 51 `.webp` Portraits Ready!)

- **All 17 core characters (51 `.webp` files, `256×256`) are generated, sliced, and ready in `assets/portraits/`:**
  `pip`, `genzo`, `hinata`, `ren`, `aya`, `hiro`, `mio`, `tetsu`, `haru`, `kenta`, `chiyo`, `kichi`, `kuro`, `akari`, `uo`, `nagi`, `mochi`
- **Full QA preview:** `design/portraits/contact-sheet.png` (`128×128` + actual `54×54` in-game preview size).
- **Source sheets:** `design/portraits/sheets/`. Re-run `python3 tools/portraits-in.py --force` anytime if you ever tweak a source sheet.

---

## How to use them (for the 4 remaining or any regenerations)

1. **Use one chat session** (ChatGPT Image / Gemini) so the art style stays locked.
2. **Attach two existing sheets as style anchors:**
   - `design/portraits/sheets/genzo.jpg`
   - `design/portraits/sheets/aya.jpg`
3. **Paste the Style Anchor Prompt below together with the character prompt.**
4. **Save each sheet as `<id>.png`** into `design/portraits/sheets/`.
5. Run `python3 tools/portraits-in.py` from the game folder.

---

## The Style Anchor Prompt (paste once with Character #1)

> I'm creating dialogue portraits for a cozy Japanese indie delivery game called *Letters from Hibari*. The world is pixel/voxel art, and the UI uses warm hand-painted storybook art matching the two attached pictures (`backpack.webp` and `book.webp`). Every character sheet must follow these rules strictly:
>
> - **Art style:** Warm hand-painted Japanese storybook gouache and watercolor illustration with subtle soft paper grain, warm dark-brown ink outlines (`#2b2430`), gentle warm sunlit shading, and Studio Ghibli / cozy countryside picture-book charm. Expressive, clear silhouettes that still read crisply when scaled down to 54×54 pixels in a speech bubble. NOT 3D CGI, NOT glossy modern anime, NOT flat vector clipart.
> - **Layout (STRICT):** Wide horizontal landscape image (`1536 × 1024` or `16:9`). Exactly **THREE separate head-and-shoulders bust portraits** of the **exact same character** arranged evenly side-by-side in one horizontal row (Left, Center, Right), with generous clean empty space between the three busts so nothing touches or overlaps.
> - **Background (STRICT):** Completely uniform flat solid warm cream (`#fbf5e6`) across the ENTIRE image. **NO text, NO labels, NO letters, NO numbers, NO boxes, NO frames, NO dividing lines, NO cast drop shadows outside the busts.**
> - **Framing:** Chest/shoulders fade softly into a neat rounded bust silhouette at the bottom. All three busts share the exact same head size, eye level, clothing, hat, colors, and brush style — ONLY the facial expression changes (Left = neutral, Center = happy, Right = grumpy).

---

## The 17 Core Cast Sheets

### 1. `genzo.png` — Genzo (Old Postmaster, ~65)
> Wide landscape 3-bust sheet (Left: neutral, Center: happy, Right: grumpy) on solid `#fbf5e6` cream, no text or lines.
> **Genzo**, warm mischievous old Japanese village postmaster (~65): deep navy-blue peaked Japanese postal cap (`#28365c`) with a tiny round red post badge on front, round vintage spectacles, bushy white mustache and short neat white beard (`#e8e6e2`), kind weathered face with rosy nose/cheeks, deep navy postmaster coat (`#2e4170`) over a cream shirt collar.
> - **Left (neutral):** warm, gentle, slightly wry closed-mouth smile, kind crinkled eyes behind spectacles.
> - **Center (happy):** proud hearty chuckle, eyes crinkled shut in happy crescents, beaming smile.
> - **Right (grumpy / caught):** sheepish flustered look, one eyebrow raised, mouth pursed sideways like he was just caught forging a letter.

### 2. `pip.png` — Pip (Player Courier, 16)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Pip**, cheerful androgynous 16-year-old Japanese summer courier with tousled dark-brown hair peeking out beneath a vintage cream open-face scooter helmet (`#f5efe0`) with a warm red center stripe (`#d8432c`) and brass-rimmed goggles pushed up on the brow; royal-blue courier jacket (`#3268be`), cream collar, and one mustard-yellow canvas backpack strap (`#e2a830`) with brown leather trim over the shoulder.
> - **Left (neutral):** bright curious eyes, small eager smile.
> - **Center (happy):** big joyful grin, sparkling squinted eyes, rosy cheeks.
> - **Right (grumpy / flustered):** wind-blown exasperated puff of cheeks, brows knitted in comical determination.

### 3. `hinata.png` — Hinata (Pip's Grandmother, ~65)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Hinata**, lively, sharp-witted older Japanese woman (~65) who used to tear around the island on a moped: neat silver-grey hair swept into a high bun (`#d0d0d8`), bright mischievous eyes, weathered smile lines, crisp white mountain-shrine jacket collar (`#f6f0e4`) with warm vermilion red trim (`#c83c30`).
> - **Left (neutral):** poised, knowing wry half-smile, sharp twinkling eyes.
> - **Center (happy):** radiant laughing eyes, wide warm joyful laugh.
> - **Right (grumpy / teasing):** one eyebrow arched high, amused scolding smirk.

### 4. `ren.png` — Ren (Quiet Woodcutter, ~28)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Ren**, quiet big-hearted Japanese woodcutter (~28): warm tanned skin (`#cc9670`), dark spiky hair with a white cotton *hachimaki* headband (`#ece8dc`) tied with a small knot at the side, thick dark eyebrows, gentle honest eyes, sturdy olive-green work coat (`#4e604a`) over dark undershirt.
> - **Left (neutral):** calm, stoic, deadpan gentle stare, straight mouth.
> - **Center (happy):** subtle, shy, genuine tiny closed-mouth smile with faint blush on cheeks.
> - **Right (grumpy / awkward):** furrowed brows, eyes glancing slightly sideways in bashful awkwardness.

### 5. `aya.png` — Aya (Duck Keeper, ~26)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Aya**, warm excitable Japanese farmwoman (~26): wide conical woven-straw hat (*sugegasa*, `#debe70`) with a thin cloth chin cord, dark hair tucked loosely at the neck, terracotta-red work coat (`#b25442`) with cream lining, expressive big eyes.
> - **Left (neutral):** earnest wide-eyed attentive look, mouth slightly parted as if counting ducks.
> - **Center (happy):** beaming delighted grin, bright rosy cheeks, joyful eyes.
> - **Right (grumpy / flustered):** flustered eyebrows raised, lips pressed together as if she just lost count at forty-two.

### 6. `hiro.png` — Hiro (Dramatic Baker, ~32)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Hiro**, theatrical passionate Japanese village baker (~32): tall pleated white chef toque hat (`#fcfaf4`), neat dark brows, rosy expressive cheeks, warm cream baker shirt with crisp white apron straps (`#f6f2e8`) and a light dusting of flour.
> - **Left (neutral):** soulful dramatic gaze, hand-on-heart longing look.
> - **Center (happy):** ecstatic joyful smile with two comical tiny glistening tears of baking triumph in his eyes.
> - **Right (grumpy / panic):** theatrical horror, wide panicked eyes, downturned dramatic frown.

### 7. `mio.png` — Mio (Watermill Miller, ~30)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Mio**, serene poetic Japanese watermill keeper (~30): warm butter-yellow headscarf (`#f0d678`) tied neatly over dark hair, soft gentle eyes, soft indigo-blue traditional mill coat (`#425c96`) with faint white flour dust on the shoulder.
> - **Left (neutral):** dreamy peaceful half-smile, soft calm eyes.
> - **Center (happy):** warm radiant gentle smile, eyes softly curved.
> - **Right (grumpy / wistful):** wistful melancholy tilt of eyebrows, quiet sighing expression.

### 8. `tetsu.png` — Old Tetsu (Stubborn Farmer, ~70)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Old Tetsu**, stubborn soft-hearted old Japanese farmer (~70): weathered earthy-brown cloth cap (`#60543e`), big bushy white eyebrows and full white beard (`#e2e0da`), deep craggy smile lines, worn slate-brown countryside work vest.
> - **Left (neutral):** gruff grumpy-looking resting scowl with kind eyes underneath.
> - **Center (happy):** reluctant heart-melted grin peeking through his bushy white mustache.
> - **Right (grumpy):** maximum stubborn puffed-cheek huff, thick eyebrows knitted tight.

### 9. `haru.png` — Granny Haru (Village Elder, ~68)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Granny Haru**, sharp-tongued affectionate Japanese grandmother (~68): tidy silver-white hair in a neat bun (`#e2e2e4`), round wire spectacles, warm plum-purple kimono collar (`#905678`) with cream under-collar.
> - **Left (neutral):** observant knowing look over her spectacles, amused slight smirk.
> - **Center (happy):** warm hearty grandmotherly laugh, eyes crinkled happily.
> - **Right (grumpy / scolding):** brisk scolding brow, pursed lips ("That old fool!").

### 10. `kenta.png` — Kenta (Village Boy, Age 6)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Kenta**, energetic 6-year-old Japanese schoolboy: bright sunny-yellow Japanese elementary school cap (`#f6d046`) with small visor, round rosy cheeks, big curious dark eyes, warm red-orange jacket (`#e26042`) with cream collar.
> - **Left (neutral):** huge bright wonder-filled eyes, earnest curious look.
> - **Center (happy):** giant gap-toothed ecstatic kid grin, eyes gleaming with excitement.
> - **Right (grumpy / worried):** cute puffed pouty cheeks, furrowed little brows.

### 11. `chiyo.png` — Chiyo (Strict Tea Master, ~64)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Chiyo**, fiercely proud Japanese tea-house master (~64): sleek silver-white hair in a severe tidy bun, sharp narrow discerning eyes, refined matcha-green kimono (`#406856`) with crisp ivory collar.
> - **Left (neutral):** poised, stern, unimpressed aristocratic gaze.
> - **Center (happy):** tiny secret almost-invisible smirk of quiet satisfaction, eyes softened.
> - **Right (grumpy / outraged):** razor-sharp outraged glare, eyebrows angled down ("In BREAD?!").

### 12. `kichi.png` — Priest Kichi (Unlucky Shrine Priest, ~66)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Priest Kichi**, gentle perpetually unlucky Shinto shrine priest (~66): tall traditional black *eboshi* shrine hat (`#2c2a32`) with slender cord, soft white beard, kind drooping eyebrows, crisp white Shinto robe (`#f6f2e8`) with pale sky-blue inner collar.
> - **Left (neutral):** gentle resigned smile, soft drooping brows.
> - **Center (happy):** joyful delighted laugh, eyes crinkled shut in pure happiness.
> - **Right (grumpy / unlucky):** comical dismayed sweat-drop expression after drawing "great misfortune" again.

### 13. `kuro.png` — Kuro (Mysterious Ink Maker, ~55)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Kuro**, deadpan cryptic Japanese ink-shop craftsman (~55): neat dark-charcoal hair tied in a small low topknot (`#28242c`), half-lidded inscrutable knowing eyes, deep blue-black indigo craftsman coat (`#3a4264`) with faint ink marks on the lapel.
> - **Left (neutral):** cool deadpan half-lidded stare, unreadable calm mouth.
> - **Center (happy):** subtle sly side-smirk, one eye slightly twinkling.
> - **Right (grumpy / stern):** stony deadpan brow ("I don't gossip. I sell ink.").

### 14. `akari.png` — Akari (Sleepless Lantern Maker, ~27)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Akari**, wildly passionate sleep-deprived Japanese lantern artist (~27): messy dark hair held back by a cream cloth *hachimaki* headband (`#faf0d8`), wide caffeinated bright eyes with faint tired shadows underneath, tiny dab of red paint on one cheek, vermilion-red workshop jacket (`#e25c3e`).
> - **Left (neutral):** wide wired attentive eyes, buzzing creative energy.
> - **Center (happy):** ecstatic starry-eyed joyful grin, glowing with triumph.
> - **Right (grumpy / frazzled):** frantic wild-eyed panic ("FIVE HUNDRED?!").

### 15. `uo.png` — Madam Uo (Booming Fishmonger, ~52)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Madam Uo**, booming warm-hearted Japanese harbour fishmonger (~52): vibrant red patterned headscarf (`#ec5c46`) knotted snugly over dark hair, sturdy expressive face with rosy sun-kissed cheeks, sea-blue coat (`#4678a0`) with crisp white fish-market apron bib.
> - **Left (neutral):** confident bold grin, energetic bright eyes.
> - **Center (happy):** big roaring hearty laugh, wide cheerful eyes.
> - **Right (grumpy / shouting):** booming wide open-mouthed shout ("FISH!"), fierce energetic brows.

### 16. `nagi.png` — Captain Nagi (Calm Ferry Captain, ~58)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Captain Nagi**, steady dry-humored Japanese island ferry captain (~58): crisp white peaked sailor captain cap (`#f6f4ec`) with navy visor and tiny gold anchor emblem, neat weathered salt-and-pepper beard, warm sun-weathered skin, navy maritime uniform jacket (`#283a68`) with brass collar buttons.
> - **Left (neutral):** calm, steady ocean gaze, gentle flat-calm half-smile.
> - **Center (happy):** proud warm helm grin, twinkling crinkled eyes.
> - **Right (grumpy / squinting):** squinting weather-wise frown, brows knitted against sea wind.

### 17. `mochi.png` — Mochi (Aya's Shiba Inu Puppy)
> Wide landscape 3-bust sheet on solid `#fbf5e6` cream, no text or lines, matching `genzo.png` exactly.
> **Mochi**, adorable plump red-cream Shiba Inu puppy: warm cream-biscuit fur (`#f4d6aa`), bright white muzzle/cheeks/chest (`#fcf6ea`), dark button nose and bright dark eyes (`#34323a`), perky triangular ears, tiny red cloth collar.
> - **Left (neutral):** perked-up ears, curious tilted head, cute button smile.
> - **Center (happy):** ecstatic panting Shiba grin with little pink tongue out, happy squinted eyes.
> - **Right (grumpy / stubborn):** stubborn sitting-loaf pout, ears flattened slightly sideways, determined round eyes.
