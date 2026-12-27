# Vehicles and cargo

Asked for on 8 November 2026, after the user tried the vehicle lab. This is the plan for 0.211v. Trains come after it, in [railway.md](railway.md).

## What the user asked for

- These 17 from the lab: Biscuit, Red post scooter, Sidecar scooter, Cafe racer, Kick scooter, Cargo bike, Unicycle, Tuk-tuk, Rickshaw and runner, Post trike, Kei truck, Walk-through parcel van, Boxy hatchback, Rally hatchback, Little convertible, Little hill jeep and Kei sports car.
- The other 42 stay in the lab (`games/vehicle-lab/`) for later updates.
- Each one has strengths and weaknesses. The jeep, for example, is quick off the road. Bigger vehicles carry more.
- A steady climb, so that a new vehicle always feels like a reward and you want the next one.
- On bikes and mopeds, the rider leans their body into a turn.
- Cargo in boxes, placed by the player, on a card like the helmet's. Biscuit starts with 3 boxes. A letter takes 1 box, and something like a cake on a plate takes 2.
- Ride through all 14 torii and the whole map shows.

## Boxes

- Every vehicle has one or more places to carry things: a basket, a rack, a box, a boot, a truck bed. Each place is a small grid of boxes. Biscuit has a basket with 1 box and a rack with 2.
- A letter or a small parcel takes 1 box. Rice flour, the tea chest, the paint, the lantern paper, the lamp oil and the big lantern each take 2 boxes side by side, in the same place. *Since 0.232v things come in four sizes: small (1), long (2 in a row), very long (3 in a row) and big (2 by 2). See [parcels.md](parcels.md).*
- **Placing.** When someone hands you a parcel, the cargo card opens with it in your hand, and the boxes it fits in light up. One tap puts it there, or Enter on a keyboard. Letters from a post box drop into the first free box, because one letter is like another, and you can move anything on the cargo card later. When Biscuit drives itself, it packs for you.
- **The cargo card** is like the helmet card. Your vehicle turns on the left with everything in its place, and you can drag it round. On the right, each place is laid out flat for tapping. It opens from the bag, or with C.
- **Nothing gets stuck.** An empty vehicle takes anything, and what's too big rides strapped on top, the same as the old bag.
- You change vehicle at Genzo's shed, as long as what you're carrying fits in the new one.

## The 17

Speeds are top speeds on the road. Biscuit's 45 km/h is the yardstick. "Comes" says when the shed gets it, and whose it was.

| Vehicle | Boxes | km/h | Good at | Bad at | Coins | Comes |
|---|---|---|---|---|---|---|
| Biscuit | 3 | 45 | Quicker than the post scooter, and she knows every road. Hinata's seat. Takes Genzo's paint | Not much room | Genzo's gift | after x1 |
| Kick scooter | 1 | 23 | Nothing breaks at this speed: bumps never hurt fragile things | Slow, one box, no seat | 10 | at the start, Kenta's old one |
| Unicycle | 1 | 19 | People love it: 5 coins extra on every delivery | Slowest of all, wobbles, no seat | 15 | at the start. Nobody knows whose it is |
| Red post scooter | 3 (5 before 0.232v) | 41 | An engine, and a top box for something long | A little slower to get going. No room for anything big | 80 | at the start, Genzo's old spare |
| Cargo bike | 4 | 25 | Big box for a bike. Bulky things don't slow it. A gentle ride for fragile things | Slow, no engine | 40 | when the Tea Hills open, Hiro's old bread bike |
| Kei truck | 6 | 36 | A bed for anything bulky. Good on grass | Wide turns | 170 | once Tetsu's tractor is off the bridge, his old truck |
| Sidecar scooter | 4 | 37 | A seat for a passenger | Pulls to one side, slow to turn | 110 | when the Hanare Bridge is rebuilt, Aya's |
| Tuk-tuk | 4 | 32 | Bulky things ride on the bench. A seat for a passenger | Wobbles, wide turns | 130 | after the tea chest, Chiyo's |
| Little hill jeep | 4 | 38 | The best off the road, snow included | Slower than the other cars on the road | 190 | after the Inari letters, Kichi's |
| Post trike | 6 | 31 | A locked cabinet: warm and cold things last twice as long | Slow, wide | 160 | when Old Town opens, the town post's |
| Boxy hatchback | 4 | 42 | Soft springs: bumps hurt fragile things half as much. A seat | Needs room to turn | 180 | when Old Town opens |
| Rickshaw and runner | 2 | 20 | A seat, and your feet don't mind grass or sand | Very slow, no engine | 60 | when Old Town opens, from Lantern Row |
| Little convertible | 2 | 50 | Quick, and everyone sees your passenger | A tiny boot | 210 | after His Lordship's letter, his car |
| Walk-through parcel van | 12 | 31 | The most room of all, and it keeps things warm or cold | Slowest with an engine, huge turns, poor off the road | 260 | after the ink, from the quay |
| Cafe racer | 1 | 59 | Very quick, quick off the mark | One box, no seat, hopeless on grass | 200 | after the lantern paper |
| Rally hatchback | 4 | 49 | Quick on grass, sand and snow | Hard springs: bumps hurt fragile things more | 230 | when the isles open |
| Kei sports car | 1 | 62 | The fastest thing on the island | One box, hates grass | 280 | after the sweet potatoes |

Bicycles, the kick scooter, the unicycle and the rickshaw have no engine, so engine upgrades don't help them.

## The climb

- Biscuit's 3 boxes and the Red post scooter's 5 are the first step. It's on sale from the start, so the first goal is clear. *Since 0.232v the post scooter has 3, and the kick scooter 1: the climb is in [parcels.md](parcels.md).*
- Bag upgrades go, because vehicles do that job now. The engine upgrades, paint and helmets stay.
- A delivery pays 15 coins instead of 10, so a thorough player can buy most things by the end. The robot checks it.
- Not every vehicle needs to be bought. The research warned against asking for 100%.

## Auto

Since 0.220v Auto works on everything, from the kick scooter at the start (the user's call, prompt 11). Before that only Biscuit drove itself, because a test had a car stuck in Hibari's lanes. That turned out to be a bug: Auto set the steering straight every moment, so anything that steers like a car hardly turned at all. With that fixed, a car on Auto:
- looks a little further ahead, by its turning circle, so it starts each turn in time;
- slows for each bend to a speed it can get round;
- turns round forward at full lock, instead of backing towards what's behind it;
- backs up with the wheel the other way when it's stuck, so the nose swings round, the turn in three goes. It has six goes before it hands back.

On Biscuit the words still say Biscuit knows the way. On anything else they say Auto.

## Riders lean

On anything with two wheels, the rider's body tips into the turn on top of the bike's own lean, in five steps from far left to far right.

## Hinata

She rides on anything with a seat or a pillion. On the kick scooter, the unicycle, the cafe racer and the post trike she won't get on, and says so, and the trail to her stays until you come back on something else.

## The map

Ride through all 14 torii, and the paper map shows the whole island.
