# The modern city

Asked for on 9 November 2026 (prompt 13): the city was old wooden Japanese buildings, standing apart on grass. It's to be modern Japanese buildings, in many sizes, layouts and designs, with Japanese signs, a convenience store under some, and joined up along the streets, not scattered. Plan the layout first, then build the buildings to the plan. A few can be in the countryside too. Built in **0.230v - The modern city** and **0.231v - Modern houses in the country**.

The plan, as laid out, is in [modern-city-plan.png](modern-city-plan.png), and pictures of what's built in [modern-city.jpg](modern-city.jpg).

## The rules of the layout

1. **Rows along every street.** Each street in the city's districts gets a row of buildings down each side, wall to wall, each facing its street. Its front is on the line of the pavement, 1.3 units from the road's edge, where the old buildings' fronts were, so the pavements, lamps, poles and benches all stay where they were.
2. **Narrow plots, mostly.** A building's frontage is 2.25 to 3.5 units on just over half the plots, and 3.5 to 5 on the rest, so a row is a mix of narrow and wide. Each goes back 2.5 to 5 units.
3. **An alley now and then.** After every five to nine buildings, a gap of 1 to 1.5 units leads into the space behind, and it's kept open.
4. **The space behind is built on too.** Between the rows, short rows of two to four buildings face south, each with a small yard in front of it and an alley at each end. Now and then a plot is a little garden instead, with a tree or two.
5. **What stays clear:** the roads and the railway, the roundabouts, where people stand, the post boxes, the cameras and their views, the signposts, where the festival crowds stand, the furniture on the pavements, and the ground in front of every set piece (the shops of the story, the stalls, the clock tower, the castle and its gate).
6. **Corners.** The first and last buildings in a row are its corners. Their side walls show, so they get windows, an air conditioner, sometimes an outside stair, and on tall ones a big sign down the side.

## What goes where

- **Convenience stores:** one to a district, six in all. Each is on a corner, at least 3.75 units wide, as near as it can be to a station or a square, and never within 26 units of another.
- **Shops:** along the streets, as often as each district says (45 to 80 in a hundred). Behind the rows, about one in six.
- **Small apartment blocks:** about one in five of the wide plots along the streets. Four or five storeys, with balconies on every floor.
- **Old timber shop-houses:** about one in seven of the south-facing plots along Old Town's streets keeps one of the old ones, as real old towns do. Minato has none.
- **Homes:** everything else.
- **Height:** each district's range, from one or two storeys by the harbour to four or five in the middle. Behind the rows, two or three.

## The buildings

Each one is made from a few choices, picked by its own dice, so no two neighbours match:
- **Walls:** render in cream, white, grey, beige, sand, sky blue, pink, mint, peach or lilac, or concrete, cream tile or metal siding. A third have a different ground floor, in blue or brick tile, concrete or grey.
- **Roofs:** flat behind a parapet (with a water tank, air conditioners, an aerial, a little room over the stairs, washing), a roof terrace with a room set back on top, or a low hipped or gabled roof in brown, grey, blue or green tile.
- **Upper floors:** a row of aluminium windows on each, or balconies, with a solid front (frosted glass, metal panels or concrete) or a light railing, and on them futons airing, washing, plants and air conditioners.
- **Ground floors:**
  - **Homes:** a door under a little canopy, a frosted window, the meter box, a bicycle or a plant, a garage on some wide ones, and the family's name by the door on some.
  - **Shops:** a glass front, or a shutter if it's shut for the day, an awning (plain or striped) or a canopy, the shop's name on a board above it, and on half of them an upright sign standing out from the wall that reads from along the street.
  - **Convenience stores:** glass right across, with stripes of mint and coral and the name, ことりマート (Kotori Mart, "little bird mart"), on a white band. Vending machines and bins stand outside, and it all glows after dark. It's made up, not anyone's real shop.
- **Signs:** a small pixel font of 39 characters, eight pixels tall, a pixel to a voxel so it's crisp. The shops are ラーメン (ramen), そば, うどん, すし, カフェ, パン (bread), 本 (books), くすり (pharmacy), さかな (fish), やおや (greengrocer), たばこ, めがね (glasses), クリーニング (dry cleaning), 中 (Chinese food) and はな (flowers). Homes show 山田, 田中, 中山 or 山中.

## In the country

Since 0.231v, about one house in five in the farm villages is a modern two-storey one, on the same plot as the old house it replaces. The snowy villages keep their log houses.

## Nothing else moved

- The old city is still worked out first, with the same dice in the same order, and then left out, so everything laid out after it stands where it always has. The new city has dice of its own.
- Trees, rocks and flowers that would stand inside a new building are left out, keeping their numbers, so the rest stay exactly as they were.
- Checked object by object against 0.229v: outside the city and the villages, nothing changed at all.

## Night

Lights aren't hidden by what's in front of them, so with taller buildings a window's glow, a lantern's, a car's headlights or the trail's arrows would show on a nearer building's roof. Every building now tells the painter its box, and a light behind one isn't drawn (`occluders` and `behind` in `src/stack/painter.js`).

## In the code

- `assets/modern.js`: the buildings (`Models.modern`), the font, the shops' names and colours.
- `src/world/props.js`: `modernCity` lays out the plots and puts the buildings up; `oldCity` keeps the old one worked out but left out.
- `assets/plan.js`: the districts, with `old` (Old Town's old buildings) and `konbini`.
- `tools/city-plan.js` draws the plan from above: `await CityPlan.draw('name.png')`.
