# Shortcuts and humps: checked against the land (0.279v, prompt 100)

The gameplay plan gave twelve shortcuts and three road humps and called their places verified. They were checked again here, against the land as the game builds it, before anything was built. The check is `.shots/saves-276/shortcuts-check.js` (not in git): every quarter of a unit along each line it asks the game whether that spot is water, ice, too steep, by a railway, inside something solid, on a field, or on a road, and it lists every object within 1.3 units.

## What the check found

- **Eight lines were fine as planned:** Hibari south, the meadow, the west coast, Mizuno to Nishi, the tea forest, Inari's north path, Matsumi to the watchtower, and Yukimura to Fuji. Only trees, bushes, stones and flowers stood on them, and those are left out.
- **Hibari east** crossed a rice field for 6 units. Bent to the west of it: `[[172, 201], [170.8, 210], [170.5, 223], [172.5, 244]]`.
- **The scarecrow cut** crossed a rice field, a ploughed field and another rice field. Bent to run between them: `[[84, 186], [90, 173], [86, 160], [86, 150]]`. Part of it follows a farm lane that was already there.
- **Chaya's spring cut** went through two houses in the hamlet. Moved north of them: `[[197, 56.5], [211, 53], [216, 53], [228, 55]]`.
- **The Old Town alley** went through a whole row of buildings: 54 of its 96 sample points were inside one. No bend of up to 9 units found a way between them, so it isn't built. There are eleven shortcuts, not twelve.

## The humps

All three are on plain road, about 10 units or more from the nearest junction. Each is 60 pixels from the railway that runs beside the road, and reaches 51 to 54 pixels, so the rails aren't lifted. The steepest part is under half of what the land counts as a cliff, so no rock is drawn.

## After building

- `CP.WorldCheck` against 0.276v: only the heights (humps), the road grid's new bit, the ground's marks, the plan and the objects changed. Roads, rails, crossings, stations, places and traffic routes are the same.
- The objects went from 14,340 to 14,229: the trees, bushes, stones and flowers on the tracks, less the 22 stakes at their ends.
- Every line was run through the check again: nothing solid on any of them.
- Pictures of every shortcut and hump were looked at (not kept in git).
