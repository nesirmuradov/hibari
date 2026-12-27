/* Everything you can edit without touching the logic: how it feels, the camera angles, and every word on screen. */
window.CONTENT = {
  tuning: {
    uiHeight: 260,        // how big the interface is: lower makes it bigger
    viewShort: 290,       // how far the camera is pulled back: map pixels shown across the short side of the window, at least. Higher sees more
    phoneViewWidth: 210,  // map pixels shown side to side on a tall, narrow screen
    musicVolume: 1,
    phoneViewShort: 230,  // the same as viewShort on a phone, where fewer pixels means a smoother ride
    tooSlow: 190,         // and if a phone still can't keep up, it comes in as far as this, once
    camera: 0,            // the camera everyone starts with, counting from 0. The others open up after the game is finished
    speed: { road: 208, grass: 163, sand: 109, snow: 124, ice: 185 }, // pixels per second at full throttle
    swiftPace: 126,       // the speed swift times are worked out at. Slower than Biscuit's top speed on purpose, so a good ride makes them easily. On anything slower than this, like the kick scooter, the clock gives you longer to match
    steer: 3.1,           // how quickly the keys turn Biscuit
    // how much grip there is on the frozen lake, as a share of what there is anywhere else: with the throttle on, letting go, and braking
    ice: { go: .22, coast: .16, brake: .12 },
    gentle: 0.55,         // holding Shift rides at this share of full speed
    mopedSize: 1,
    /* The railway. speed: the train's top speed, in map pixels a second (Biscuit's 208 is 45 km/h). accel, brake: how quickly it gets going and stops.
       dwell, dwellEnd: seconds it waits at a station, and at the ends of the line. warn: how many seconds ahead of the train a crossing goes down.
       lower, raise: seconds the barriers take. flash: seconds each lamp is lit. joint: map pixels between the joints the wheels clack over. post: map
       pixels between fence posts, and fence: how far the fence is from the middle of the track. piece: how long each piece of a car is, in units,
       and gap: between the cars. third: how many stations what's open must have before a third train runs on it. warnWait: once a train that's
       been held at a station has a clear way, how many seconds it gives the crossings ahead to close before it goes. callFrom: how far up the
       line the train you call comes in from, in map pixels. board: seconds it stands at the platform for you to get on, and off. express: how
       much quicker than the others it goes, coming to fetch you and going off again. tour: its pace with you aboard, in map pixels a second, a
       gentle ride to watch the island go by (prompt 18); Space skips it */
    // the ferry (prompt 15). speed: its pace by the piers, in units a second, and cruise: out at sea. accel: how quickly it gets up to speed, in
    // units a second each second. brake: how quickly it slows from sea pace, and dock: by the pier, down to a stop; it's slow for the last
    // `slow` units. board: how long it waits at the pier while you get on or off, in seconds. turn: how long it takes to swing round. approach,
    // leave: how far out of sight it comes in from, and goes off to, in units. turnPace: how much it slows on a bend (its pace times the bend
    // ahead, in radians, is at most this). deck: where you stand on it, how far forward of its middle and how high, in units. ring: how close to
    // a port's pier you are to call it, in units. tour: its pace out at sea with you aboard, a slow cruise to watch the coast go by (prompt 18);
    // cruise is for coming in to fetch you and going off again, out of sight. Space skips it
    // people's chat as you pass (prompt 20): 'stopped' only once you've stopped beside them (under chatStill units a second) for chatWait
    // seconds, or 'always'. Anyone stops talking once you've ridden off (prompt 24): small talk at chatAway units, anything else at talkAway
    // (talkAway was 16 till 0.278v, then 24 with the words following you to the bottom of the screen, which was too much: prompt 103)
    chatter: 'stopped', chatStill: 1, chatWait: 1, chatAway: 7, talkAway: 12,
    ferry: { speed: 8, cruise: 42, tour: 11, accel: 12, brake: 9, dock: 2.4, slow: 12, board: .8, turn: 1.4, approach: 28, leave: 40, turnPace: 9, deck: [2.05, .87], ring: 2.6 },
    // the lift bridge (prompt 17). gates: how long its barriers take to come down or go up, and rise: the span to go up or down, in seconds.
    // near: how far along its way the ferry asks for it to go up, in units, wait: how far short of it the ferry stops while it isn't up yet,
    // and past: how far beyond it the ferry has to be before it comes down
    lift: { gates: 1.6, rise: 3.6, near: 70, wait: 14, past: 9 },
    rail: { speed: 360, accel: 70, brake: 90, dwell: 7, dwellEnd: 12, warn: 5.5, lower: 2.2, raise: 1.8, flash: .45, joint: 32, post: 22, fence: 20, piece: 1.45, gap: .14, third: 7, warnWait: 3, callFrom: 260, board: 1.6, express: 1.2, tour: 190 },
    riderLean: .2,        // how far a rider on two wheels leans from the hip, in radians, for each of the two steps either way (.17 until prompt 78)
    bikeTilt: .44,        // how far anything on two wheels tilts into a turn at most, in radians (25°), eased in and out with the turn (prompt 78)
    honkReach: 150,       // how far a honk carries, in map pixels
    yieldSeconds: 2.6,    // how long a driver stays pulled over
    // the title card's camera (prompt 80): how fast it turns round you (radians a second), and on the tour of a new game how fast it turns,
    // how many seconds it stays at each place, how long it waits at most for the next to be built, and how long each fade takes
    showcase: { orbitTurn: .09, tourTurn: .06, stay: 8, wait: 5, fade: .7 },
    yieldPace: .8,        // how fast a driver who's been honked at keeps going, as a share of their usual speed: they move over and carry on (prompt 80)
    ringPerson: 3.4,      // how close you ride to hand something over, in world units
    // a plain letter can be thrown as you ride by (0.281v): from this far, in world units, for this many coins more
    tossReach: 8.5, tossCoins: 5,
    /* Kinds of post (0.281v). A job's `kind` is 'express' or 'registered'; with none, it's plain. Express: its Swift clock is expressFactor
       of the usual, and it doesn't start again at a stop, so it's the one to take first; it pays expressCoins more, and expressSwift on
       top if it's on time. Registered: it has a Care meter though nothing in it can break (a bump costs it registeredBump of what a bump
       costs something fragile); it pays registeredCoins more, and registeredCare on top if it arrives unmarked. A plain letter can be thrown */
    expressFactor: .85, expressCoins: 5, expressSwift: 15, registeredCoins: 10, registeredCare: 15, registeredBump: 1.25,
    // coins for the things you find (0.282v), once each: a torii (and more for the last of them), a lost page, a picture at a camera for the
    // first time, a postmark pressed into the book
    gateCoins: 15, gateAllCoins: 50, pageCoins: 20, stickerCoins: 15, postmarkCoins: 10,
    // what the kit from Island works does (0.283v): the express bell makes the horn carry bellReach as far, and cars keep over bellSeconds
    // as long; the insulated box lets warm and cold things fade at `insulated` of their rate; shock springs make a bump cost `springs` of
    // what it did
    bellReach: 1.5, bellSeconds: 1.5, insulated: .75, springs: .7,
    // morning rounds (0.283v), the post after the ending: each morning there are roundsEach new things in the boxes (one more on a day
    // that divides by three), each paying roundPay, roundPerBox more for each box after its first, and roundBonus more for express on time,
    // for registered unmarked, and for something fragile, warm or cold looked after
    roundsEach: 3, roundPay: 40, roundPerBox: 8, roundBonus: 12,
    ringBox: 2,           // and to open a post box
    // ring: how close you ride to a camera to take a picture, in world units. size: how many pixels across the picture is
    photo: { ring: 3, size: 64 },
    swiftFactor: 1.3,     // the swift time is the quickest way there, times this. It starts again at every stop (0.251v)
    swiftLeast: 15,       // but never less than this many seconds. It was 9, which two doors along didn't fit into once you'd turned round
    bump: 20,             // how much care a bump costs something fragile
    careLine: 50,         // a meter above this earns the care stamp
    // how fast something cold melts, as a share of how fast something warm cools: out in the sun, under the trees, at night or in the rain, and in the snow
    cold: { sun: 1.2, shade: .7, night: .6, snow: .15 },
    bulkySpeed: .8,       // top speed while carrying something bulky
    puppyPace: 132,       // how fast Mochi can trot, in map pixels a second: faster than riding gently, slower than full speed
    coins: 15,            // for delivering something small
    coinsPerBox: 10,      // and this much more for each box after the first, so bigger things pay more: 25 for something long, 45 for something big
    coinsPerStamp: 5,     // and for each stamp after the first
    // day: seconds of daylight. night: seconds of night. rainEvery: it rains all over on every this many days. rainFade: seconds it takes to
    // start or stop. morning, evening: what the clock says when the daylight starts and ends. start: where a new game starts, in seconds
    sky: { day: 300, night: 120, rainEvery: 7, rainFade: 14, morning: 6, evening: 20, start: 45 },
    // colours: one for each thing in the bag. pickup: the trail to a place with something for you. shed: the trail to the shed, once you can buy your first vehicle. step: how finely a trail is cut up.
    // spacing: how far apart its darts are. flow: how fast they run along it. lane: how far left of the middle of the road it keeps.
    // apart: how far apart trails are when they share a road. clear: how far ahead of Biscuit it starts. All in map pixels.
    // metres: what one map pixel counts as, for the distances you see
    // Only the trail you're following is drawn in full (0.250v). keep, keepBy: it stays the one to follow until another is nearer than this
    // share of its distance, less this many pixels. smallSize, smallGap: how small the other trails' darts are, and how much further apart.
    // share: a small trail doesn't show within about this many pixels of one that's already drawn
    trail: { colours: ['#ffd23c', '#ff5c8a', '#38d8ff', '#b18cff', '#7be36a'], pickup: '#fff7e0', shed: '#ff9a3c', pin: '#ff5a48', pinReach: 48, step: 4, spacing: 22, flow: 26, lane: 8, apart: 9, clear: 20, metres: .25, keep: .8, keepBy: 30, smallSize: .62, smallGap: 1.5, share: 14 },
    briefFrom: 4,         // with more than this many things aboard, the list on the road only writes out the address you're going to next
    minimap: { size: 78, reach: 56 }, // how big it is on screen, in interface units, and how many world units it shows from the middle to the rim
    // when Biscuit drives itself. pace: its speed, about what it could manage in the old days, in map pixels a second. Slower than you, and slower than
    // Mochi, on purpose. lane: how far left of the middle of the road it keeps. ease: how far from the end of a trail it comes back to the middle.
    // look, lookSpeed: how far ahead it looks, and how much further for each map pixel a second. turn: how fast it can change
    // direction, in radians a second. corner, bendReach, bendBrake: how much it slows for a sharp bend, how far ahead it looks for one, and how hard it brakes for it. facing: how much it slows for not facing the right way yet. reach, reachSpeed: how far ahead it
    // watches for traffic. room, roomPassing: how much space it wants beside a vehicle, and how much while it's getting past. gap: how far back it stops. brake: how hard.
    // watchFrom, watch, watchFar: at a junction, how many seconds ahead it works out where everyone will be, and how far away it looks.
    // patience, patienceCrossing: seconds held up before it beeps, and how long if it's only something crossing. beepEvery: seconds between beeps. grace: seconds with no trail before it gives the bars back.
    // check, moved, tries: if it's gone less than moved map pixels in check seconds, or got no nearer along the trail, it's stuck, and it backs off tries times before giving up. drift: but if it's moving, it gets this many looks to get nearer first, in case it's only turning round. backFor, backPower, backSide: how it backs off. waitMost: seconds held up by anything before it hands back
    pilot: { pace: 126, lane: 9, ease: 60, look: 28, lookSpeed: .12, turn: 4, corner: .5, bendReach: 120, bendBrake: .8, facing: .65, reach: 34, reachSpeed: .8, room: 5, roomPassing: 1.5, gap: 13, brake: 1.6, watchFrom: .5, watch: 1.75, watchFar: 200, patience: 1.2, patienceCrossing: 4, beepEvery: 4, grace: 1.4, check: 1.1, moved: 10, tries: 3, drift: 4, waitMost: 45, backFor: .8, backPower: .5, backSide: .7,
      // anything that needs room to turn: how much further ahead it looks, for its turning circle; how fast it takes bends, as a share of what it
      // could just manage; the slowest it goes; how far it'll steer before it's at full lock; and how long it backs up for, and how many goes it has
      carLook: .8, carCorner: .8, crawl: 30, carLock: 1.3, carBack: 1.6, carTries: 6 },
  },
  // what Genzo's shed sells. engine: what each level of engine costs. engineStep: how much top speed each level adds,
  // engineGrip: how much quicker each one picks up. tripBonus: extra coins for each delivery after the first on one trip, up to tripMost of them.
  // mopeds and helmets: what they cost, and their colours. The first of each is what you start with
  garage: {
    engine: [80, 180, 320], engineStep: .084, engineGrip: .12, tripBonus: 5, tripMost: 4,
    /* The arcade feel (prompt 44). It began as a test, off unless V switched it on; since 0.279v it's the usual ride, and V switches it off.
       A vehicle can have its own drift numbers on top of these (feel.drift), and hopScale, how high it hops. Top speeds don't change, so neither does the Swift stamp. Each of the first
       numbers is a share of the vehicle's own: pick, how quickly it gets going; brake, how hard it stops; coast, how quickly it slows when you let
       go; turn, snap and hold, as in the classes below; radius, its tightest circle; lean, how far it leans. pivot: the least share of its turn a
       two-wheeler has when hardly moving.
       drift: a hard turn (the steering past from) at more than speed of its top speed, steered by you, not Auto: the back steps out by slip
       radians, it turns tighter by turn, and the tyres hold by grip. After charge seconds of drift, coming out of it gives boost of top speed for
       boostFor seconds. Not for the rickshaw's runner.
       hop: gravity, in units a second each second; most, the fastest a crest or a bump can throw you up; drift and bump, the hop at the start of
       a drift and off a wall; smooth, how quickly it follows the ground's height, so the land's small steps don't set it off.
       squash: land, how much it squashes for each unit a second it lands at, never more than most; stretch, how much taller it is in the air;
       couple, how much it squats as it rocks; spring and damp, how it wobbles back.
       tip: how far it rocks back as it goes and forward as it brakes, never more than most, and a car this share of it; smooth, how quickly
       it feels the change, so it builds up instead of jumping; spring and damp, how it swings back, past level and back again (prompt 47).
       windup: setting off from below this share of top speed, it first crouches for time seconds (squashed to crouch, tipped forward by lean,
       picking up at only hold of its usual), then lurches back with a kick and pops up with pop, like a kart off the line. dive: a sharp brake
       at speed nods it forward with this much more. look: how far a rider on two wheels turns their head into a turn, and their shoulders by
       shoulders of that, in radians, from a share from of full steering; they look before the bike leans (prompt 47) */
    arcade: {
      pick: 1.7, brake: 1.6, coast: 1.8, turn: 1.3, snap: 1.7, hold: 1.35, radius: .7, lean: 1.6, pivot: .6,
      // (from was .72 until 0.279v. With Up and a turn key both held, the keys steer to .71 at most, so a drift could never start from the keyboard)
      drift: { from: .68, speed: .55, slip: .42, turn: 1.3, grip: .8, charge: .55, boost: 1.18, boostFor: .85 },
      hop: { gravity: 18, most: 3.4, drift: 3, bump: 2.6, smooth: 14 },
      squash: { land: .07, most: .26, stretch: .07, couple: .3, spring: 170, damp: 7 },
      tip: { go: .38, brake: .45, most: .5, car: .65, smooth: 8, spring: 70, damp: 5.5 },
      windup: { below: .3, time: .14, hold: .12, crouch: .84, lean: .14, kick: 3.6, pop: 3, dive: 2.4 },
      look: { head: .85, shoulders: .45, from: .3 },
    },
    /* How each class of vehicle rides. top: top speed on the road, in map pixels a second (Biscuit's 208 counts as 45 km/h). pick: how quickly it
       gets going. turn: how fast it can turn, in radians a second. pivot: how much of that it can do when it's hardly moving. radius: the tightest
       circle it can drive, in map pixels: anything with four wheels can't turn standing still. snap: how quickly the steering answers. hold: how
       firmly the tyres stop it sliding sideways. coast: how quickly it slows when you let go. lean: how far it leans into a turn, and below zero,
       out of it. wobble, wobbleRate, jitter: an unsteady ride. bob: a bumpy one. pull: it drifts to one side on its own. box: how much room it takes
       up, in map pixels each way from its middle. on: its speed on grass, sand, snow and ice, as a share of its speed on the road. cadence: how fast
       its legs go round. puffs: whether it has an engine you can hear and see. pitch: how high its engine sounds. The moped's speeds off the road are Biscuit's own, from tuning.speed */
    classes: {
      moped: { top: 208, pick: 1, turn: 3.1, pivot: .42, radius: 0, snap: 9, hold: 6, coast: 3.6, lean: 1, wobble: 0, wobbleRate: 9, jitter: 0, bob: .022, pull: 0, box: [3, 2.2], on: null, cadence: 0, puffs: true, pitch: 1 },
      bicycle: { top: 132, pick: 1.25, turn: 3.7, pivot: .5, radius: 0, snap: 11, hold: 8, coast: 1.5, lean: 1.25, wobble: 0, wobbleRate: 6, jitter: 0, bob: .012, pull: 0, box: [2.6, 2], on: { g: .68, s: .4, n: .5, i: .89 }, cadence: .055, puffs: false, pitch: 1 },
      trike: { top: 150, pick: .72, turn: 2.6, pivot: .1, radius: 14, snap: 6, hold: 5, coast: 2.4, lean: -.3, wobble: .14, wobbleRate: 8, jitter: .012, bob: .03, pull: 0, box: [4.4, 3.6], on: { g: .72, s: .45, n: .5, i: .89 }, cadence: 0, puffs: true, pitch: 1.15 },
      kei: { top: 168, pick: .62, turn: 2.3, pivot: 0, radius: 22, snap: 5, hold: 6.5, coast: 1.6, lean: .12, wobble: 0, wobbleRate: 9, jitter: 0, bob: .012, pull: 0, box: [6, 5], on: { g: .74, s: .5, n: .62, i: .89 }, cadence: 0, puffs: true, pitch: .8 },
      van: { top: 152, pick: .5, turn: 2, pivot: 0, radius: 28, snap: 4, hold: 5.5, coast: 1.4, lean: .2, wobble: 0, wobbleRate: 9, jitter: 0, bob: .012, pull: 0, box: [6.5, 5.4], on: { g: .7, s: .44, n: .52, i: .89 }, cadence: 0, puffs: true, pitch: .7 },
      car: { top: 195, pick: .85, turn: 2.5, pivot: 0, radius: 19, snap: 6, hold: 7, coast: 1.8, lean: .08, wobble: 0, wobbleRate: 9, jitter: 0, bob: .01, pull: 0, box: [5.6, 4.6], on: { g: .72, s: .46, n: .56, i: .89 }, cadence: 0, puffs: true, pitch: .85 },
      walk: { top: 70, pick: 1.1, turn: 2.6, pivot: .2, radius: 8, snap: 7, hold: 8, coast: 4, lean: 0, wobble: .06, wobbleRate: 7, jitter: .008, bob: .02, pull: 0, box: [4, 3.4], on: { g: .85, s: .6, n: .7, i: .89 }, cadence: .08, puffs: false, pitch: 1 },
    },
    /* The vehicles, in the order the shed shows them. The first is what you start on. price: in coins. after: the job that brings it to the shed.
       from: whose it was, or own: what the shed says about one that was always yours. good and bad:
       what it's like, in a few words. kind: its class, above, and feel: what's different about this one. Where it carries things, and where a
       passenger sits, are in assets/vehicles.js. engine: false for anything with no engine, which engine upgrades don't help. fragile: how much a bump
       hurts something fragile, as a share of what it does on Biscuit. keep: how fast warm and cold things lose their warmth or their cold, the same
       way. tip: coins on top of every delivery. rack: bulky things ride strapped on a rack, and slow you down. Speeds were timed on two test
       rides and evened out in prompt 18, and set on a gentler climb in prompt 44, so that each one you buy is a clear step up and the first, the
       post scooter, only a modest one: see design/vehicle-speeds.md, and tools/vehicle-bench.js to time them again */
    vehicles: [
      { id: 'kick', name: 'Kick scooter', kind: 'moped', price: 0, engine: false, fragile: 0, rack: true, feel: { top: 104, pick: 1, coast: 1.2, turn: 3.9, pivot: .5, lean: 1.2, bob: .03, cadence: .03, box: [2.4, 2], puffs: false, on: { g: .4, s: .2, n: .3 } }, own: 'Yours. You brought it from home', good: 'Nothing breaks at this speed', bad: 'Slow, one box, and no seat' },
      { id: 'postscoot', name: 'Red post scooter', kind: 'moped', price: 80, rack: true, feel: { top: 136, pick: .88 }, from: 'Genzo\'s, from his rounds. He won\'t lend it: you\'ll mind it better if it\'s yours', good: 'An engine, and a top box for something long', bad: 'A little slower to get going. No room for anything big' },
      // gift: it's never for sale. Genzo gives it to you after that job, and until then it's under a sheet
      { id: 'biscuit', name: 'Biscuit', kind: 'moped', price: 0, gift: 'x1', rack: true, feel: { drift: { charge: .5, boost: 1.2 } }, from: 'Genzo\'s. He kept it running for forty years, under a sheet', good: 'Quicker than the post scooter, and she knows every road. Takes Genzo\'s paint', bad: 'Not much room', sheet: 'Under a sheet', sheetNote: 'Genzo says it isn\'t for sale' },
      { id: 'unicycle', name: 'Unicycle', kind: 'bicycle', price: 15, engine: false, tip: 5, rack: true, feel: { hopScale: 1.25, top: 86, pick: .8, coast: 3, turn: 5, pivot: 1, lean: 1.5, wobble: .34, wobbleRate: 5, idle: true, jitter: .05, cadence: .05, box: [2, 2] }, from: 'Nobody knows whose. It was in the shed when Genzo bought it', good: 'People love it: 5 coins extra a delivery', bad: 'The slowest of all. It wobbles. No seat' },
      { id: 'cargobike', name: 'Cargo bike', kind: 'bicycle', price: 60, after: 'c2', engine: false, fragile: .5, feel: { top: 112, pick: .85, turn: 2.8, pivot: .2, radius: 10, lean: .8, hold: 7 }, from: 'Hiro\'s old bread bike', good: 'Bulky things don\'t slow it. A gentle ride', bad: 'Slow, and no engine' },
      { id: 'keitruck', name: 'Kei truck', kind: 'kei', price: 200, after: 'e3', feel: { top: 140, pick: .7, radius: 20, iceGrip: 1.35, hopScale: .45, drift: { slip: .24 } }, from: 'Old Tetsu\'s, now he has his tractor back', good: 'Room for anything bulky. Good on grass', bad: 'Wide turns' },
      { id: 'sidecar', name: 'Sidecar scooter', kind: 'moped', price: 110, after: 's3', rack: true, feel: { top: 146, pick: .72, turn: 2.5, pivot: .2, lean: .25, pull: -.07, box: [4, 3.6], hold: 5 }, from: 'Aya\'s. The dog comes with it', good: 'A seat for a passenger', bad: 'Pulls to one side. Slow to turn' },
      { id: 'tuktuk', name: 'Tuk-tuk', kind: 'trike', price: 130, after: 'e3', feel: { top: 132 }, from: 'Chiyo\'s, from the tea house', good: 'Bulky things ride on the bench. A seat', bad: 'It wobbles, and turns wide' },
      { id: 'jeep', name: 'Little hill jeep', kind: 'car', price: 190, after: 'f3', feel: { iceGrip: 2.6, top: 158, pick: .9, turn: 2.5, radius: 16, lean: .16, bob: .026, on: { g: .95, s: .84, n: .92, i: .95 } }, from: 'Priest Kichi\'s, for the steps nobody else can drive', good: 'The best off the road, snow and ice too', bad: 'Slower than the other cars on the road' },
      { id: 'posttrike', name: 'Post trike', kind: 'trike', price: 180, after: 's5', keep: .5, feel: { hopScale: .45, drift: { slip: .24 }, top: 128, pick: .68, turn: 2.5, radius: 15, lean: -.18, wobble: .06 }, from: 'The Old Town post\'s. Nobody\'s written for years', good: 'A locked cabinet: warm and cold things last twice as long', bad: 'Slow, and wide' },
      { id: 'hatch', name: 'Boxy hatchback', kind: 'car', price: 180, after: 's5', fragile: .5, feel: { top: 170, pick: .95, turn: 2.7, radius: 17 }, from: 'Fumi\'s son\'s, from the city', good: 'Soft springs: bumps hurt fragile things half as much. A seat', bad: 'Needs room to turn' },
      { id: 'jinriki', name: 'Rickshaw and runner', kind: 'walk', price: 60, after: 's5', engine: false, feel: { iceGrip: 2, top: 92, pick: .95, turn: 2.6, radius: 8, wobble: .05, bob: .03, cadence: .07, box: [3.6, 3] }, from: 'The last rickshaw on Lantern Row', good: 'A seat, and your feet don\'t mind grass or sand', bad: 'Very slow, and no engine' },
      { id: 'convertible', name: 'Little convertible', kind: 'car', price: 210, after: 'o1', feel: { top: 186, pick: 1.05, turn: 2.7, radius: 16, lean: .1, hold: 7.5 }, from: 'His Lordship\'s. He won\'t be needing it', good: 'Quick, and everyone sees your passenger', bad: 'A tiny boot' },
      { id: 'parcelvan', name: 'Walk-through parcel van', kind: 'van', price: 320, after: 'k3', keep: .5, feel: { hopScale: .45, drift: { slip: .24 }, top: 134, pick: .52, turn: 1.9, radius: 27, lean: .28, box: [7, 5.6] }, from: 'Off the quay, where it sat for years', good: 'The most room of all, and it keeps things warm or cold', bad: 'Slowest with an engine. Huge turns. Poor off the road' },
      { id: 'cafe', name: 'Cafe racer', kind: 'moped', price: 200, after: 'k5', rack: true, feel: { iceGrip: .85, drift: { charge: .48, boost: 1.22 }, top: 214, pick: 1.35, turn: 3, lean: 1.35, hold: 7, snap: 11, on: { g: .55, s: .34, n: .42 } }, from: 'Kuro\'s, from when he was young and loud', good: 'Very quick, and quick off the mark', bad: 'One box, no seat, hopeless on grass' },
      { id: 'rally', name: 'Rally hatchback', kind: 'car', price: 230, after: 'x2', fragile: 1.5, feel: { iceGrip: 1.65, drift: { from: .62, slip: .54, boostFor: .95 }, top: 200, pick: 1.15, turn: 2.9, radius: 16, hold: 3.6, snap: 8, bob: .02, on: { g: .96, s: .77, n: .9 } }, from: 'Ebi\'s nephew\'s, who should know better', good: 'Quick on grass, sand and snow', bad: 'Hard springs: bumps hurt fragile things more' },
      { id: 'keisports', name: 'Kei sports car', kind: 'car', price: 280, after: 'y4', feel: { iceGrip: 2.2, drift: { charge: .5, boost: 1.2 }, top: 236, pick: 1.4, turn: 3.2, radius: 14, hold: 9, snap: 8, lean: .05, on: { g: .55, s: .32, n: .4 } }, from: 'Sumi\'s, and she drives it on the ice', good: 'The fastest thing on the island', bad: 'One box. It hates grass' },
    ],
    mopeds: [
      { id: 'red', price: 0, body: [216, 58, 46], dark: [150, 38, 42] }, { id: 'cream', price: 40, body: [244, 226, 186], dark: [190, 160, 112] }, { id: 'sea', price: 40, body: [64, 176, 156], dark: [38, 118, 112] },
      { id: 'sky', price: 40, body: [84, 160, 226], dark: [50, 104, 170] }, { id: 'mustard', price: 40, body: [240, 186, 56], dark: [182, 128, 34] }, { id: 'plum', price: 40, body: [142, 84, 160], dark: [94, 54, 114] },
      // the old blue, from under the red. after: the job that uncovers it
      { id: 'old', price: 0, after: 'z2', body: [110, 170, 178], dark: [66, 112, 126] },
    ],
    helmets: [
      { id: 'white', price: 0, shell: [248, 240, 220], stripe: [216, 58, 46] }, { id: 'red', price: 25, shell: [216, 58, 46], stripe: [248, 240, 220] }, { id: 'sky', price: 25, shell: [120, 186, 236], stripe: [248, 240, 220] },
      { id: 'pink', price: 25, shell: [244, 150, 176], stripe: [250, 240, 230] }, { id: 'black', price: 25, shell: [52, 50, 62], stripe: [246, 207, 106] }, { id: 'gold', price: 25, shell: [246, 207, 106], stripe: [160, 100, 40] },
    ],
  },
  /* every post box's postmark, in the order of PLAN.boxes (prompts 80 to 83). The picture is assets/postmarks/stamp-<id>.webp, one of the user's
     own, made with ChatGPT; ink: its ink's colour, for the day printed under it */
  postmarks: [
    { id: 'hibariPost', name: 'Hibari Post Office', ink: '#4a6b1d' }, { id: 'hibari', name: 'Hibari', ink: '#4c6d1c' }, { id: 'akagura', name: 'Akagura Farm', ink: '#517320' },
    { id: 'nishi', name: 'Nishi Farm', ink: '#4a711b' }, { id: 'mizuno', name: 'Mizuno', ink: '#567121' }, { id: 'wara', name: 'Wara Hollow', ink: '#597325' },
    { id: 'chaya', name: 'Chaya', ink: '#70631b' }, { id: 'shimizu', name: 'Shimizu Spring', ink: '#766a1d' }, { id: 'inari', name: 'Inari Shrine', ink: '#bf4220' },
    { id: 'hanare', name: 'Hanarejima', ink: '#be4824' }, { id: 'lanternRow', name: 'Lantern Row', ink: '#d94834' }, { id: 'oldTown', name: 'Old Town', ink: '#c64131' },
    { id: 'fishMarket', name: 'Fish Market', ink: '#196f78' }, { id: 'minato', name: 'Minato Harbour', ink: '#227279' }, { id: 'castle', name: 'Castle Hill', ink: '#b43320' },
    { id: 'yukimura', name: 'Yukimura', ink: '#38599b' }, { id: 'matsumi', name: 'Matsumi', ink: '#3a5c9b' }, { id: 'sakura', name: 'Sakura Isle', ink: '#c23a6c' },
    { id: 'kojima', name: 'Kojima', ink: '#247883' }, { id: 'lighthouse', name: 'Lighthouse Isle', ink: '#1c7077' }, { id: 'akabashi', name: 'Akabashi', ink: '#a13b27' },
  ],
  // what can go in the bag. a: how it reads in "Hiro has ...", if not the name in small letters and "for you". size: the boxes it takes, as [along, across]:
  // [1, 1] is small, [2, 1] long, [3, 1] very long and [2, 2] big. Long things can be turned. slots: 0 for what takes no box at all, and 5 for what's
  // always tied on top. meter: fragile, warm or cold. bulky: slows you down on a rack. load: what it looks like tied on top. puppy: walks behind you
  parcels: {
    letter: { name: 'Letter', a: 'a letter for you', icon: 'letter', size: [1, 1] },
    tofu: { name: 'Tofu', icon: 'tofu', size: [1, 1], meter: 'fragile' },
    rice: { name: 'Rice flour', icon: 'sack', size: [2, 1], bulky: true },
    bread: { name: 'Hot melon bread', icon: 'bread', size: [1, 1], meter: 'warm' },
    puppy: { name: 'Mochi', a: 'a favour to ask', icon: 'puppy', slots: 0, puppy: true },
    tin: { name: 'Tea powder', icon: 'tin', size: [1, 1], meter: 'fragile' },
    chest: { name: 'Tea chest', a: 'a tea chest for you', icon: 'chest', size: [2, 2], bulky: true, load: 'chestLoad' },
    ice: { name: 'Shaved ice', icon: 'ice', size: [1, 1], meter: 'cold' },
    board: { name: 'Shogi board', a: 'a shogi board for you', icon: 'board', size: [2, 2], meter: 'fragile', load: 'boardLoad' },
    paint: { name: 'Vermilion paint', icon: 'paint', size: [2, 2], bulky: true, load: 'paintLoad' },
    fish: { name: 'Fish on ice', icon: 'fish', size: [1, 1], meter: 'cold' },
    fishBox: { name: 'A box of fish', a: 'a whole box of fish for you', icon: 'fish', size: [2, 2], meter: 'cold', load: 'fishLoad' },
    ink: { name: 'Ink', icon: 'ink', size: [1, 1], meter: 'fragile' },
    paper: { name: 'Lantern paper', icon: 'paper', size: [3, 1], bulky: true, load: 'paperLoad' },
    soup: { name: 'Hot noodles', icon: 'soup', size: [1, 1], meter: 'warm' },
    branch: { name: 'Blossom branch', a: 'a blossom branch for you', icon: 'branch', size: [2, 1], meter: 'fragile', load: 'branchLoad' },
    breads: { name: 'Bread for forty', a: 'bread for forty people', icon: 'bread', size: [2, 1], meter: 'warm', load: 'breadLoad' },
    oil: { name: 'Lamp oil', a: 'a drum of lamp oil for you', icon: 'oil', size: [2, 2], bulky: true, load: 'oilLoad' },
    bottle: { name: 'Message in a bottle', a: 'a message in a bottle for you', icon: 'bottle', size: [1, 1], meter: 'fragile' },
    bigLantern: { name: 'Lantern five hundred', a: 'lantern five hundred for you', icon: 'lantern', size: [2, 2], meter: 'fragile', load: 'lanternLoad' },
    potato: { name: 'Hot sweet potato', a: 'a hot sweet potato for you', icon: 'potato', size: [1, 1], meter: 'warm' },
    teaset: { name: 'Chiyo\'s tea set', a: 'Chiyo\'s tea set for you', icon: 'teaset', size: [2, 1], meter: 'fragile', load: 'teaLoad' },
    keys: { name: 'Digger keys', a: 'the digger keys for you', icon: 'keys', size: [1, 1] },
    blueLetter: { name: 'The blue letter', icon: 'blue', slots: 0, colour: '#6aa8ff' },
    passenger: { name: 'A passenger', a: 'a passenger for you', icon: 'hinata', slots: 0, passenger: true },
    everyLetter: { name: 'Every letter on the island', icon: 'mailsack', slots: 5, bulky: true, load: 'mailSack' },
    // for the favours (0.282v)
    postcard: { name: 'Postcard', a: 'a postcard to fill', icon: 'page', slots: 0 },
    flask: { name: 'A flask of hot soup', icon: 'soup', size: [1, 1], meter: 'warm' },
    umbrella: { name: 'Umbrella', icon: 'umbrella', size: [2, 1] },
    pouch: { name: 'Station mail pouch', icon: 'mailsack', size: [1, 1] },
    seaParcel: { name: 'A parcel for over the water', icon: 'box', size: [1, 1] },
    liftHaru: { name: 'Granny Haru', a: 'a passenger for you', icon: 'hinata', slots: 0, passenger: true },
    liftKenta: { name: 'Kenta', a: 'a passenger for you', icon: 'kid', slots: 0, passenger: true },
  },
  /* Everyone in the first region. lines: what they say as you ride past. after: what they say instead, once that job is done (the last
     one in the list that's done wins). voice: how high they talk. Where they stand is in assets/plan.js. */
  /* Island works (0.283v): what coins can build, for good, bought from the Island works list in Genzo's shed. after: the job that puts it
     on the list. kind: 'rack', a stand where E lets you change what you ride, as in the shed (where it stands is in PLAN.racks), or
     'kit', something on whatever you ride (its numbers are in tuning). The plan's two new bridges aren't here: see design/shortcuts.md */
  upgrades: [
    { id: 'rackChaya', kind: 'rack', price: 120, after: 'c2', name: 'A vehicle rack at Chaya', note: 'Change what you ride in the Tea Hills, without going back to the shed.' },
    { id: 'rackOldtown', kind: 'rack', price: 160, after: 's5', name: 'A vehicle rack in Old Town', note: 'Change what you ride in the city.' },
    { id: 'rackIsles', kind: 'rack', price: 150, after: 'x2', name: 'A vehicle rack on Sakura Isle', note: 'Change what you ride out on the isles.' },
    { id: 'rackYukimura', kind: 'rack', price: 200, after: 'y1', name: 'A vehicle rack at Yukimura', note: 'Change what you ride up in the White Hills.' },
    { id: 'upgradeExpressBell', kind: 'kit', price: 140, after: 'b5', name: 'The express bell', note: 'Your horn carries further, and cars keep out of the way for longer.' },
    { id: 'upgradeInsulatedBox', kind: 'kit', price: 150, after: 's3', name: 'An insulated box', note: 'Warm and cold things last a third longer.' },
    { id: 'upgradeShockSprings', kind: 'kit', price: 180, after: 's5', name: 'Shock springs', note: 'A bump does less harm to fragile and registered post.' },
  ],
  // how each person's voice sounds as their words are typed out (0.278v): six kinds, made in src/systems/audio.js (blip). Anyone not
  // listed goes by how high their voice is: low is gruff, very high is a child's, the rest are warm
  voices: {
    gruff: ['ren', 'tetsu', 'uo', 'kuro', 'nagi', 'nagiPort', 'goro'],
    elder: ['genzo', 'hinata', 'haru', 'chiyo', 'kichi', 'tono'],
    warm: ['mio', 'aya', 'yuki', 'okami'],
    bright: ['pip', 'hiro', 'akari', 'sorry'],
    child: ['kenta'],
    dog: ['mochi'],
  },
  /* Whose paper each letter's written on (0.278v), for the card that shows it: src/post-ui.js (paperOf) and src/ui.css (.paper-...).
     byJob: these letters, whoever they say they're from (every one of Genzo's forgeries is in his own blue-black hand, with his looped g).
     byWriter: any other letter from somebody whose name starts like this. seal: the ones with His Lordship's seal on */
  papers: {
    byJob: { genzo: ['a4', 'c4', 'f3', 'k1', 'o1', 'x2', 'y7'], crayon: ['a3', 'b7', 'f2', 'l4', 'v3', 'v12'], uo: ['m3', 'l1'], mio: ['b6', 'n2'], shaky: ['y5'], ruled: ['y6', 'j3'], paw: ['y8', 'y11'], soup: ['i5'] },
    byWriter: { formal: ['Chiyo', 'Okami', 'Momo'], urgent: ['Hiro', 'Akari'] },
    seal: ['o1', 'y7'],
  },
  people: {
    genzo: { name: 'Genzo', voice: 150, lines: ['Knock knock. No? My knees agree.', 'Saving up? Good. Money\'s like knees. Use it while you\'ve got it.'], after: { a3: ['A letter to a scarecrow. Forty years, and that\'s a first.'], c4: ['Who, me? I can\'t even spell scarecrow.'], c2: ['Trees gone? About time. Off you go.'], f3: ['A fox, now? Don\'t look at me.', 'I can\'t even spell... fox. Is that right? Fox?'], s4: ['Shogi? Never heard of it.', 'Terrible game. Always keep your bishop at home.'], x1: ['I don\'t know why you\'re looking at me like that.', 'They\'d never have done it on their own. Not that I\'d know.', 'Biscuit pulls left. Steer right. Life advice.'], l4: ['That boy wrote it himself? ...Terrible hand. Good.', 'Nobody helped him. I want that understood.'], y3: ['My knees are fine. They\'ve retired. It\'s a private matter.', '...Is it still hot? I\'m only asking.'], y7: ['He\'s a very busy man, His Lordship. I don\'t know what you\'re looking at.'], z1: ['Don\'t say anything. She\'ll hear.', 'Forty years. She hasn\'t changed. She\'s worse.'], z2: ['I\'m reading. Go away. Come back later.', 'Biscuit pulls left. You\'ll get used to it. I did.'] } },
    ren: { name: 'Ren', voice: 120, lines: ['...', 'Nice day.', 'Hm.'], after: { b2: ['A cedar down, on the bridge. Nobody asked me to move it.', '...Forty-two. Hm.'], c2: ['...Hm.', '...Good bread.'], s2: ['...Bridge. Hm.', '...Got a cedar lying about.'], s3: ['...Forty-three.', '...She counted. Hm.'], h1: ['...Hinata. ...Hm.', '...Forty years. I counted.'] } },
    aya: { name: 'Aya', voice: 260, lines: ['Thirty-nine, forty... wait.', 'Forty-one... did that one count?', 'Big ones count as two.'], after: { c3: ['He counted. From the HILL.', 'Forty-three. I checked. Twice.'], f1: ['"Has a reason," it said. WHAT reason?', 'It was for a friend. Forty-one...'], s3: ['Forty-three planks. FORTY-THREE. Did you hear?', 'He counted those too. From the HILL.'], h1: ['Two on one moped. That counts as two.'] } },
    hiro: { name: 'Hiro', voice: 190, emote: 'bread', lines: ['Closed. Everything is closed. Also my heart.'], after: { a1: ['Smell that? That is HOPE.', 'I wept over a loaf today.'], c1: ['Rice flour! Who knew! She knew!', 'Melon bread! Two for one! No! Full price!'], e1: ['GREEN! Green bread! I am a genius or a criminal!', 'It tastes like a hillside. I wept.'], m1: ['Fish in bread. Why did nobody think of this?', 'She wrote first, you know. Mio. "Bread is not better than rice." I keep it in the flour.'], h1: ['HER! On the BACK of it! I am weeping on the bread!'] } },
    mio: { name: 'Mio', voice: 230, lines: ['The wheel stopped. Lovely breeze, though.', 'The wind says hello.'], after: { b1: ['Lovely breeze.', 'Hear that? The wheel. I missed that.'], c1: ['Did he cry? He cried, didn\'t he.'], k4: ['The wheel can do paper. Lovely breeze.', 'He wrote first, you know. Hiro. I never wrote to him. I wouldn\'t.'], h1: ['Lovely breeze. Lovely, lovely breeze.'] } },
    tetsu: { name: 'Old Tetsu', voice: 110, lines: ['In my day, the post was slower. And we liked it.'], after: { b3: ['A man can do a lot with one tofu.', 'That tractor? It\'s resting. I\'ll move it when I\'m good and ready.'], b5: ['She brought her own cushion. Typical.', 'So I had the tractor towed. Not because she said.'], h1: ['In my day she rode that thing into my fence. And we liked it.'] } },
    haru: { name: 'Granny Haru', voice: 280, lines: ['Lovely horn, dear.', 'Nobody writes. Nobody visits. Lovely weather.'], after: { b5: ['He talks too much. Don\'t tell him I said so.', 'I told him to move that tractor. Since harvest, it\'s been on that bridge!'], h1: ['Hinata! Look at you! Still terrible on a corner, dear.'] } },
    kenta: { name: 'Kenta', voice: 330, lines: ['Do scarecrows get cold?', 'I wrote to a scarecrow. It\'s a secret.'], after: { c4: ['He wrote BACK! I told EVERYONE!'], f3: ['The FOX wrote back! He knows about the DUCKS!', 'Nobody believes me. EVERYBODY believes me.'], h1: ['Who\'s THAT? Is she a scarecrow? Can I write to her?'] } },
    scarecrow: { name: '', voice: 0, lines: [] },
    sorry: { name: 'Road crew', voice: 170, lines: ['So sorry! So, so sorry! That tree came down in spring.', 'Somebody should write to Ren. Nobody writes.'], after: { b2: ['Ren knows? Then why is it still here? So sorry!'] } },
    // the White Hills
    yuki: { name: 'Yuki', voice: 200, lines: ['The plough? It\'s warming up.', 'I only go out when I\'m asked. Nobody\'s asked. Nobody writes.'], after: { y1: ['A whole winter\'s snow. It went like butter.', 'I\'ve had a nice rest. Now I\'ve had a nice plough.'] } },
    okami: { name: 'Okami', voice: 250, lines: ['It is very peaceful.', 'We have no guests. It is very peaceful. I may scream.'], after: { y2: ['A guest! Wipe your feet. No. Wipe them again.', 'The water\'s hot. It\'s a hot spring. It\'s always hot. Nobody comes.'], y3: ['Did he get it? Is he coming? Of course he isn\'t.', 'Forty years I\'ve been telling that man about his knees.'], y10: ['Chiyo\'s own set. She says my tea is a disgrace. It\'s lovely to hear from her.'] } },
    sumi: { name: 'Sumi', voice: 290, lines: ['Best sweet potato on the island. Ride fast. It cools.', 'He\'s out on the ice. He says he\'s fishing.'], after: { y4: ['Did he eat it? Did he say anything? He won\'t have said anything.'], y5: ['Three years. He could have just walked in.', 'He sits there now. Same face. Warmer.'] , y13: ['Did he eat it? He ate it. Course he ate it.'] } },
    tomo: { name: 'Tomo', voice: 120, lines: ['Shh. Fish.', 'Three years. Not one bite. I think that\'s what I like about it.'], after: { y4: ['One of my hands remembers being a hand.'], y5: ['It\'s warm here. Don\'t tell her I said so.', 'No fish. Better potato.'] } },
    kaze: { name: 'Kaze', voice: 160, lines: ['Report: nothing to report.', 'Eleven hundred reports I\'ve sent. I expect they\'re on his desk.'], after: { y6: ['Report sent. That\'s one thousand, one hundred and nine.', 'Did you see anything on the way up? Anything at all? I\'ll need it in writing.'], y7: ['He READ them. Every one! "Well watched." I\'ll have that on my tower.', 'Report: something good happened. I don\'t have a form for it.'] , y13: ['Report: one potato, eaten. Every bit. Nothing further to report.'] } },
    // prompt 19: somebody for the places with nothing to do
    uki: { name: 'Uki', voice: 200, lines: ['Shh. They\'re thinking about it.', 'Forty years on this jetty. I\'ve caught every fish in the lake. Most of them twice.'], after: { b6: ['Lovely breeze, she says. Ha. She always says that.', 'I\'ll go down on Sunday. On the little train.'] } },
    ine: { name: 'Granny Ine', voice: 270, lines: ['Nobody comes out this far. The goat\'s glad of the company.', 'The goat ate the last letter I got. In 1998.'], after: { b7: ['It\'s on the wall now. Out of reach of the goat.', 'A scarecrow. Well, well.'] } },
    kama: { name: 'Kama', voice: 140, lines: ['Bath\'s hot. Nobody comes. Bath\'s still hot.', 'Forty years I\'ve stoked that boiler. It\'s the only thing round here that listens.'], after: { i5: ['Six o\'clock. Soup. I\'ve ironed a towel.', 'He says my smoke has a lovely smell. Nobody\'s ever said that.'] } },
    ume: { name: 'Ume', voice: 240, lines: ['Hold this. I\'m going under.', 'Seventy-one, and I can still hold my breath longer than the harbour master can hold his tongue.'], after: { m3: ['Urchins tomorrow. Lots. She\'ll still shout.', 'She worries. Nobody\'s worried about me in years. Lovely.'] } },
    mitsu: { name: 'Mitsu', voice: 260, lines: ['I fed one cat. ONE. Three years ago.', 'There are rocks on my bridge, a digger on my island, and nobody to drive it.'], after: { y9: ['They\'ve stopped looking at the fish. Now they\'re all looking at me.', 'Yes, that one bites. They all bite. They\'re lovely.'], y12: ['It\'s parked by the road. They know where it is now.', 'Yes, that one bites. They all bite. They\'re lovely.'] } },
    rockcrew: { name: 'Road crew', voice: 170, lines: ['So sorry! Rocks on the bridge. We\'d clear them, but the digger\'s on the other side.', 'We only came over for lunch. So sorry. The typhoon brought it all down behind us.'], after: { y11: ['So sorry! We\'ve still got the keys.'], y12: ['So sorry! It\'s clear! I don\'t know what to do with my hands!', 'She drives it better than we do. So sorry.'] } },
    hinata: { name: 'Hinata', voice: 190, lines: ['The shrine\'s closed. The mountain\'s open. Mind the step.', 'Post? Up here? I don\'t get post. Who taught you to take a corner like that?', 'Forty years I\'ve swept this step. It snows. I sweep. It\'s a good arrangement.'], after: { h1: ['That\'s not how you take a corner. ...Yes, it is. Do it again.', 'That sticker on the back of your helmet. Who do you think put it there?', 'Whose lanterns are these? Who told them to... Oh, that stupid man.', 'You\'ve got your mother\'s ears. Don\'t tell her I said so.', 'He kept this thing running for forty years. With those knees.', 'Is that the sea? I\'d forgotten it does that.', 'An hour\'s ride. Forty years. Look how short it is.'], z1: ['Don\'t look at me. Look at the back of your helmet.', 'Don\'t look at me. Look at the road.', 'He talks too much. He always did. In writing.'], z2: ['He\'s still reading. He\'ll be reading till spring.', 'That red was his idea. There\'s a good blue under it. Ask at the shed.'] } },
    // the isles
    sato: { name: 'Mr Sato', voice: 150, lines: ['That\'s Momo\'s garden. She told me not to come back until I was asked. So I locked the gate, and kept the key.', 'I taught everyone on this island to write. Nobody writes to me.'], after: { j1: ['I taught them all, you know. Genzo had the best hand in the class.', 'Anybody\'s hand, in fact. I had to speak to him about it.'] } },
    momo: { name: 'Momo', voice: 250, lines: ['Three springs this blossom has come out, with nobody to see it. He knows where I am.', 'I planted every tree on this island. I won\'t say who for.'], after: { j1: ['He came. With forty people and a blanket. Typical.', 'Fifty metres. Three years. Men.'] } },
    shio: { name: 'Old Shio', voice: 130, lines: ['Mind the gear. It\'s only the bridge. Nobody comes over.', 'Nobody buys fish, so the boats stay in, and all this has to go somewhere.'], after: { l1: ['The boats are out! Listen to that. Gulls.'] } },
    ebi: { name: 'Ebi', voice: 170, lines: ['My boat was stolen. In the typhoon. Very suspicious.', 'Never found it. Looked everywhere. Well, I looked in the shed.'], after: { l2: ['Two boats, now. One of them has a bridge dent.'] } },
    nami: { name: 'Nami', voice: 380, lines: ['Nobody ever writes back. That\'s all right. I\'ll send another.', 'Is anyone there? That\'s what I put. Is anyone there?'], after: { l4: ['He wrote BACK. A real one! He can\'t spell anything!', 'I\'m telling the whole island. That\'s eleven people.'] } },
    teru: { name: 'Teru', voice: 240, lines: ['Evening, lamp. No. Still nothing.', 'Three years I\'ve been polishing a dark light.'], after: { l5: ['It wants a new glass. Of course it does.'], l6: ['Wait for dark. You\'ll want to see this.', 'Evening, lamp. Yes. Very good.'] } },
    // Old Town and the harbour
    kuro: { name: 'Kuro', voice: 130, lines: ['Ink. I sell ink. That\'s all I do.', 'I don\'t gossip. I sell ink.'], after: { g1: ['Blue-black. Mine. I\'ll say no more.', 'Forty years, and one customer for that bottle. I\'ll say no more.'], k2: ['"The Committee." There is no committee. I\'d know. I\'ll say no more.'], x1: ['Did you ask him how he spells scarecrow?'], x2: ['"You talk too much." Hm.'], z1: ['I\'ll say no more.', '...I told everyone.'] } },
    akari: { name: 'Akari', voice: 310, lines: ['Nobody\'s ordered a lantern in three years. I make them anyway.', 'Is it dark yet? I could do with it being dark.'], after: { k1: ['Five hundred lanterns! By summer! Who IS this Committee?', 'Has anyone seen my paste?'], k5: ['Paper! Four hundred and eighty to go. I have not slept.', 'I asked to see the Committee. There\'s no address.'], w1: ['Four hundred and twelve to go. I can see sounds.'], x2: ['Five hundred! Five hundred lanterns! Now what?'], h1: ['Light them! Light them ALL! Who\'s lighting them? Is it me?'], z2: ['There was never a Committee, was there? I know. Don\'t tell anyone.'] } },
    goro: { name: 'Goro', voice: 120, lines: ['Soup waits for no one.', 'Nobody comes out at night any more. More soup for me.'], after: { i1: ['A festival! I\'ll need ALL the soup.', 'Soup waits for no one. Especially not you.'] } },
    uo: { name: 'Madam Uo', voice: 210, emote: 'fish', lines: ['FISH! Nobody wants fish! Lovely FISH!', 'I shout because I care. FISH!'], after: { m1: ['Fish in BREAD! I\'ve told everyone! FISH!'], i3: ['Fish on a stick! For the festival! FISH!'] } },
    // Captain Nagi again, at Hibari Port in the first chapter, trying his engine (prompt 22). He goes back to Minato after his lap of the bay
    nagiPort: { name: 'Captain Nagi', voice: 140, lines: ['Engine\'s warm. Passengers: none. Practice: plenty.', 'Eleven years I\'ve waited for a spanner. Flat calm, though.'], after: { a4: ['Step onto the pier when you\'re ready. I won\'t charge. I wouldn\'t know how.'] } },
    nagi: { name: 'Captain Nagi', voice: 140, lines: ['Flat calm. Light airs. No passengers.', 'The ferry is resting. I am also resting.'], after: { i2: ['Passengers! Light airs, rising. I\'ll need to paint the boat.'], n2: ['"Not next to her." "Next to him, if he isn\'t looking." Flat calm. Good sailing.'] } },
    tono: { name: 'Old Tono', voice: 110, lines: ['The castle is closed. By order of the Lord.', 'His Lordship is away. He has been away for some time.'], after: { m2: ['His Lordship\'s fish is on his table. It is a very good table.'], o1: ['He says I have done well. Forty years! I shall have it framed.', 'The gates are open. By order of the Lord.'], i4: ['I have set out a chair for His Lordship. He may come. He may not come.'], x1: ['His Lordship has lovely handwriting. A little like the postmaster\'s.'], z2: ['The gates are open. By order of the Lord.', 'He may come. He may not come. It is a very good chair.'] } },
    towcrew: { name: 'Road crew', voice: 170, lines: ['So sorry! That\'s Old Tetsu\'s tractor. It broke down at harvest. He says it\'s resting.', 'We can\'t tow it till he asks. So sorry. He won\'t ask.'], after: { b5: ['He asked! We\'ve towed it! So sorry! I don\'t know why I\'m sorry!'] } },
    paintcrew: { name: 'Road crew', voice: 170, lines: ['So sorry! The bridge is closed for painting.', 'We ran out of red in the spring. We sent for more. So sorry. Nothing\'s come.'], after: { s5: ['So sorry! It\'s dry! Go on! So sorry about the colour!', 'The new road\'s open too! So sorry it took so long!'] } },
    // at the barrier on the new expressway, until the Akabashi Bridge is done
    roadcrew: { name: 'Road crew', voice: 190, lines: ['So sorry! The new road isn\'t open yet.', 'We open it when the big bridge is finished. The big bridge isn\'t finished. So sorry.', 'It\'s the red. We ran out of red. So sorry. It\'s all one job.'] },
    mochi: { name: 'Mochi', voice: 420, lines: ['wan.', 'wan!'] },
    // the Tea Hills
    chiyo: { name: 'Chiyo', voice: 300, lines: ['Closed. Three years. Nobody writes, nobody orders.', 'Sit. No. Not there.'], after: { d1: ['In BREAD. He wants it in BREAD.', 'Sit. Drink. Say nothing. You\'re doing it wrong.'], e3: ['Thirty-one years of shogi by post, with that priest. One move a letter.', 'He wrote first. "You play like a goat." I have it somewhere.'], s1: ['You ride like somebody. It\'ll come to me.', 'Thirty-one years, and he hasn\'t beaten me once.'], s3: ['A bridge. Hm. I could walk over there. I won\'t.', 'You ride like somebody. It\'s on the tip of my tongue.'], s4: ['Fumi has the tea house. I told her not to touch anything.'], h1: ['HINATA. That\'s who! You ride like HINATA!', 'Forty years it\'s been on the tip of my tongue. She owes me for a teapot.'] } },
    fumi: { name: 'Fumi', voice: 240, lines: ['Nobody picks for nobody. Lovely hill, though.', 'Two leaves and a bud. I say it in my sleep.'], after: { e2: ['Two leaves and a bud! TWO! Can you count?', 'Sister! That is THREE!'], e5: ['Cold tea? No. Cold ice. Hot sisters.', 'Two leaves and a bud. Two bites and a rest.'] } },
    nao: { name: 'Nao', voice: 340, lines: ['I was going to be a pilot.', 'The stall? It\'s resting.'], after: { e4: ['It melts. That\'s the whole business.', 'Pilots don\'t sell ice. Pilots don\'t get thanked, either.'], e5: ['They paid in COINS. Real ones!', 'I might stay. A year. Two. Then pilot.'] } },
    // Inari Hill
    kichi: { name: 'Priest Kichi', voice: 170, lines: ['Today\'s fortune: great misfortune. Yesterday\'s, too.', 'Forty years I\'ve drawn the slips. I\'m starting to take it personally.'], after: { d2: ['A customer! Sana! An actual customer!', 'Today\'s fortune? Don\'t ask.'], s1: ['Thirty-one years of shogi by post. She wrote first. "You pray like a goat."', 'Never won. Never lost, either. Strange game.'], s3: ['Today\'s fortune: great misfortune. But look at that bridge!'], s4: ['Today\'s fortune: great misfortune. I have never been happier.'], h1: ['Today\'s fortune: great misfortune. For Genzo. Ha!'] } },
    sana: { name: 'Sana', voice: 280, lines: ['He feeds the foxes. They\'re stone.', 'Fortunes are a coin. They\'re all bad. He writes them.'], after: { d2: ['Fortunes are a coin. I\'ve started writing them myself.', 'He drew "great misfortune" again. I\'ve stopped putting the others in.'], s3: ['Thirty-one years. They could have just walked.', '...There was no bridge. Fine. They could have swum.'] } },
    fox: { name: '', voice: 0, lines: [] },
    crew: { name: 'Road crew', voice: 170, lines: ['So sorry! That bridge came down thirty-one years ago.', 'We\'re looking into it. So sorry!'], after: { s2: ['Ren? Ren knows? So sorry! That\'s wonderful!'], s3: ['So sorry! Nothing to be sorry about. I don\'t know what to do.'] } },
  },
  // what people in the street say. The last line of the list whose job is done gets picked from, so it changes as a place wakes up
  crowdLines: {
    hibari: [[null, ['Is that the new post?', 'The bakery? Three years shut.', 'Quiet round here.']], ['a1', ['The bakery\'s open! The BAKERY!', 'Have you smelled it? Go and smell it.']], ['c1', ['Melon bread! Rice flour! What a time.', 'Did you see the banners?', 'I\'ve had four. Don\'t tell anyone.']], ['e1', ['GREEN melon bread. I\'ve had six.', 'Is it meant to be green?', 'Hiro cried on this one. You can taste it.']]],
    mizuno: [['b1', ['The wheel\'s turning!', 'Mio\'s singing. Badly.', 'Good to hear the water again.']]],
    wara: [['b3', ['Tetsu came out of his house!', 'First time since spring.', 'Is that a lantern?']]],
    farm: [['b4', ['Lost count again, has she?', 'Lovely ducks. So many. Probably.']]],
    plains: [['c4', ['Have you seen the kites?', 'Good hat weather.', 'The scarecrow writes letters now. Don\'t ask.']]],
    chaya: [['d1', ['The tea house is open! Chiyo shouted at me!', 'She said I hold my cup wrong. I was so happy.', 'Three years I\'ve been drinking hot water.']], ['e3', ['First flush! Smell that.', 'Have you tried it in bread? Don\'t.', 'Chiyo smiled. I saw it. Nobody believes me.']]],
    rows: [['e2', ['Two leaves and a bud.', 'My back. My BACK. Lovely day.', 'That\'s three. Put it back.']]],
    spring: [['e5', ['Ice! In summer! What a time.', 'It\'s all melted. I\'ll have another.', 'Nao says she\'ll be a pilot. We all said things.']]],
    inari: [['d2', ['I got "great misfortune". Everyone gets "great misfortune".', 'The foxes have new bibs! Who ties them?', 'Forty years a priest, and he\'s never had a good day.']]],
    onsen: [['y2', ['It\'s hot! It\'s actually hot!', 'Three years I\'ve had cold feet. Just the feet.', 'She told me to wipe them twice.']]],
    matsumi: [['y4', ['Have you tried the potato? Try the potato.', 'Is he still out on the ice?', 'It was peaceful. It\'s better now.']], ['y5', ['He came home! He said four words!', 'Two potatoes, please. One for the ice. He misses it.']]],
    cats: [['y9', ['Mind the cats.', 'That\'s not your cat. It\'s got you now, though.', 'There were eleven. There are more now.']]],
    homecoming: [['h1', ['Is that HINATA?', 'She\'s on the BACK of it!', 'Forty years! Tell him! Somebody tell him!', 'Light the lanterns! Go on!', 'You ride like her. I said so. I SAID.', 'She\'s going to kill him. I\'m so happy.']]],
    festival: [['z1', ['Who\'s on the Committee? Nobody knows! Isn\'t it lovely?', 'I\'ve brought my own chair.', 'Did you write to him? I wrote to him. Don\'t tell anyone.', 'I always knew. Nobody else knows. Just me.', 'I always knew. I\'ve never told a soul.', 'Five hundred lanterns! I counted. Big ones count as two.']]],
    picnic: [[null, ['It\'s locked. It\'s been locked since they fell out.', 'He\'s got the key. He won\'t use it.', 'You can see the blossom from here. That\'s as close as anybody gets.']], ['j1', ['She wrote! He\'s still crying.', 'Three years, and it was only over there.', 'See me after class, he said. I\'m seventy.']]],
    koji: [['l1', ['Boats out! Did you see?', 'Fish! Who wants fish? Everybody wants fish!', 'She shouted so loud, I heard it from here.']]],
    light: [['l6', ['Wait till it\'s dark. You can see it from the castle.', 'He says good evening to it. Every night.', 'The boats have been asking.']]],
    lantern: [['k1', ['Lanterns! Is it a festival? Who said?', 'The Committee says. Who\'s on the Committee?', 'I heard it\'s five hundred.']], ['i1', ['There\'s going to be a festival!', 'I\'m bringing my own chair.', 'Are you coming? Everyone\'s coming.']]],
    market: [['m1', ['FISH! Sorry. It\'s catching.', 'Fish in bread. I\'ve heard it all now.', 'She shouted at me. I bought four.']]],
    castle: [['o1', ['The gates are open! By order of the Lord!', 'Has anyone actually seen the Lord?', 'I\'ve never been in here. It\'s lovely. Don\'t touch anything.']]],
    quay: [['i2', ['The ferry! Is that the ferry?', 'He\'s painting it. He\'s painting it the same colour.', 'One ticket. Next to nobody.']]],
    hanare: [['s3', ['Thirty-one years! I\'ve got a cousin over there!', 'I went across and came back. Just to do it.', 'You can see both hills from the middle.']]],
  },
  /* The jobs of the first region, in the order the story wants them.
     source: 'box' means it waits in the post boxes. A person's id means they hand it to you when you ride into their ring.
     needs: jobs that must be done first. until: a job that closes this one, if it hasn't been taken by then. to: who it's for. address: what the bag says.
     extra: seconds on top of what the road takes, for something that's slower than the road makes it look.
     read: the letter itself, for anyone nosy. give: what they say handing it over. thanks: what they say when it arrives. hurt: the same,
     if it lost its care stamp. What changes in the world when each one is done is in assets/plan.js, under the same id. */
  jobs: [
    { id: 'a1', parcel: 'letter', source: 'box', needs: [], from: 'Mio', to: 'hiro', address: 'Hiro. The shut-up bakery in Hibari.', read: ['Hiro. Bread is not better than rice. Rice is not better than bread.', 'The wheel has stopped anyway.', 'Mio'],
      thanks: ['A letter? From MIO? Three years late! THREE YEARS!', { text: 'I must read it. I must weep. I must open the shop. In that order.', choices: [{ label: 'Take your time.', reply: 'Time! I have had three YEARS of time!' }, { label: 'Open the shop first?', reply: 'No! The weeping is *LOAD-BEARING*!', expr: 'grumpy' }] }] },
    { id: 'a2', parcel: 'letter', source: 'box', needs: [], from: 'Ren', to: 'aya', address: 'Aya. The duck pond, past the white barn.', read: ['Aya.', '(forty lines crossed out)', 'Nice ducks.', 'Ren'],
      thanks: ['Forty-one, forty-two... oh! Post!', 'From Ren? "Nice ducks." Now I\'ve lost count.'] },
    { id: 'a3', parcel: 'letter', source: 'box', needs: [], from: 'Kenta, age 6', to: 'scarecrow', address: 'The scarecrow. In the rice, off the plains lane.', read: ['Dear Mr Scarecrow.', 'You stand out there all day. Are you lonely?', 'From Kenta, age 6, Hibari'],
      thanks: ['You tuck it into his coat. He seems pleased.', 'A crow lands on his arm and reads it too.'] },
    { id: 'b1', parcel: 'letter', source: 'box', needs: ['a1', 'b5'], from: 'Hiro', to: 'mio', address: 'Mio. The watermill at Mizuno.', read: ['Mio! I said rice flour was for dumplings. DUMPLINGS!', 'I have eaten nothing but regret. Also I am out of flour.', 'Hiro'],
      thanks: ['He said sorry? In writing? The wind did say he might.', 'I\'ll set the wheel going. The first sacks are for him.', 'The train goes back the way you came. Lovely ride.'] },
    // the first ride on the ferry (prompt 22): Genzo's letter to Captain Nagi, who's brought his ferry round to Hibari Port to try the engine,
    // and gives you a lap of the bay for it. The ferry still rests after, till it has real passengers (n2)
    { id: 'a4', parcel: 'letter', source: 'genzo', needs: ['b1'], until: 's5', from: 'Genzo', to: 'nagiPort', address: 'Captain Nagi. Hibari Port, at the end of the lane past the bakery. He\'s trying his engine.', note: 'Genzo\'s own hand, with funny looping g\'s. It\'s signed "The post office".', read: ['Nagi. Your engine parts came.', 'Eleven years ago. They\'ve been in my shed. Sorry.', 'The post office'],
      give: ['One for Captain Nagi. He\'s brought his ferry round to Hibari Port to try the engine.', 'If he offers you a ride, take it. He hasn\'t had anyone aboard in years.'],
      thanks: ['My parts! Eleven years in a shed. Flat calm, light airs, and no excuses left.', 'First passenger in years. Hold on to your hat. Step onto the pier when you\'re ready.'] },
    { id: 'b2', parcel: 'letter', source: 'box', needs: ['a2', 'b5'], from: 'Aya', to: 'ren', address: 'Ren. The log cabin above the falls.', read: ['Ren. There are forty-two.', 'It\'s only about the ducks.', 'Aya'],
      thanks: ['...', '...Forty-two. Hm. ...Thanks.'] },
    { id: 'b3', parcel: 'tofu', source: 'hiro', needs: ['a1'], from: 'Hiro', to: 'tetsu', address: 'Old Tetsu. The thatched house at Wara Hollow.',
      give: ['Tofu! Gently! This tofu has dreams!', 'For Old Tetsu at Wara Hollow. I don\'t make it. I merely respect it.'],
      thanks: ['Not a crack! Did you ride, or did you float?'], hurt: ['It\'s more of a paste now. I\'ll bring a spoon.'] },
    { id: 'b4', parcel: 'puppy', source: 'aya', needs: ['a2'], from: 'Aya', to: 'aya', address: 'Find Mochi. Last seen in the hay at Wara Hollow. Bring him to Aya.',
      give: ['Forty-one... Mochi? Where\'s Mochi?', 'He went after the hay at Wara Hollow. He only follows slow riders.'],
      thanks: ['Mochi! Forty-three! I knew there were forty-three.', '...Mochi isn\'t a duck, is he.'] },
    { id: 'b5', parcel: 'letter', source: 'box', needs: ['b3'], from: 'Old Tetsu', to: 'haru', address: 'Granny Haru. The red roof in Hibari, by the well.', read: ['Haru. I have a spare bench and nobody to argue with.', 'You still owe me an apology from before the bridge was built.', 'Tetsu'],
      thanks: ['That old fool. "Spare bench", he says.', 'Tell him I\'m bringing my own cushion.'] },
    // prompt 19: Kagami Lake had nobody at it. Mio's wheel turns again, and she writes to her old friend up on the jetty
    { id: 'b6', parcel: 'letter', source: 'mio', needs: ['b1'], from: 'Mio', to: 'uki', address: 'Uki. The old jetty on Kagami Lake, at the end of the red line. She\'ll be at the end of it.', note: 'Flour on one corner, and it smells of the mill. It\'s really hers.', read: ['Uki. The wheel turns again.', 'Lovely breeze. Come down and hear it.', 'Mio'],
      give: ['One for Uki, up at Kagami Lake. The red line goes right there.', 'She fishes off the old jetty. She puts them all back.'],
      thanks: ['The wheel? After all this time? I\'ll come down. I\'ll bring a fish.', 'I\'ll put it back after. They know me.'] },
    { id: 'c1', parcel: 'rice', source: 'mio', needs: ['b1'], from: 'Mio', to: 'hiro', address: 'Hiro. The bakery in Hibari. He\'s expecting flour.',
      give: ['Rice flour for Hiro. He\'ll say it\'s too late.', 'It isn\'t. Take your time. It\'s heavier than it looks.'],
      thanks: ['RICE FLOUR! I was down to my last loaf! I wept! I kneaded!', { text: 'Tell her... no. I\'ll tell her myself. Tomorrow. Maybe.', expr: 'neutral', choices: [{ label: 'I can take a letter.', reply: 'A letter. Yes. Brave. I shall write it in flour.', expr: 'happy' }, { label: 'Tomorrow, then.', reply: 'Tomorrow! Or the day after. I am a busy coward.' }] }] },
    { id: 'c2', kind: 'express', parcel: 'bread', source: 'hiro', needs: ['c1', 'b2', 'b5'], stops: true, from: 'Hiro', to: 'ren', address: 'Ren. The log cabin above the falls. Hot bread!',
      give: ['Melon bread for Ren! The first batch! Rice flour! A miracle!', 'Ride fast! Every second it cools is a small tragedy!'],
      thanks: ['...Warm.'], hurt: ['...Cold.', '...Still good.'] },
    { id: 'c3', parcel: 'letter', source: 'ren', needs: ['c2', 'b4'], from: 'Ren', to: 'aya', address: 'Aya. The duck pond, past the white barn.', read: ['Aya. Forty-three. There\'s a puppy.', 'I counted from the hill.', 'Ren'],
      give: ['...This one\'s for Aya.', '...It\'s only about the ducks.'],
      thanks: ['"I counted from the hill." He COUNTED.', '...From the HILL? I need to sit down. Forty-one, forty-two...'] },
    { id: 'c4', parcel: 'letter', source: 'box', needs: ['a3', 'b1'], from: 'The scarecrow', to: 'kenta', address: 'Kenta. The boy by the well in Hibari.', note: 'The handwriting looks a lot like Genzo\'s.', read: ['Dear Kenta.', 'Not lonely. Crows are good company. Stay in school.', 'Yours, the Scarecrow'],
      thanks: ['He wrote BACK! He can WRITE!', { text: 'I\'m telling everyone. EVERYONE!', choices: [{ label: 'Even the ducks?', reply: '!ESPECIALLY! the ducks!', expr: 'happy' }, { label: 'Write back to him.', reply: 'I WILL! What do scarecrows like? CROWS?', expr: 'happy', emote: 'query' }] }] },
    // prompt 19: Westfarm had only a post box. Kenta writes to his other granny, now that a scarecrow has written back
    { id: 'b7', parcel: 'letter', source: 'kenta', needs: ['c4'], from: 'Kenta', to: 'ine', address: 'GRANNY INE. WESTFARM. THE HOUSE WITH THE GOAT.', note: 'In crayon, very big. It\'s really his.', read: ['DEER GRANNY INE.', 'I AM SIX. I WROTE TO A SCARECROW AND HE WROTE BACK.', 'COME AND SEE. BRING THE GOAT.', 'KENTA'],
      give: ['This is for my other granny. At Westfarm. She has a GOAT.', 'You can read it. It\'s good.'],
      thanks: ['From Kenta? He can WRITE now? Look at the size of it.', 'A scarecrow wrote back? Well. Somebody round here is very kind.'] },
    // the hills: out from the farmlands, once the cedars are gone
    { id: 'd1', parcel: 'letter', source: 'hiro', needs: ['c1', 'b2', 'b5'], from: 'Hiro', to: 'chiyo', address: 'Chiyo. The big tea house at Chaya, in the Tea Hills.', read: ['Madam. I have had a vision. MATCHA. MELON. BREAD.', 'Send powder. I enclose no money, only hope.', 'Hiro'],
      give: ['And this. For the tea house at Chaya, up in the hills.', 'The road\'s shut, I know. Ren will sort it. Bread fixes everything.'],
      thanks: ['A letter? An ORDER? After three years?', { text: 'In BREAD? He wants my tea in BREAD? Sit. No. Stand. I need to write something rude.', expr: 'grumpy', emote: 'anger', choices: [{ label: 'It might be nice.', reply: 'Nice. NICE. You may leave by the window.', expr: 'grumpy' }, { label: 'Very rude?', reply: 'Rude enough to need good paper.', expr: 'happy' }] }] },
    { id: 'd2', parcel: 'letter', source: 'box', needs: ['c2'], from: 'Aya', to: 'kichi', address: 'Priest Kichi. The shrine on top of Inari Hill, up the steps.', read: ['Dear Priest. Asking for a friend.', 'My friend would like a fortune, about a person who counts things from hills.', 'Aya'],
      thanks: ['A request for a fortune! Sana! We have a CUSTOMER!', 'Let me see. Great misfortune. No, that one\'s mine.'] },
    // the Tea Hills wake up
    { id: 'e2', parcel: 'letter', source: 'box', needs: ['d1'], from: 'Chiyo', to: 'fumi', address: 'Fumi. The top of the tea rows, up the lane behind Chaya.', read: ['Fumi. There is an order. From a lunatic, but it is an order.', 'Get your sisters up. Two leaves and a bud.', 'Chiyo'],
      thanks: ['An ORDER? For OUR tea? SISTERS!', 'Two leaves and a bud! Not three! I will COUNT!'] },
    { id: 'e3', parcel: 'chest', source: 'fumi', needs: ['e2'], from: 'Fumi', to: 'chiyo', address: 'Chiyo. The tea house. She has been expecting it for three years.',
      give: ['The first chest! Heavy, isn\'t it? That\'s the good stuff.', 'Straight down to Chiyo. Don\'t let her tell you it\'s late.'],
      thanks: ['Late. Put it there. No. There.', '...Hm. That\'s good tea. Don\'t tell her I said so.'] },
    { id: 'e4', kind: 'express', parcel: 'letter', source: 'box', needs: ['e2'], from: 'Fumi', to: 'nao', address: 'Nao. The ice stall at Shimizu Spring, if it\'s still there.', read: ['Nao. It is hot on the rows, and we are old, and we have coins.', 'Do you still have that stall, or did you grow up?', 'Fumi'],
      thanks: ['Customers? Actual customers? I was going to be a pilot.', 'Hang on. Where did I put the ice?'] },
    { id: 'e5', kind: 'express', parcel: 'ice', source: 'nao', needs: ['e4'], from: 'Nao', to: 'fumi', address: 'Fumi. The top of the tea rows. It\'s melting!',
      give: ['Shaved ice for the sisters. It melts. That\'s the whole business.', 'Ride in the shade. Ride FAST in the shade!'],
      thanks: ['ICE! Two bites and a bud!', 'Sisters! Not three bites! I will COUNT!'], hurt: ['It\'s a drink now. We\'ll drink it.', 'Two sips and a bud.'] },
    { id: 'e1', kind: 'registered', parcel: 'tin', source: 'chiyo', needs: ['e3'], from: 'Chiyo', to: 'hiro', address: 'Hiro. The bakery in Hibari. Keep it level. Unlike him.',
      give: ['First flush, ground this morning, for the fool with the bread.', 'Carry it level. It has never been in a hurry in its life.'],
      thanks: ['It is GREEN! It smells like a hillside! I wept on it. Is that bad?', 'Melon bread! GREEN melon bread! I am a genius or a criminal!'], hurt: ['It has... settled. In the tin. In the bag. I am green now.', 'It is still a miracle. A smaller one.'] },
    // Inari Hill wakes up
    { id: 'f1', parcel: 'letter', source: 'kichi', needs: ['d2'], from: 'Priest Kichi', to: 'aya', address: 'Aya. The duck pond, past the white barn. "For a friend."', read: ['For your friend: GREAT BLESSING. A person who counts from hills has a reason.', 'For me: great misfortune. As usual.', 'Kichi'],
      give: ['Your friend\'s fortune. It\'s a good one! I had to check. I\'d never seen one.'],
      thanks: ['"Has a reason"? WHAT reason? Forty-one, forty-two...', 'It was for a FRIEND. Mochi, stop looking at me.'] },
    { id: 'f2', parcel: 'letter', source: 'kenta', needs: ['c4', 'd2'], from: 'Kenta, age 6', to: 'fox', address: 'The fox. The stone one at the bottom of the steps, on Inari Hill.', read: ['Dear Mr Fox.', 'Do you know the scarecrow? He is my friend. Please do not eat the ducks.', 'From Kenta, age 6, Hibari'],
      give: ['This one\'s for the fox. The stone one, on Inari Hill. He doesn\'t get any post.', 'Don\'t let him eat it.'],
      thanks: ['You tuck it between its paws. Its face does not change.', 'When you look back, the letter has gone.'] },
    { id: 'f3', parcel: 'letter', source: 'box', needs: ['f2'], from: 'The fox', to: 'kenta', address: 'Kenta. The boy by the well in Hibari.', note: 'The handwriting looks a lot like Genzo\'s. Again.', read: ['Dear Kenta.', 'I do not eat ducks. Forty-three is too many anyway.', 'Yours, the Fox'],
      thanks: ['The FOX wrote back! He knows about the DUCKS!', 'I\'m telling EVERYONE!'] },
    // thirty-one years of shogi by post, and the bridge that would have saved the stamps
    { id: 's1', parcel: 'letter', source: 'chiyo', needs: ['d1'], from: 'Chiyo', to: 'kichi', address: 'Priest Kichi. Inari Hill. "Your move. THREE YEARS AGO."', read: ['Silver to seven-six. You play like a goat.', 'You wouldn\'t say it to my face. But then the bridge is out. How convenient.', 'Chiyo'],
      give: ['While you\'re here. For the priest on Inari Hill.', 'Three years he\'s waited for my move. He can wait for the post.'],
      thanks: ['Silver to seven-six? Three years I waited, and she moves a SILVER?', { text: 'She called me a goat. Thirty-one years, and it still makes my week.', choices: [{ label: 'Are you winning?', reply: 'Nobody is winning. That is the beauty of it.' }, { label: 'She seems fierce.', reply: 'Terrifying. I do hope she writes again.', emote: 'heart' }] }] },
    { id: 's2', parcel: 'letter', source: 'kichi', needs: ['s1', 'c3'], from: 'Priest Kichi', to: 'ren', address: 'Ren. The log cabin above the falls. About a bridge.', read: ['Young man. Could a bridge be mended? The old one, from Hanarejima to the Tea Hills.', 'I have coins, and very little luck.', 'Kichi'],
      give: ['The bridge! Thirty-one years, and it never once occurred to me.', 'Sana says everyone knows who has a saw. Take this up to him.'],
      thanks: ['...Bridge.', '...Got three cedars lying about. Hm.'] },
    { id: 's3', parcel: 'letter', source: 'ren', needs: ['s2'], stops: true, scene: true, from: 'Ren', to: 'aya', address: 'Aya. The duck pond. He wants someone to count something.', read: ['Aya.', '(thirty lines crossed out)', 'Need someone to count planks.', 'Ren'],
      give: ['...This one\'s for Aya.', '...It\'s only about the planks.'],
      thanks: ['PLANKS! He needs me to COUNT!', 'Mochi! Get your hat!'] },
    { id: 's4', kind: 'registered', parcel: 'board', source: 'chiyo', needs: ['s3', 'e1', 'e5', 'f1', 'f3'], stops: true, from: 'Chiyo', to: 'kichi', address: 'Priest Kichi. The pavilion on Hanarejima, over the new bridge.',
      give: ['My board. Exactly as it stands, after thirty-one years. Take it to that goat.', 'If a single piece moves, I will know. I\'ll be along. Slowly.'],
      thanks: ['Is that all of them? Set it down. Gently. Now, where is she?'], hurt: ['A bishop has fallen out. Never mind. She\'ll never know. Now, where is she?'] },
    { id: 's5', parcel: 'paint', source: 'sana', needs: ['s4'], from: 'Sana', to: 'paintcrew', address: 'The road crew, on the Akabashi Bridge. They ran out of red in the spring.',
      give: ['Vermilion. For the foxes, the gates, and anything else that holds still.', 'They ran out on the big bridge, back in the spring. Take them this, before they apologise again.'],
      thanks: ['So sorry! RED! So sorry! We can finish!', 'Mind the wet paint. So sorry. It dries quickly. Sorry.', 'And then we can open the new road! So sorry!'] },
    // Old Town and the harbour: a festival nobody ordered, and a lot of blue-black ink
    { id: 'k1', kind: 'registered', parcel: 'letter', source: 'box', needs: ['s5'], from: 'The Festival Committee', to: 'akari', address: 'Akari. The lantern maker, on Lantern Row.', note: 'Very official. There\'s a lot of blue-black ink on it.', read: ['To the Lantern Maker. The Committee requires five hundred lanterns, by summer.', 'There is to be a festival. Do not ask questions.', 'The Festival Committee'],
      thanks: ['Five HUNDRED? What committee? There hasn\'t been a festival in three years!', '...I\'d better get started. Has anyone seen my paste?'] },
    { id: 'm1', parcel: 'letter', source: 'box', needs: ['s5'], from: 'Hiro', to: 'uo', address: 'Madam Uo. The fish market. Listen for the shouting.', read: ['Madam. Bread. With fish in it. Hear me out.', 'Hiro'],
      thanks: ['Fish in BREAD? Who IS this man?', '...How much fish?'] },
    // prompt 19: nobody went to the far south quay. Madam Uo's diver hasn't brought her an urchin in a month
    { id: 'm3', parcel: 'letter', source: 'uo', needs: ['m1'], from: 'Madam Uo', to: 'ume', address: 'Ume. The end of the south quay. If she\'s under, wait. She comes up.', note: 'It smells of the market, and it\'s been shouted at. It\'s really hers.', read: ['UME!', 'You haven\'t brought me an urchin in a MONTH! Are you all right? I WORRY!', 'Bring urchins. Uo'],
      give: ['For Ume! The diver! End of the south quay!', 'If she\'s under, WAIT! She comes up! She always comes up!'],
      thanks: ['A month? Has it been a month? The sea\'s been lovely.', 'Tell her tomorrow. Urchins. Lots. She\'ll shout.'] },
    { id: 'g1', parcel: 'letter', source: 'box', needs: ['s5'], from: 'Chiyo', to: 'kuro', address: 'Kuro. The ink shop on Lantern Row.', read: ['Kuro. You know ink. Here is the first letter that goat ever wrote me.', 'Whose hand is it? It doesn\'t look like his. Say nothing to anyone.', 'Chiyo'],
      thanks: ['Thirty-one years old, and as black as the day I sold it.', 'Blue-black. Mine. I don\'t gossip. I sell ink.'] },
    { id: 'm2', kind: 'express', parcel: 'fish', source: 'uo', needs: ['m1'], from: 'Madam Uo', to: 'tono', address: 'Old Tono. The castle gate. His Lordship\'s Friday fish.',
      give: ['His Lordship\'s Friday fish! Forty years the castle has ordered it. Three years, nobody came for it.', 'On ice! It won\'t stay on ice! GO!'],
      thanks: ['His Lordship\'s fish! Three years late, and he has not said a word about it.', 'He has not said a word about anything. A fine master.'], hurt: ['It is... warm. I shall tell His Lordship it is a soup.'] },
    { id: 'o1', kind: 'registered', parcel: 'letter', source: 'uo', needs: ['m1'], from: 'His Lordship', to: 'tono', address: 'Old Tono. The castle gate. Sealed with a great seal.', note: 'The great seal looks a lot like a potato. The ink is blue-black.', read: ['Tono. The cherry trees want watering. Open the gates. There is to be a festival.', 'You have done well. I mean that.', 'His Lordship'],
      give: ['And THIS came in with the fish boat! A great seal! For the castle!', 'Nobody knows where the boat picked it up. Nobody asks. GO!'],
      thanks: ['ORDERS! After three years! At once, my lord!', 'He says I have done well. He has never said that. Forty years...'] },
    { id: 'k2', kind: 'express', parcel: 'letter', source: 'box', needs: ['k1'], from: 'Akari', to: 'kuro', address: 'Kuro. The ink shop, two doors along from Akari.', read: ['Kuro. I need red, black, and more red. FIVE HUNDRED lanterns.', 'I know you\'re only two doors along. I have paste on my hands.', 'Akari'],
      thanks: ['Five hundred. Who wants five hundred?', '"The Committee." Show me that letter. ...Hm. Blue-black.'] },
    { id: 'k3', parcel: 'ink', source: 'kuro', needs: ['k2', 'g1'], from: 'Kuro', to: 'akari', address: 'Akari. Two doors along. Mind the cobbles.',
      give: ['Red and black. It stains. Everything stains.', 'Mind the cobbles. It\'s only two doors, and you\'ll still find a way.'],
      thanks: ['INK! Now I can paint! Now I need paper! Now I need sleep!', 'Somebody\'s started building a tower in the square. Is that the Committee?'], hurt: ['It\'s leaked. My hands are red. Everything is red. It\'s fine.'] },
    { id: 'k4', parcel: 'letter', source: 'box', needs: ['k3'], from: 'Akari', to: 'mio', address: 'Mio. The watermill at Mizuno, all the way back across the bridge.', read: ['Mio. They say your wheel can do paper. I need paper. A lot of paper. The Committee says so.', 'Akari'],
      thanks: ['Paper? The wheel can do paper. The wind says hello.', 'He wrote first, you know. Hiro. Everyone thinks it was me.'] },
    { id: 'k5', parcel: 'paper', source: 'mio', needs: ['k4'], from: 'Mio', to: 'akari', address: 'Akari. Lantern Row. All of this is for her.',
      give: ['Paper for five hundred lanterns. It\'s heavier than wind.', 'Take your time. The wheel does.'],
      thanks: ['PAPER! Four hundred and eighty to go! Who\'s that banging on the tower?', 'I need to tell everyone. I\'ve written it all out. Here. HERE.'] },
    { id: 'i1', parcel: 'letter', source: 'box', needs: ['k5'], from: 'Akari', to: 'goro', address: 'Goro. The noodle cart, on the street south of the square.', read: ['You are invited to the Lantern Festival. Bring a lantern. Bring a friend. Bring soup.', 'Akari'],
      thanks: ['A festival! I\'ll need more soup. I\'ll need ALL the soup.', 'She hasn\'t eaten, has she? I can tell by the handwriting.'] },
    // prompt 19: the city's east end had no job at all. Goro's soup and the bathhouse smoke have shared a window for forty years
    { id: 'i5', parcel: 'letter', source: 'goro', needs: ['i1'], from: 'Goro', to: 'kama', address: 'Kama. The bathhouse at the east end of town. Follow your nose.', note: 'A soup ring on the back. It\'s really his.', read: ['Kama. Your chimney. My window.', 'Every night at six, I eat my soup in your smoke.', 'Come and eat it with me, then. Goro'],
      give: ['For the bathhouse man. East end, past the market.', 'Every night at six his smoke comes in my window. Every night.'],
      thanks: ['The soup man? Forty years we\'ve shared a smoke, and he asks NOW?', 'Six o\'clock. I\'ll bring a towel. You never know with soup.'] },
    { id: 'i2', parcel: 'letter', source: 'box', needs: ['k5'], from: 'Akari', to: 'nagi', address: 'Captain Nagi. The ferry pier, on the quay.', read: ['You are invited to the Lantern Festival. Bring a lantern. Bring everyone. You have a boat.', 'Akari'],
      thanks: ['Passengers? Actual passengers?', 'Flat calm, light airs, and I\'ll need to paint the boat.'] },
    { id: 'i3', parcel: 'letter', source: 'box', needs: ['k5'], from: 'Akari', to: 'uo', address: 'Madam Uo. The fish market. You\'ll hear her.', read: ['You are invited to the Lantern Festival. Bring a lantern. Please don\'t shout during the quiet part.', 'Akari'],
      thanks: ['A FESTIVAL! Fish on a stick!', 'What quiet part?'] },
    { id: 'i4', parcel: 'letter', source: 'box', needs: ['k5'], from: 'Akari', to: 'tono', address: 'Old Tono, and His Lordship. The castle gate.', read: ['You are invited to the Lantern Festival. Both of you. If he\'s back.', 'Akari'],
      thanks: ['His Lordship will wish to attend. I shall set out a chair.', 'He may come. He may not come. It will be a very good chair.'] },
    { id: 'w1', kind: 'express', parcel: 'soup', source: 'goro', needs: ['i1'], from: 'Goro', to: 'akari', address: 'Akari. Lantern Row. She hasn\'t eaten.',
      give: ['Hot noodles for that girl. Soup waits for no one.', 'GO. It\'s not getting any hotter.'],
      thanks: ['Soup? For me? Who told... oh, that\'s good.', 'Four hundred and twelve to go. The tower\'s got a drum on it now!'], hurt: ['It\'s cold soup. I\'ll call it a salad. Four hundred and twelve to go.'] },
    { id: 'n1', kind: 'express', parcel: 'letter', source: 'hiro', needs: ['i2'], from: 'Hiro', to: 'nagi', address: 'Captain Nagi. The ferry pier. "URGENT, MY TICKET."', read: ['Captain. One ticket for the festival. NOT next to her.', 'Hiro'],
      give: ['For the ferry captain, down at Minato Harbour. My ticket. URGENT.', 'Don\'t ask who I\'m not sitting next to.'],
      thanks: ['"Not next to her." Noted.'] },
    { id: 'n2', parcel: 'letter', source: 'hiro', needs: ['i2'], from: 'Mio', to: 'nagi', address: 'Captain Nagi. The ferry pier. No hurry.', read: ['Captain. One ticket, please. Next to him, if he isn\'t looking.', 'Mio'],
      give: ['And this one. Mio left it on my counter. For the same captain.', 'I haven\'t read it. I held it up to the light. That\'s different.'],
      thanks: ['"Next to him, if he isn\'t looking." Noted.', 'That\'s enough for a sailing. All aboard! Mind the paint!'] },
    { id: 'x1', kind: 'registered', parcel: 'ink', source: 'kuro', needs: ['o1', 'w1', 'i2', 'i3', 'i4'], stops: true, from: 'Kuro', to: 'genzo', address: 'Genzo. The post office. He\'s three years behind.',
      give: ['One more. Blue-black. Only one man has ever bought this, and he\'s three years behind.', 'Take it to the post office. Ask him how he spells scarecrow.'],
      thanks: ['A bottle? Not mine. I never touch the stuff. Put it on the desk.'], hurt: ['It\'s leaked. Not mine. I never touch the stuff. Put it on the desk.'] },
    { id: 'x2', parcel: 'letter', source: 'genzo', needs: ['x1'], from: 'Genzo', to: 'kuro', address: 'Kuro. The ink shop. It\'s got his own name on it.', read: ['Kuro. You talk too much.', 'G.'],
      give: ['Since you\'re going back. For the ink man.', 'It\'s not about the ink. Don\'t read it.'],
      thanks: ['"You talk too much." Forty years, and that\'s the first thing he\'s ever signed.', 'Tell him I\'ve kept it. Don\'t tell him I\'ve kept it.'] },
    // the isles: small stories, close together, and the ink is everybody's own now
    { id: 'j1', parcel: 'letter', source: 'box', needs: ['x2'], from: 'Momo', to: 'sato', address: 'Mr Sato. The locked gate on the Sakura Isle bridge. He has the key.', note: 'Brown ink, and very cross. It\'s really hers.', read: ['Sato. The blossom is out. It comes out every year. You would know that, if you came.', 'Are you coming over, or not?', 'Momo'],
      thanks: ['She wrote! She WROTE! Three years I\'ve had this key, waiting for her to ask!', 'Everybody up! Blanket! Sake! We\'re going OVER!'] },
    { id: 'j2', parcel: 'branch', source: 'momo', needs: ['j1'], from: 'Momo', to: 'tono', address: 'Old Tono. The castle gate. For His Lordship\'s table.',
      give: ['A branch for the castle. Every spring for forty years. It\'s for the table.', 'Mind the petals. They come off if you look at them.'],
      thanks: ['Blossom for His Lordship\'s table! He would be so pleased.', 'He would. If he were here. Which he might be.'], hurt: ['It is... a stick. His Lordship is fond of sticks.'] },
    { id: 'j3', parcel: 'letter', source: 'box', needs: ['j1'], from: 'Mr Sato', to: 'hiro', address: 'Hiro. The bakery in Hibari. A very large order.', note: 'Perfect schoolteacher\'s writing. It\'s really his.', read: ['Dear Hiro. Bread, for forty former pupils, on Sakura Isle.', 'See me after class.', 'Mr Sato'],
      thanks: ['FORTY! My old teacher! He gave me a C in bread!', 'I will show him! I will bake! Wait there. No. It\'s done!'] },
    { id: 'j4', kind: 'express', parcel: 'breads', source: 'hiro', needs: ['j3'], from: 'Hiro', to: 'sato', address: 'Mr Sato. Under the big tree on Sakura Isle. It\'s cooling.',
      give: ['Green melon bread, for Mr Sato and all of them.', 'Ride fast! He takes off marks!'],
      thanks: ['Warm! Full marks, Hiro! Tell him that.', 'Don\'t tell him I cried.'], hurt: ['Cold. See me after class. ...It\'s still very good.'] },
    { id: 'l1', kind: 'express', parcel: 'letter', source: 'box', needs: ['x2'], from: 'Madam Uo', to: 'shio', address: 'Old Shio. The Kojima bridge, behind all the nets and crates.', note: 'You can hear this one through the envelope. It\'s really hers.', read: ['SHIO. I HAVE NO FISH. WHERE ARE MY FISH.', 'Uo'],
      thanks: ['She wants fish? Somebody wants fish?', 'Right. Get this lot off the bridge. We\'ll be wanting the lorry.'] },
    { id: 'l2', parcel: 'letter', source: 'box', needs: ['l1'], from: 'Teru', to: 'ebi', address: 'Ebi. The boat shed on Kojima.', note: 'Terrible spelling. It\'s really his.', read: ['Ebi. Yor boat is on my bridge. The tyfoon put it there.', 'Plese come and get it. Teru, the lighthouse.'],
      thanks: ['THAT\'S where it went! I told everyone it was stolen!', 'I bought a new one, you know. Now I\'ve got two. Don\'t tell my wife.'] },
    { id: 'l3', parcel: 'bottle', source: 'nami', needs: ['l1'], from: 'Nami', to: 'kenta', address: 'Somebody who writes back. Kenta, by the well in Hibari, writes back to everyone.',
      give: ['It\'s a message in a bottle. I\'ve sent forty. They just come back on the tide.', 'Give it to someone who writes back. Anyone. Please.'],
      thanks: ['A BOTTLE? From the SEA? I\'m writing back RIGHT NOW!', 'How do you spell "dear"?'], hurt: ['It\'s got a crack. It\'s still a BOTTLE! From the SEA!'] },
    { id: 'l4', parcel: 'letter', source: 'box', needs: ['l3'], from: 'Kenta, age 6', to: 'nami', address: 'Nami. The beach on Kojima, by the bottles.', note: 'The handwriting is terrible. It\'s really his. Nobody helped.', read: ['DEER NAMI. I AM KENTA. I AM SIX. I NO A SCARECROW AND A FOX.', 'DO YOU LIKE DUCKS.', 'FROM KENTA'],
      thanks: ['Somebody wrote back! A real somebody! With real bad spelling!', 'I\'m writing to him tomorrow. And the day after.'] },
    { id: 'l5', parcel: 'oil', source: 'nagi', needs: ['l2'], from: 'Captain Nagi', to: 'teru', address: 'Teru. The lighthouse. Three years dark.',
      give: ['Oil for the light. It\'s been dark out there three years. Bad for business.', 'Flat calm. Heavy drum. Light airs.'],
      thanks: ['Oil! You lovely oil! Three years dark.', 'She\'ll drink the lot by sundown.'] },
    { id: 'l6', kind: 'registered', parcel: 'bigLantern', source: 'akari', needs: ['l2'], from: 'Akari', to: 'teru', address: 'Teru. The lighthouse. Lantern five hundred.',
      give: ['Number five hundred. The biggest I\'ve ever made. It\'s for the lighthouse.', 'Do not. Bump. This.'],
      thanks: ['Lantern five hundred! The old glass went in the storm. It fits!', 'Oil and a good glass, and she\'ll shine again. Come back after dark.'], hurt: ['It\'s got a dent. It fits anyway! Oil and a glass, and she\'ll shine. Come back after dark.'] },
    // the White Hills. Somebody wants the road ploughing, and then it's everybody's own ink, mostly
    { id: 'y1', kind: 'express', parcel: 'letter', source: 'box', needs: ['j2', 'j4', 'l4', 'l5', 'l6'], stops: true, scene: true, from: 'Okami', to: 'yuki', address: 'Yuki. The north end of Old Town, by the bridge with all the snow on it.', note: 'Very neat, and very calm. It\'s really hers.', read: ['To the plough.', 'We are snowed in. The road has been shut since the last big fall. It is very peaceful.', 'Please come at once.', 'Okami, the inn at Yukimura'],
      thanks: ['Snowed in? Since WHEN? Nobody told me! Nobody writes!', 'Stand back. She\'s warm.'] },
    { id: 'y2', parcel: 'letter', source: 'box', needs: ['y1'], from: 'Yuki', to: 'okami', address: 'Okami. The inn at Yukimura, in the White Hills.', note: 'Written in a hurry, on the bonnet of a plough.', read: ['Okami. Road\'s open. That\'s a whole morning\'s ploughing.', 'I\'ll take it in baths.', 'Yuki'],
      thanks: ['A bath? A GUEST? I\'ve forgotten what they look like. Light the boiler!', 'Mind the step. Wipe your feet. It was very peaceful.'] },
    // it waits for the blue letter, so it rides home with Hinata, and Genzo reads it as she gets back (prompt 19: it took you away from the
    // White Hills in their own chapter)
    { id: 'y3', parcel: 'letter', source: 'okami', needs: ['y2', 'h1'], from: 'Okami', to: 'genzo', address: 'Genzo. The post office. He knows what about.', note: 'It\'s been written before. You can tell by how short it is.', read: ['Genzo. Your knees. My hot spring.', 'This is the ninth time of asking.', 'Okami'],
      give: ['One for the post office, while you\'re here. It\'s about his knees.', 'I write every year. He doesn\'t reply. A "Hot Spring Inspector" does. Lovely handwriting.'],
      thanks: ['My knees are fine. They\'ve retired. It\'s a private matter.', '...Is it still hot? I\'m only asking.'] },
    { id: 'y4', kind: 'express', parcel: 'potato', source: 'sumi', needs: ['y2'], extra: 14, from: 'Sumi', to: 'tomo', address: 'Tomo. The middle of Koori Lake. Mind the ice.',
      give: ['Best sweet potato on the island. Ride fast. It cools.', 'He\'s out on the lake. He says he\'s fishing. Brake early.'],
      thanks: ['Warm. Oh, that\'s warm. I can feel a hand.', 'Shh. You\'ll scare the fish. There are no fish.'], hurt: ['It\'s gone cold. So have I. We understand each other.'] },
    { id: 'y5', parcel: 'letter', source: 'tomo', needs: ['y4'], from: 'Tomo', to: 'sumi', address: 'Sumi. The potato cart in Matsumi. It\'s four hundred paces. He could walk.', note: 'Very shaky. Those are real cold fingers. It\'s really his.', read: ['Sumi. Fish not biting.', 'Coming home. Keep one warm.', 'Tomo'],
      give: ['Give her this. I wrote it myself. With this hand. The warm one.'],
      thanks: ['"Coming home." Three years, and he puts it in WRITING!', 'I\'ll keep one warm. I\'ve kept one warm every day, the old fool.'] },
    // prompt 19: a short one inside the White Hills, so their chapter keeps you there
    { id: 'y13', kind: 'express', parcel: 'potato', source: 'sumi', needs: ['y5', 'y7'], extra: 8, from: 'Sumi', to: 'kaze', address: 'Kaze. The watchtower at Miharashi. He\'s been up there since before the snow.',
      give: ['He watches the road all day. Nobody watches him.', 'Take him this before it cools. Ride fast.'],
      thanks: ['A potato. For me. Warm.', 'Report one thousand, one hundred and ten and a half. A potato. I\'ll need a smaller form.'], hurt: ['Report: a potato. Cold. Still the best thing that\'s happened up here.'] },
    { id: 'y6', parcel: 'letter', source: 'box', needs: ['y2'], from: 'Kaze, the watchtower', to: 'tono', address: 'His Lordship, at the castle gate. Reports 1,107 to 1,109.', note: 'Beautifully ruled columns. It\'s really his. Nobody has ever asked for these.', read: ['Report 1,107. Nothing to report.', 'Report 1,108. Something moved. It was snow.', 'Report 1,109. Still watching.', 'Kaze, Miharashi'],
      thanks: ['His Lordship will wish to see these at once. When he is back.', 'I shall put them with the others. We are running out of castle.'] },
    { id: 'y7', kind: 'registered', parcel: 'letter', source: 'box', needs: ['y6'], from: 'His Lordship', to: 'kaze', address: 'Kaze. The watchtower at Miharashi. It has a seal on it, and everything.', note: 'Blue-black, in a careful hand. He knows that you know. You\'re going to deliver it anyway.', read: ['Kaze. Well watched.', 'Carry on.', 'His Lordship'],
      thanks: ['He read them! His Lordship READ them! Every one!', 'Report 1,110. Something good happened. I\'ll need a bigger form.'] },
    { id: 'y8', parcel: 'letter', source: 'box', needs: ['y1'], from: 'Mitsu', to: 'uo', address: 'Madam Uo. The fish market. Anybody will tell you.', note: 'Little paw prints across one corner. It\'s really hers.', read: ['Dear Madam. I fed a cat, once.', 'There are now a great many cats. They are looking at me.', 'Please send fish.', 'Mitsu, Tobishima'],
      thanks: ['CATS! At LAST! Somebody who UNDERSTANDS FISH!', 'Wait there! Don\'t move! FISH!'] },
    { id: 'y9', parcel: 'fishBox', source: 'uo', needs: ['y8'], from: 'Madam Uo', to: 'mitsu', address: 'Mitsu. Tobishima. The bridge from the Tea Hills is shut, so go round by the White Hills.',
      give: ['A whole box, on ice! Go through the snow. It keeps in the snow!', 'Don\'t let them see you coming. They WILL see you coming!'],
      thanks: ['Here, puss. Here, puss. All of you. Oh, my.', 'While you\'re here. Have you seen the state of my bridge?'], hurt: ['It\'s a bit warm. They don\'t mind. Look at them not minding.'] },
    { id: 'y11', parcel: 'letter', source: 'mitsu', needs: ['y9'], from: 'Mitsu', to: 'rockcrew', address: 'The road crew. The Tea Hills end of the Tobishima bridge. It\'s only forty metres. It\'s a long way round.', note: 'Small and polite, with a paw print on it. It\'s really hers.', read: ['To the road crew. There are rocks on the bridge. They came down in the typhoon.', 'Your digger is over here, by my house. Where are you?', 'Mitsu'],
      give: ['This is for the road crew. They went over for their lunch, and the rocks came down behind them.', 'They\'re just over there. You can see them. You\'ll have to go all the way round.'],
      thanks: ['So sorry! THAT\'S where the digger is! We\'ve been looking for it!', 'We\'ve got the keys. Stand back. MITSU! CATCH!'] },
    { id: 'y12', parcel: 'letter', source: 'rockcrew', needs: ['y11'], from: 'The road crew', to: 'mitsu', address: 'Mitsu. Tobishima. Forty metres, the short way now.', read: ['Dear Mitsu. So sorry. Thank you. So sorry about the throw.', 'The road crew'],
      give: ['So sorry! Could you take her this? It\'s a thank-you. And a sorry. Mostly a sorry.'],
      thanks: ['Caught them first time. Thirty years I drove one of those at the quarry.', 'Mind the cats.'] },
    { id: 'y10', kind: 'registered', parcel: 'teaset', source: 'fumi', needs: ['y12'], from: 'Chiyo', to: 'okami', address: 'Okami. The inn at Yukimura. Over the Tobishima bridge, past the cats.',
      give: ['Chiyo says the inn\'s tea is a disgrace. This is her own set, and it\'s older than she is.', 'Over the Tobishima bridge, now that it\'s clear. Do NOT hit a cat.'],
      thanks: ['Chiyo\'s own tea set! She says my tea is WHAT?', 'Tell her it\'s the water. No. Tell her nothing. Tell her thank you.'], hurt: ['One cup left. One. She\'ll say I did it on purpose.'] },
    // and the one you've had since your first day
    { id: 'h1', parcel: 'blueLetter', source: 'blue', needs: ['y5', 'y7', 'y10'], stops: true, from: 'Genzo', to: 'hinata', address: 'Hinata, the shrine under Mount Fuji', note: 'Sealed. It isn\'t yours to read. You\'ve got this far without reading it.',
      thanks: ['Post? Up here? Nobody writes to me. Nobody would dare.'] },
    // the way home. She gets on, and the last thing anybody delivers is all of it
    { id: 'z1', parcel: 'passenger', source: 'hinata', needs: ['h1'], stops: true, from: 'Hinata', to: 'genzo', address: 'Genzo. The post office. All the way down.',
      thanks: [] },
    { id: 'z2', parcel: 'everyLetter', source: 'box', needs: ['z1'], stops: true, hands: true, from: 'Everyone', to: 'genzo', address: 'Genzo. The post office. Every box on the island has been full since this morning.', note: 'You know all of these hands by now. Every one of them is terrible.',
      thanks: ['For me? Nobody writes to me. I do the... Nobody writes to me.'] },
    /* Favours (0.282v): twelve small jobs nobody has to do. side: true, so they aren't part of the 76: they wait on the post box card's
       second shelf, are taken one at a time, can go back in the box, pay coins (pay) and no stamps, and the robots never take them. Each
       has one twist, its `favour`:
       clue: no name and no trail, only a clue for an address, until you ride within 14 units of whoever it's for.
       photo: take a picture at camera `photo` first; the trail goes there, and then to them.
       weather: `bonus` coins more if it arrives at night, or in the rain (`when`).
       transit: `bonus` more if a train, or the ferry, carried you with it aboard (`by`).
       passenger: a note asking for a lift, and then the lift itself, handed over like any job: `rider` is who gets on (they leave their
       spot while they ride), `says` is who says thank you at the far end */
    { id: 'v1', side: true, favour: 'clue', pay: 55, parcel: 'letter', source: 'box', needs: ['c2'], from: 'Hiro', to: 'ine', address: 'The house with the goat. No name. Out west, he thinks.', read: ['Madam. Your goat has been seen eating my delivery notes.', 'I enclose a bun. For you. Not for the goat.', 'Hiro'],
      thanks: ['The house with the goat? Is that what they call it?', 'Well. It IS the goat\'s house. I only pay for it.'] },
    { id: 'v2', side: true, favour: 'clue', pay: 55, parcel: 'letter', source: 'box', needs: ['b6'], from: 'Old Tetsu', to: 'uki', address: 'The angler on the lonely jetty. North, where the water\'s flat.', read: ['Uki. You still owe me a fish from 1987.', 'A big one. I remember it bigger every year.', 'Tetsu'],
      thanks: ['Shh. ...A letter? Put it on the bucket.', 'Tetsu. Ha. Tell him it got away. Again.'] },
    { id: 'v3', side: true, favour: 'clue', pay: 55, parcel: 'letter', source: 'box', needs: ['c4'], from: 'Kenta, age 6', to: 'scarecrow', address: 'Where the crows read the post.', read: ['DEER SCARECROW.', 'DO YOU GET WET WHEN IT RANES? I HAVE A SPARE HAT.', 'KENTA'],
      thanks: ['He says nothing. A crow takes the letter, and reads it.'] },
    { id: 'v4', side: true, favour: 'photo', photo: 'fuji', pay: 60, parcel: 'postcard', source: 'box', needs: ['y1'], from: 'Granny Haru', to: 'haru', address: 'Granny Haru. Hibari. With a picture of Mount Fuji, please.',
      thanks: ['Fuji! With snow on! I climbed that once. Halfway. In a car.', 'It goes on the shelf, dear. Next to the one of the tractor.'] },
    { id: 'v5', side: true, favour: 'photo', photo: 'lighthouse', pay: 60, parcel: 'postcard', source: 'box', needs: ['l6'], from: 'Teru', to: 'teru', address: 'Teru. The lighthouse. With a picture of it, from outside.',
      thanks: ['Is that what it looks like? I\'m always inside it.', 'It\'s taller than I thought. I shall tell it.'] },
    { id: 'v6', side: true, favour: 'photo', photo: 'falls', pay: 60, parcel: 'postcard', source: 'box', needs: ['b1'], from: 'Mio', to: 'mio', address: 'Mio. The watermill. With a picture of Otaki Falls.',
      thanks: ['The falls! That\'s my water, before it gets to me.', 'Lovely. It looks busy. I\'ll put it where the wheel can see.'] },
    { id: 'v7', side: true, favour: 'weather', when: 'night', pay: 50, bonus: 15, parcel: 'flask', source: 'box', needs: ['i1'], from: 'Goro', to: 'akari', address: 'Akari. Lantern Row. She only eats after dark.',
      thanks: ['Soup! Is it dark? It tastes better dark.', 'Tell Goro the lanterns say thank you. They can\'t, so I am.'], hurt: ['Cold soup. Well. It\'s still soup. Just about.'] },
    { id: 'v8', side: true, favour: 'weather', when: 'rain', pay: 50, bonus: 15, parcel: 'umbrella', source: 'box', needs: ['b5'], from: 'Granny Haru', to: 'aya', address: 'Aya. The duck pond. She never comes in when it rains.',
      thanks: ['An umbrella! The ducks don\'t mind the rain. I mind. Forty-one...', 'Tell Granny Haru I\'m counting under it.'] },
    { id: 'v9', side: true, favour: 'transit', by: 'train', pay: 50, bonus: 15, parcel: 'pouch', source: 'box', needs: ['d1'], from: 'The Hibari Line', to: 'chiyo', address: 'Chiyo. Chaya. It came by train, so it ought to go by train.',
      thanks: ['The station pouch. Three years it\'s hung on that hook.', 'By train? Good. Things should arrive the way they set out.'] },
    { id: 'v10', side: true, favour: 'transit', by: 'ferry', pay: 50, bonus: 15, parcel: 'seaParcel', source: 'box', needs: ['n2'], from: 'Captain Nagi', to: 'teru', address: 'Teru. The lighthouse. It ought to arrive by sea.',
      thanks: ['By sea! I saw you coming. I see everything coming.', 'Tell Nagi the light says thank you. Twice a minute.'] },
    { id: 'v11', side: true, favour: 'passenger', pay: 15, parcel: 'letter', source: 'box', needs: ['b5', 'b1'], from: 'Granny Haru', to: 'haru', address: 'Granny Haru. Hibari. She wants a lift, and she\'s chosen you.', read: ['Dear post. I am not post. But I would like to be delivered.', 'To the watermill, and no further. I have a cushion.', 'Haru'],
      thanks: ['You came. Good. I have my cushion.', 'The watermill, dear. I want to see that wheel go round.'] },
    { id: 'v11b', side: true, favour: 'passenger', rider: 'haru', says: 'haru', pay: 50, parcel: 'liftHaru', source: 'haru', needs: ['v11'], from: 'Granny Haru', to: 'mio', address: 'The watermill at Mizuno. Granny Haru is riding with you.',
      give: ['Mind the corners, dear. I bruise like a peach.'], thanks: ['There it goes. Round and round. Three years I\'ve wanted to see that.', 'You ride like Hinata. That\'s not a compliment. Thank you, dear.'] },
    { id: 'v12', side: true, favour: 'passenger', pay: 15, parcel: 'letter', source: 'box', needs: ['c4'], from: 'Kenta, age 6', to: 'kenta', address: 'Kenta. By the well. He says it\'s URGENT.', read: ['I NEED TO SEE THE SCARECROW. IT IS URJENT.', 'I HAVE A HAT FOR HIM. I CAN SIT VERY STILL.', 'KENTA'],
      thanks: ['You CAME! Is that my seat? I\'m sitting VERY still!'] },
    { id: 'v12b', side: true, favour: 'passenger', rider: 'kenta', says: 'kenta', pay: 50, parcel: 'liftKenta', source: 'kenta', needs: ['v12'], from: 'Kenta', to: 'scarecrow', address: 'The scarecrow, in the rice. Kenta is riding with you.',
      give: ['GO FAST! Not too fast. Medium fast!'], thanks: ['He\'s REAL! He\'s wearing my hat! He likes it!', 'Best. Day. EVER. Don\'t tell Granny I stood on the seat.'] },
  ],
  story: {
    /* The opening. Pip rides past Genzo's shed on the kick scooter and stops to look. Genzo calls them over. arrive: where you are and why. look: Pip, at
       the shed. call: Genzo. helmet: he hands one over, and Pip puts it on. offer: the job, and the blue letter */
    opening: {
      arrive: ['Your first morning on the island. You came on the first train, with your scooter.', 'A letter brought you here for the summer. "Come and stay," it said. It was signed "a friend of your mother\'s".'],
      look: ['Look at them...', 'I wish I could buy one.', 'What\'s under the sheet?'],
      call: ['Not for sale. You. With the scooter. Come here.'],
      // once you're over by him. ask and talk are Genzo's, age is Pip's
      ask: ['How old are you?'],
      age: ['Sixteen.'],
      // (since 0.278v a line can be { text, choices }: two things Pip can say back, and what's said to each. See src/post-ui.js)
      talk: ['Moped age, then. Not moped money, by the look of that scooter.', { text: 'Can you read an address?', choices: [{ label: 'Every word.', reply: 'Good. Half this island can\'t read its own.', expr: 'happy' }, { label: 'Mostly.', reply: 'Mostly will do. Half the island writes like a hen.' }] }, 'Forty years I ran the post on this island. My knees quit. Nobody\'s written since.'],
      helmet: ['Here. Put this on. It\'s older than you are.'],
      offer: [{ text: 'Deliver some letters for me, and you can save up for one of those.', choices: [{ label: 'Deal.', reply: 'Good. Shake on it. Mind the oil.', expr: 'happy' }, { label: 'Is it hard?', reply: 'Hard? It\'s paper. The hard part is the people.' }] }, 'Keep this blue one in your bag. Deliver it last. You\'ll know where.'],
    },
    afterOpening: ['That box hasn\'t been emptied in years. Start there.'],
    // out of the shed on your first moped: the deal was letters for one of those, and now it's done. genzo or pip, and what they say
    firstEngine: [['genzo', { text: 'An engine! So that\'s what you were saving for.', expr: 'happy', choices: [{ label: 'She\'s fast!', reply: 'Fast is for people with somewhere to be. You\'ve got letters.' }, { label: 'Is it too loud?', reply: 'Loud? Good. They\'ll hear the post coming.', expr: 'happy' }] }], ['genzo', 'Well. That was the deal. You don\'t have to carry my post any more.'], ['genzo', '...Unless you liked doing the job?'], ['pip', 'I liked doing the job.'], ['genzo', 'Then there are more deliveries to do! Plenty more. Off you go.']],
    blue: { name: 'The blue letter', from: 'Genzo', sealed: 'Sealed. It isn\'t yours to read. Not yet.', address: ['~~~~~~, ~~~ ~~~~~~ ~~~~~ ~~~~~ ~~~~', 'H~~~~~, ~~~ s~~~~~ ~~~~~ M~~~~ F~~~', 'Hi~~~a, ~he sh~~~e ~nder M~~~t F~~i', 'Hina~a, the shr~ne under Mount F~ji', 'Hinata, the shrine under Mount Fuji'] },
    // Ren eats, and the way opens
    roads: {
      ren: ['...A cedar came down in the storm. On the bridge to the Tea Hills.', { text: '...Nobody asked me to move it. Nobody writes.', expr: 'grumpy', choices: [{ label: 'I\'m asking.', reply: '...Hm. That\'s one.' }, { label: 'Hiro wrote. Sort of.', reply: '...In bread. Hm. It counts.', expr: 'happy' }] }, '...You came up here twice. Hm. I\'ll get my saw.'],
      later: 'By evening, the road to the Tea Hills is clear.',
      title: 'The road is open',
      body: 'No more tree. The post boxes have letters for the hills.',
      smudge: 'The smudge on the blue letter has faded a little.',
      go: 'Keep riding',
    },
    // Ren and Aya mend the old bridge, with what was lying about
    bridge: {
      count: 'One. Two. Three. Did that one count? I\'ll count it.',
      later: 'One cedar. Forty-three planks. A week of hammering.',
      done: [['aya', { text: 'Forty-one, forty-two, forty-three. FORTY-THREE planks!', expr: 'happy', choices: [{ label: 'You counted them all?', reply: 'Twice! Big ones count as two.', expr: 'happy' }, { label: 'It looks strong.', reply: 'Forty-three planks strong!', expr: 'happy', emote: 'heart' }] }], ['ren', '...I know.'], ['aya', 'You counted?'], ['ren', '...From the hill.']],
      title: 'The Hanare Bridge',
      body: 'Thirty-one years. The Tea Hills and Inari Hill are a short ride apart again.',
      go: 'Ride over it',
    },
    // the road crew get their red at last
    akabashi: {
      title: 'The Akabashi Bridge',
      body: 'The last of the red is on, and it\'s dry, and the crew have opened the new road to the city. Over the bridge: the isles, Old Town and the harbour. The post boxes have letters for them.',
      go: 'Ride over it',
    },
    // the first twist
    blueBlack: {
      look: 'His fingers are blue-black, up to the second knuckle.',
      weather: { text: 'Lovely weather. Have you seen the weather? You should be out in it. Quickly.', expr: 'grumpy', emote: 'sweat', choices: [{ label: 'Your fingers...', reply: 'Ink? What ink? I\'ve ~never~ touched the stuff.', expr: 'grumpy' }, { label: 'Lovely weather.', reply: 'Isn\'t it? Off you go, then. Quickly.', expr: 'happy' }] },
      title: 'Blue-black',
      hand: 'genzo',
      paper: ['"Bread is not better than rice." Signed, Mio.', '"You play like a goat." Signed, Kichi.', '"You pray like a goat." Signed, Chiyo.', '"Not lonely." Signed, the Scarecrow.', '"I do not eat ducks." Signed, the Fox.', '"There is to be a festival." Signed, the Committee.', '"You have done well." Signed, His Lordship.'],
      after: 'All in one careful hand. People here are too proud to write first. So for forty years, somebody wrote first for them. Then his knees went, and the island went quiet.',
      go: 'Say nothing',
    },
    // straight after he's found out, Genzo changes the subject. Badly. talk: before the sheet comes off. reveal: what's under it. after: the card
    gift: {
      talk: [['genzo', 'You\'ll be wanting to get back to Old Town. Quickly. Before you think too hard about anything.'], ['genzo', 'Come here. Mind the oil.']],
      reveal: 'Under the sheet is a little red moped, polished like new.',
      lines: [['genzo', { text: 'Biscuit. Forty years I\'ve kept her running. Don\'t ask me why.', choices: [{ label: 'Why?', reply: 'I said don\'t ask.', expr: 'grumpy' }, { label: 'She\'s beautiful.', reply: 'She is. Don\'t tell her. She\'s bad enough already.', expr: 'happy' }] }], ['genzo', 'She knows every road on this island. Better than I do, these days.'], ['genzo', 'She pulls left. Steer right. Life advice.']],
      title: 'Biscuit',
      body: 'Genzo\'s little red moped is yours now. She knows every road on the island.',
      how: 'She\'s quicker than the red post scooter, and the shed has paint for her.',
      full: 'Your bag won\'t all fit on Biscuit just now. She\'s in the shed when you want her.',
      go: 'Ride her',
    },
    oldTown: {
      title: 'Old Town is talking',
      body: 'Lanterns over the square, a ferry on the water, and a bottle of blue-black on a desk. Now the isles have post for you, and it\'s a bit late to say they don\'t.',
      smudge: 'The smudge on the blue letter has nearly gone.',
      go: 'Keep riding',
    },
    isles: {
      title: 'The isles are talking',
      body: 'A picnic where it should be, boats on the water, and a light across the bay after dark. Now the road north wants clearing, and there\'s snow on it.',
      smudge: 'You can read all of the blue letter\'s address now.',
      go: 'Keep riding',
    },
    // Yuki gets her plough out at last
    plough: {
      later: 'A whole winter\'s snow. It takes her all morning.',
      title: 'The road north',
      body: 'The White Hills are open. The post boxes have letters for them, and some have been waiting a while.',
      go: 'Ride over it',
    },
    whiteHills: {
      title: 'The White Hills are talking',
      body: 'A hot bath, a man off the ice, a tower that\'s had an answer, and a lot of very full cats.',
      // said only when it's true: nothing else is in your bag
      last: 'There\'s only one thing left in your bag, and you\'ve had it since your first day.',
      smudge: '"Deliver it last. You\'ll know where."',
      go: 'Go',
    },
    // the second twist
    hinata: {
      reads: ['She looks at the handwriting for a long time.', 'She opens it. It doesn\'t take long to read. She reads it again.', 'Then she holds it out to you.'],
      title: 'The blue letter',
      hand: 'genzo',
      paper: ['Hinata.', 'I couldn\'t find the words, so I\'ve sent your grandchild instead.', 'They ride like you. I kept Biscuit running.', 'G.'],
      after: 'You\'ve never met your grandmother. Your mother left this island young, and never said why. And the letter that brought you here for the summer, from "a friend of your mother\'s", was in a careful hand, in blue-black. You didn\'t stop at his shed by chance. He didn\'t need a postman. He needed you to ride the whole island, meet everyone, and end up at this door.',
      big: 'You were the delivery.',
      go: 'Give it back',
      talk: [['hinata', 'Forty years. It\'s an hour\'s ride. And he sends it by post.'], ['hinata', { text: 'So you\'re the one who\'s been taking my corners.', choices: [{ label: 'Your corners?', reply: 'Mine. I wore them in. You\'re wearing them wrong.', expr: 'grumpy' }, { label: 'Sorry, Grandma.', reply: '...Grandma. Hm. Say it again when I\'m sitting down.', expr: 'happy', emote: 'heart' }] }], ['hinata', 'That stubborn, ink-fingered old goat.'], ['hinata', 'Well? Move up. And mind that thing, it pulls left. I should know. I\'m the one who bent it.']],
      // the last thing she says, if you didn't come up on Biscuit
      notBiscuit: 'Well? Move up. Where\'s Biscuit? Never mind. Mind the corners.',
      ride: 'The sun\'s going down. It\'s all downhill from here.',
      hint: 'Hinata is riding with you. Take her home.',
    },
    // the two of them, after forty years
    home: {
      talk: [['genzo', 'You\'re late.'], ['hinata', 'Forty years. You\'re the postman.'], ['genzo', 'Biscuit still pulls left.'], ['hinata', 'I know. I bent it.'], ['genzo', 'You said that was the road.'], ['hinata', 'It was a very bad road.'], ['genzo', '...I kept it running.'], ['hinata', 'I read that. You could have walked, you know.'], ['genzo', 'My knees...'], ['hinata', 'Forty YEARS ago, you old goat.'], ['genzo', { text: '...Is there any tea?', choices: [{ label: 'I\'ll put the kettle on.', reply: 'Good. You\'re the only one here with working knees.', expr: 'happy' }, { label: 'Say something nice first.', reply: '...The tea would be nice.', expr: 'grumpy' }] }], ['hinata', 'There\'s something in that box behind you. I can see it from here. It won\'t shut.']],
      // when Okami's letter has come home with Hinata (y3, prompt 19), it's read here, after this line
      okami: { after: 'Forty YEARS ago, you old goat.', talk: [['genzo', 'And one from Okami. "Your knees. My hot spring." The ninth time of asking.'], ['hinata', 'Then go. I\'ll come and hold the towel.'], ['genzo', 'My knees are fine. They\'ve retired.']] },
      hint: 'The box by the door. It won\'t shut.',
    },
    // the third twist. A page at a time, and every one in somebody's own terrible hand
    everyone: {
      title: 'For Genzo',
      pages: [
        ['Your g\'s give you away, you old fool. Haru', 'Mio has never said "not better" in her life. She says "worse". I kept it in the flour anyway. Hiro', 'It was a lovely letter. Hiro can\'t spell half of it. Lovely breeze. Mio', 'In my day, you signed your own letters. And we liked it. Tetsu'],
        ['...Knew. ...Hm. Ren', 'Four hundred and twelve letters in your hand. I counted. Big ones count as two. Aya', 'DEER GENZO. THE SCARECROW SAYS HI. I NO IT WAS YOU. I AM SIX NOT STOOPID. KENTA', 'You moved my rook, you goat. Set them up again when you\'re passing. Chiyo'],
        ['Today\'s fortune: great misfortune. For you. Thirty-one years, and thank you. Kichi', 'There is no Committee. I knew by lantern twelve. I made them anyway. Akari', 'You owe me for forty years of ink. I\'ll say no more. Kuro', 'Excellent hand. Terrible behaviour. See me after class. Mr Sato'],
        ['YOU ONCE WROTE TO ME AS A FISH. I KEPT IT. UO', 'My bottles kept coming back with the spelling fixed. Was that you? Nami', 'Your knees. My hot spring. Tenth time of asking. Okami', 'Report 1,111. The postmaster has lovely handwriting. Nothing further to report. Kaze'],
        ['To the Postmaster. His Lordship left thirty years ago. I know who it is who says I have done well.', 'Please don\'t stop.', 'Tono'],
      ],
      next: 'Next',
      close: 'Put them down',
      talk: [['genzo', 'Who told them?'], ['hinata', 'Nobody told them. Every one of them thinks they\'re the only one who knows.'], ['genzo', 'Forty years I\'ve carried the post on this island. Not one letter with my name on it.'], ['hinata', 'You never wrote first.'], ['genzo', 'I wrote first for EVERYONE!'], ['hinata', 'Not as yourself.'], ['genzo', '...No.']],
      you: [{ text: 'You read them, you know. All of them.', choices: [{ label: 'Only the open ones.', reply: 'They were ALL open ones. I know my own glue.', expr: 'grumpy' }, { label: 'Every word.', reply: 'Good. Somebody should.', expr: 'happy' }] }, '"Nobody ever knows." Everybody reads them. Why do you think I wrote them so well?', 'Biscuit was always going to be yours. It pulls left. You\'ll get used to it.'],
      festival: 'That night there\'s a festival, by order of a Committee that nobody can find.',
      last: 'The island is talking again.',
    },
    // Chiyo and Kichi, at last at the same table, with both their boards
    boards: {
      first: [['kichi', 'Your rook is on my side of the board.'], ['chiyo', 'It is not. Look at your own, you goat.'], ['sana', 'They don\'t match.']],
      second: [['kichi', 'Thirty-one years, and neither of us has ever won. Not once.'], ['chiyo', 'Somebody has been moving the pieces.'], ['sana', 'Who sees the letters?']],
      third: [['chiyo', { text: 'Not you. You\'ve been here a week.', choices: [{ label: 'It wasn\'t me!', reply: 'I said not you. Listen when you\'re cleared.', expr: 'grumpy' }, { label: 'Then who?', reply: 'Somebody with a steady hand and no shame.', expr: 'grumpy' }] }], ['chiyo', 'Set them up again. To my face this time, goat.']],
      title: 'The hills are talking',
      body: 'Two old friends at one table, and nobody between them to move the pieces.',
      smudge: 'The smudge on the blue letter has faded a little more.',
      go: 'Keep riding',
    },
  },
  // turns: it swings round behind Biscuit, which is the main camera. side: how far off to one side it sits. swing: how quickly
  // it catches up. lead: how far ahead of Biscuit it looks, in seconds of riding
  cameras: [
    { name: 'Follows you', turns: true, side: .5, swing: 1.3, lead: .42, note: 'The camera turns with you, a little late, so the world swings round.' },
    { name: 'Fixed', turns: false, side: 0, swing: 3, lead: .42, note: 'North stays up, and you push the way you want to go.' },
  ],
  ui: {
    title: 'Letters from Hibari',
    version: '0.287v - Breathing room', // the number and short name of this version. See VERSIONS.md
    loading: 'Building the island...',
    needCanvas: 'This browser could not start the picture. Try a recent Chrome, Safari or Firefox.',
    // the same, a second time within a minute: the game doesn't load again by itself, or it could go round and round
    picturesLost: 'The browser keeps dropping the game\'s pictures. Your game is saved: close a few tabs, then reload this page.',
    // a save that had something in it the game couldn't use (the audit of 10 November, 1.4)
    saveMended: 'Part of your saved game couldn\'t be read, so it was left out. The old save is kept aside in this browser.',
    honkButton: 'Honk',
    honked: 'Beep beep!',
    mapButton: 'Map',
    bagButton: 'Bag',
    pilotButton: 'Auto',
    pages: {
      title: 'A lost page',
      count: (n, of) => `Lost pages: ${n} of ${of}`,
      next: 'Next page',
      // the same line over and over, in someone else's hand
      words: {
        p1: ['Hiro. Bread is not better than rice.', 'Hiro. Bread is not better than rice.', 'Hiro. Bread is not better than rice.', 'Mio. Mio. Mio. Her M is rounder than that.'],
        p2: ['(forty lines crossed out)', 'Nice ducks. Nice ducks. Nice ducks.', 'He\'d have written that himself, if he could get past the crossing out. Leave it.'],
        p3: ['Scarcrow.', 'Scare crow.', 'Scarecrow. Good. Now write like one.'],
        p4: ['You play like a goat.', 'You play like a goat. Too polite.', 'YOU PLAY LIKE A GOAT. There.'],
        p5: ['You pray like a goat.', 'She won\'t be able to leave that alone. Neither will he.'],
        p6: ['By order of the Lord. By order of the Lord.', 'His Lordship wouldn\'t say please.', 'He would say "well done", though. Somebody ought to.'],
        p7: ['The Committee requires. The Committee requires.', 'Who\'s on the Committee? Nobody needs to know that.'],
        p8: ['Hinata.', 'Hinata.', 'Hinata.', '(the rest of the page is blank)'],
      },
    },
    // the cameras round the island, and the stickers on your helmet
    // in the ring of a post box or the shed: they open when you ask, like the cameras
    doors: {
      box: { keys: 'Press E to open the post box', touch: 'Tap here to open the post box' },
      shed: { keys: 'Press E to go into the shed', touch: 'Tap here to go into the shed' },
      ferry: { keys: 'Press E for the ferry', touch: 'Tap here for the ferry' },
      rack: { keys: 'Press E to change what you ride', touch: 'Tap here to change what you ride' },
    },
    // Island works, in Genzo's shed, and the vehicle racks it builds (0.283v)
    works: {
      open: 'Island works',
      title: 'Island works',
      note: 'Coins can build things. They stay built.',
      buy: 'Build',
      have: 'Built',
      short: 'Not enough coins',
      later: 'Not yet',
      back: 'Back to the shed',
      rackTitle: 'A vehicle rack',
      rackNote: 'What would you like to ride from here?',
      rackOn: 'Riding it',
      rackFull: 'Your post won\'t all fit on that',
      built: name => `Built: ${name}.`,
    },
    stickers: {
      title: 'Your helmet',
      take: { keys: 'Press C to take a picture', touch: 'Tap here to take a picture' },
      again: { keys: 'Press C to take another', touch: 'Tap here to take another' },
      found: (n, of) => `Sticker ${n} of ${of}`,
      first: { keys: 'It\'s on your helmet now. Press H to have a look.', touch: 'It\'s on your helmet now. Your bag has a button to have a look.' },
      count: (n, of) => `Stickers on your helmet: ${n} of ${of}`,
      help: 'Ride up to a camera and take a picture. It goes on your helmet.',
      look: 'Look',
      drag: 'Drag it to turn it round',
      unknown: 'You haven\'t found this one yet. Look for a camera on a tripod.',
      old: { name: 'An old sticker', before: 'It came with the helmet. It\'s too faded to make out.', after: 'It came with the helmet. It was hers, and so was Biscuit.' },
      names: { postoffice: 'The post office', falls: 'Otaki Falls', mill: 'The watermill at Mizuno', rows: 'The Tea Rows', inari: 'Inari Shrine', seagate: 'The gate in the sea', square: 'Minato Square', castle: 'Castle Hill', harbour: 'Minato Harbour', lighthouse: 'Lighthouse Isle', sakura: 'Sakura Isle', fuji: 'The shrine under Fuji' },
    },
    shed: {
      title: 'Genzo\'s shed',
      vehicles: 'Vehicles',
      engine: 'Engine',
      moped: 'Biscuit\'s paint',
      notForSale: 'Not for sale',
      helmet: 'Helmet',
      boxes: n => `${n} box${n === 1 ? '' : 'es'}`,
      kmh: n => `${n} km/h`,
      good: 'Good',
      bad: 'Not so good',
      from: 'It was',
      ride: 'Ride it',
      riding: 'You\'re on it',
      buy: 'Buy it',
      later: 'Not here yet',
      noRoom: 'What you\'re carrying won\'t fit in that one.',
      noEngine: 'No engine',
      seat: 'Seat for a passenger',
      speedBar: 'Speed',
      offRoad: 'Off the road',
      turning: 'Turning',
      room: 'Room',
      engineNext: ['A bit quicker', 'Quicker still', 'As quick as it goes'],
      engineFull: 'As quick as it goes',
      short: 'Not enough coins',
      toGo: n => `${n} more to go`,
      go: 'Back on the road',
      keys: 'Left and right to look, up for all of them. Enter to buy or ride, E for the engine, 4 for your helmet\'s colour.',
      keysBiscuit: 'Left and right to look, up for all of them. Enter to buy or ride, E for the engine, 3 and 4 for paint.',
      // every vehicle at once (0.250v): the button that shows them, the one that goes back, and what it says under one that's yours
      all: n => `All ${n}`,
      one: 'One at a time',
      yours: 'Yours',
      keysAll: 'Arrows to move, Enter to look closer.',
      // what Genzo says as you come in: any time, then only while the sheet's still on, then only once Biscuit's yours. Any other line about Biscuit
      // waits until then too
      hello: ['Coins? Good. Somebody ought to spend some.', 'That helmet\'s older than you are. Leave the old sticker alone.'],
      helloSheet: ['Saving up? Good. Money\'s like knees. Use it while you\'ve got it.', 'Leave the sheet alone. That one\'s not for sale.'],
      helloBiscuit: ['Biscuit pulls left. I can\'t fix that. Everything else, I can.', 'Forty years I\'ve kept that thing running. Don\'t ask me why.'],
      boughtVehicle: ['It\'s yours. Bring it back in one piece.', 'More room, more post. Mind your back. I didn\'t.', 'Somebody looked after that once. Your turn now.'],
      rideVehicle: ['Off you go, then.', 'Biscuit won\'t mind. Biscuit will sulk.', 'Mind the corners. They\'re wider than you think.'],
      boughtEngine: ['Listen to that. Same noise, but quicker.', 'It was never meant to go this fast. Don\'t tell anyone.'],
      boughtPaint: ['Lovely. It won\'t make you any better at corners.', 'Hm. In my day it came in red.'],
    },
    pilot: {
      on: { keys: 'Auto takes you along the trail. Steer any time to take over.', touch: 'Auto takes you along the trail. Use the stick any time to take over.' },
      onBiscuit: { keys: 'Biscuit knows the way. Steer any time to take over.', touch: 'Biscuit knows the way. Use the stick any time to take over.' },
      choose: { keys: 'Click an address, or press its number, to go there first.', touch: 'Tap an address to go there first.' },
      driving: 'Auto is driving',
      drivingBiscuit: 'Biscuit is driving',
      you: 'You\'re driving',
      nowhere: 'Nowhere to be just now.',
      done: 'All done. Back to you.',
      here: 'Here we are. Back to you.',
      stuck: 'Auto can\'t see a way through. Over to you.',
      waited: 'Auto has been held up a long time. Over to you.',
    },
    // a note for the maker, on N (prompt 53). choices: what a note can be about, each with the name it's filed under. status: how a note stands
    feedback: {
      title: 'A note for the maker',
      choices: [['broke', 'Something broke'], ['looks', 'Looks wrong'], ['lost', 'Not sure what to do'], ['riding', 'Riding feels off'], ['pace', 'Too slow or too far'], ['hard', 'Too hard or too easy'], ['sound', 'Sound or music'], ['slow', 'Runs slowly'], ['idea', 'An idea']],
      write: 'Say more, if you like. Or just tick one and send.',
      goes: version => `This picture goes with it, and where you are. ${version}`,
      send: 'Send',
      close: 'Close',
      empty: 'Tick one, or write a line.',
      sent: id => `Sent. Thank you. It's note ${id}.`,
      kept: 'Nobody was at the desk, so your note is kept in this browser. It will be sent when somebody is.',
      yours: 'Notes so far',
      // notes that couldn't be sent and are still in this browser. why: what the desk answered, for whoever looks into it
      unsent: (n, why) => `${n} ${n === 1 ? 'note is' : 'notes are'} kept in this browser, not sent yet${why ? ` (${why})` : ''}.`,
      retry: 'Send now',
      sentNow: n => `Sent ${n === 1 ? 'it' : `all ${n}`}. Thank you.`,
      status: { open: 'waiting', 'in-progress': 'being looked at', waiting: 'needs an answer', resolved: 'done' },
    },
    // the title card (0.250v): up when the game loads, and on Esc or Menu. Nothing moves while it's up. keyList: what every key does
    menu: {
      button: 'Menu',
      start: 'Start',
      go: 'Continue',
      fresh: 'New game',
      freshSure: 'Start a new game? This one is forgotten for good. Save it to a file first if you might want it back.',
      freshYes: 'Yes, start a new game',
      keys: 'Keys',
      sound: 'Sound',
      // once the game's been finished: the camera and free ride
      again: 'Play again',
      on: 'On',
      off: 'Off',
      // the Sound page (prompt 80): everything on or off, how loud the sound and the music are, and which music
      allSound: 'All sound',
      soundLevel: 'Sound',
      musicLevel: 'Music',
      levelNote: 'Left and right, or click a bar. Sound is the engine, the horns and the island; music is the tunes.',
      // the recorded music (prompt 61), or the music made in code as before
      music: 'Which music',
      recorded: 'Recorded',
      coded: 'Made in code',
      back: 'Back',
      where: 'Your game is kept in this browser. Save it to a file to keep a copy, or to carry on in another browser.',
      // after the browser dropped the game's pictures and the game loaded again by itself (0.256v)
      cameBack: 'The browser dropped the game\'s pictures, so the game loaded again. You\'re where you left off.',
      save: 'Save to a file',
      load: 'Load from a file',
      saved: name => `Saved as ${name}. Look in your downloads.`,
      notOurs: 'That file isn\'t a saved game of Letters from Hibari.',
      noRoom: 'This browser wouldn\'t take that file. Nothing has changed.',
      loadHas: (done, stamps, coins) => `This file has ${done} ${done === 1 ? 'delivery' : 'deliveries'} made, ${stamps} stamps and ${coins} coins.`,
      loadWhat: (name, when, version) => [name, when && `saved on ${when}`, version && `in ${version}`].filter(Boolean).join(', '),
      loadOver: done => `Loading it replaces the game in this browser, which has ${done} ${done === 1 ? 'delivery' : 'deliveries'} made.`,
      loadYes: 'Load it',
      keyList: [
        ['Left, Right', 'Steer'],
        ['Up', 'Go'],
        ['Down', 'Brake, then back up'],
        ['Shift', 'Hold it to ride gently'],
        ['Space', 'Honk. Riding past someone with a plain letter for them: throw it'],
        ['E', 'Open a post box or the shed, or call the ferry'],
        ['B', 'Your bag'],
        ['M', 'The map. On a platform, it calls a train'],
        ['G', 'Auto: your ride follows the trail by itself'],
        ['1 to 9', 'Which address is next'],
        ['C', 'Take a picture at a camera'],
        ['H', 'Your helmet and its stickers'],
        ['R', 'Peek at a letter in your bag'],
        ['V', 'The arcade feel, on or off'],
        ['N', 'A note for the maker: what broke, what you liked'],
        ['Esc', 'This menu. The game waits'],
      ],
      keyFree: ['F', 'Free ride: go anywhere, even over water'],
      keyNotes: ['W, A, S and D steer too. On a train or the ferry, left and right look around, and Space skips the ride.'],
      touch: 'Push the stick the way you want to go. Honk clears the road. Bag, Map, Auto and Menu are under the small map.',
    },
    mapTitle: 'The map',
    mapHelp: 'It draws itself as you ride. Click to put a waypoint down, and click it again to take it away. The wheel or + and \u2212 zoom, and you can drag it about. K hides the key.',
    mapHelpTest: 'For testing: Shift-click anywhere to go there.',
    // a waypoint you put on the map yourself (prompt 84): it gets its own trail, and Auto goes there
    waypoint: { reached: 'You\'re at your waypoint.' },
    // the paper map's buttons and key. layers: each kind of mark the key lists, which a click hides or shows again
    map: {
      whole: 'Whole map', key: 'Key', hide: 'Hide',
      layers: { places: 'Place names', jobs: 'Deliveries', boxes: 'Post boxes', shed: 'Genzo\'s shed', rail: 'Stations and trains', ferry: 'The ferry', torii: 'Torii', cameras: 'Cameras' },
    },
    endingButton: 'Try the ending',
    close: 'Close',
    tapOn: 'Press any key',
    tapOnTouch: 'Tap',
    box: {
      title: 'The post box',
      room: 'In your bag',
      empty: 'Nothing in here just now.',
      takeAll: 'Take them and go',
      takeOne: 'Take it and go',
      done: 'Back on the road',
      from: 'from',
      taken: 'In the bag',
      take: 'Take',
      full: 'No room',
      waiting: 'Waiting to be picked up',
      help: 'Drag a letter into one of your boxes, or click it to put it in the best one. Drag it back to put it back.',
      keys: 'A number takes a letter or puts it back. Enter takes what fits and goes. R turns what you\'re holding.',
    },
    // a look at a letter from the road, with R (0.278v)
    peek: {
      toast: { keys: from => `Letter from ${from}. Press R to peek`, touch: from => `Letter from ${from}. Tap to peek` },
      none: 'No letter to read in your bag just now.',
      more: (n, of) => `Letter ${n} of ${of}. Left and right for the others.`,
    },
    bag: {
      title: 'Your bag',
      empty: 'Nothing to deliver just now.',
      read: 'Read',
      go: 'Go',
      from: 'from',
      next: 'What\'s next',
      arrow: 'Trails',
      arrowOn: 'Full',
      arrowQuiet: 'Quiet',
      arrowOff: 'Off',
      arrowHelp: 'Full: darts all the way. Quiet: none along a straight road you know. Off: none at all.',
      sound: 'Sound',
      soundOn: 'On',
      soundOff: 'Off',
      care: 'Care',
      swift: 'Swift',
      test: 'For testing',
      speed: fps => `For testing (${fps} frames a second)`,
      gates: 'Torii gates',
      gatesHelp: 'One on every island. Ride between the posts.',
      nextTune: 'Next tune',
      toDusk: 'Skip to dusk',
      toRain: 'Skip to rain',
      back: 'Back',
      nobody: 'Nobody ever knows.',
    },
    // the railway: its stations, and what the station card says
    rail: {
      stations: { hibari: 'Hibari', inari: 'Inari-mae', takimi: 'Takimi', chaya: 'Chaya', akagura: 'Akagura', akabashi: 'Akabashi', minato: 'Minato', oldtown: 'Old Town', castle: 'Castle-kita', fuji: 'Fuji', tobishima: 'Tobishima', inarihill: 'Inari', sakura: 'Sakura', lighthouse: 'Lighthouse', kagami: 'Kagami Lake', mizuno: 'Mizuno', inaho: 'Inaho', akaguraFarm: 'Akagura Farm' },
      title: name => `${name} station: where to?`,
      pick: { keys: 'Click a lit-up station, or press its number, and your train comes straight in. Esc: not now.', touch: 'Tap a lit-up station, and your train comes straight in.' },
      here: 'You are here',
      notNow: 'Not now',
      off: name => ({ keys: `All aboard for ${name}. Sit back and watch the island go by: left and right look around, and Space skips the ride.`, touch: `All aboard for ${name}. Sit back and watch the island go by, or skip the ride.` }),
      arrive: name => `${name}. Off you get.`,
      skip: 'Skip ride',
    },
    // the ferry (prompt 15): its ports, and what the port card and the notes say
    ferry: {
      ports: { minato: 'Minato Harbour', hibari: 'Hibari Port', shimizu: 'Shimizu Port', miharashi: 'Miharashi Port', sakura: 'Sakura Pier', lighthouse: 'Lighthouse Pier', fujiminami: 'Fuji-minami', oldtown: 'Old Town West' },
      title: name => `${name}: the ferry`,
      pick: { keys: 'Click a lit-up port, or press its number, and the ferry comes in. Esc: not now.', touch: 'Tap a lit-up port, and the ferry comes in.' },
      here: 'You are here',
      resting: 'The ferry\'s resting. Captain Nagi hasn\'t had a passenger in years.',
      nowhere: 'Nowhere the ferry goes is open yet.',
      off: name => ({ keys: `All aboard for ${name}. Sit back and watch the coast go by: left and right look around, and Space skips the crossing.`, touch: `All aboard for ${name}. Sit back and watch the coast go by, or skip the crossing.` }),
      arrive: name => `${name}. Watch your step.`,
      // Captain Nagi's lap of Hibari's bay (prompt 22), and what he says when you're back on the pier: before the ferry runs, and after
      lapOff: { keys: 'Once round the bay with Captain Nagi. Left and right look around, and Space skips.', touch: 'Once round the bay with Captain Nagi.' },
      lapEnd: ['Engine sounds lovely. One passenger. It\'s a start.', 'I\'ll run for real once there are a few more of you.'],
      lapEndRunning: ['Engine sounds lovely. Back to Minato with me. The regulars will be waiting.'],
    },
    // the cargo card: your vehicle, and everything aboard, each drawn whole across its boxes. places: what each place to carry things is called.
    // sizes: each size of parcel in words, by its [along, across]
    cargo: {
      title: 'Cargo',
      open: 'Cargo',
      places: { rack: 'Rack', basket: 'Basket', topBox: 'Top box', sidecar: 'Sidecar', tankBag: 'Tank bag', satchel: 'Satchel', box: 'Box', bench: 'Bench', seat: 'Seat', cabinet: 'Cabinet', bed: 'Bed', van: 'Inside', boot: 'Boot', back: 'Back', frunk: 'Front boot' },
      sizes: { '1,1': 'Small: 1 box', '2,1': 'Long: 2 boxes in a row', '3,1': 'Very long: 3 boxes in a row', '2,2': 'Big: 2 boxes by 2' },
      meters: { fragile: 'Fragile', warm: 'Warm', cold: 'Cold' },
      bulky: 'Bulky',
      forWho: (what, who) => `${what}, for ${who}`,
      placed: 'It\'s in the best box for now. Drag it somewhere else, or press Done.',
      placedTouch: 'It\'s in the best box for now. Drag it somewhere else, or tap Done.',
      move: 'Drag a parcel to move it. Or click it, then click where it goes.',
      moveTouch: 'Drag a parcel to move it. Or tap it, then tap where it goes.',
      keys: 'Drag, or arrows and Enter. R or a right-click turns what you\'re holding. Esc: done.',
      turn: 'Turn it',
      pack: 'Pack it for me',
      done: 'Done',
      inBox: 'In the post box',
      onTop: what => `Tied on top: ${what.toLowerCase()}. You're slower.`,
      empty: 'Nothing aboard.',
      seat: 'Hinata\'s seat',
      boxesFree: (free, all) => `${free} of ${all} box${all === 1 ? '' : 'es'} free`,
    },
    thanks: { delivered: 'Delivered', care: 'Care', swift: 'Swift', coins: 'coins', size: n => `${n} boxes`, trip: n => `${n} on one trip`, tip: 'A tip for the unicycle', toss: 'Clean toss', express: 'Express', registered: 'Registered' },
    // the kinds of post, as they're named on the bag, the post box card and the thank-you card (0.281v)
    kinds: { express: 'Express', registered: 'Registered' },
    // favours (0.282v): the board's second shelf, what each kind asks, and what's said along the way
    favours: {
      shelf: 'Favours',
      shelfNote: 'Nobody has to. Coins, and no stamps.',
      kinds: { clue: 'Find them', photo: 'Take a picture', weather: 'Night or rain', transit: 'By train or ferry', passenger: 'A lift', round: 'Morning round' },
      roundDone: 'A round done',
      // a morning round is addressed the way the last of the 76 to that person was, cut to its first two parts. These five read wrongly that
      // way (one was in Kenta's crayon, one was a riddle), so they're written out
      roundAddress: { mio: 'Mio. The watermill at Mizuno.', kenta: 'Kenta. By the well in Hibari.', ine: 'Granny Ine. The farm out west, with the goat.', tono: 'Old Tono. The castle gate.', nao: 'Nao. The ice stall at Shimizu Spring.' },
      roundsOpen: 'There\'s everyday post now: a few new things in the boxes each morning.',
      // what's said for a morning round, which has no words of its own
      roundThanks: [['Morning post! On the right morning, too.', 'It used to come on Thursdays. If it came.'], ['For me? Again? I could get used to this.'], ['That\'s today\'s? You\'re quicker than the old days.', 'Don\'t tell Genzo I said that.'], ['Post every morning. The island\'s gone mad. Lovely.']],
      pay: n => `${n} coins`,
      unknown: '???',
      found: name => `That's the one: ${name || 'the scarecrow'}.`,
      photoFirst: place => `It wants a picture first: the camera at ${place}.`,
      photoGot: name => `Got it. Now take it to ${name}.`,
      done: 'A favour done',
      bonus: { night: 'After dark', rain: 'In the rain', nightOrRain: 'Night or rain', train: 'By train', ferry: 'By ferry' },
    },
    // throwing a plain letter as you ride by (0.281v)
    toss: { keys: name => `Space: throw it to ${name}`, touch: name => `Tap: throw it to ${name}` },
    clock: { day: n => `Day ${n}` },
    // one torii on each island, named here, with its place on the road in assets/plan.js
    gates: {
      found: (n, of) => `Torii ${n} of ${of}`,
      first: 'There\'s one on every island.',
      names: { west: 'The farmlands', inari: 'Inari Hill', tea: 'The Tea Hills', fuji: 'Mount Fuji', lantern: 'Lantern Row', light: 'Lighthouse Isle', sakura: 'Sakura Isle', ring: 'Wajima', hanare: 'Hanarejima', tobiN: 'North Tobishima', tobiS: 'South Tobishima', red: 'Akabashi Isle', kojiW: 'West Kojima', kojiE: 'East Kojima' },
    },
    todo: {
      box: n => `The post box has ${n === 1 ? 'a letter' : n + ' letters'} for you.`,
      hand: (who, what) => `${who} has ${what}.`,
      nothing: 'Everything is delivered. Ride anywhere you like.',
    },
    hints: {
      ride: { keys: 'Left and right steer, up goes. Space honks. B opens your bag, M the map. G turns on Auto.', touch: 'Stick to ride. Honk clears the road. The Bag button shows your post, and Auto drives for you.' },
      box: { keys: 'Left and right steer, up goes. Ride into the ring by the red post box, and press E.', touch: 'Push the stick the way you want to go. Ride into the ring by the red post box, and tap Open.' },
      more: { keys: 'Space honks. B opens your bag, M the map.', touch: 'Honk clears the road. The Bag button shows your post.' },
      addresses: 'Everything in your bag has its own colour. Follow it along the road, or look for its dot on the small map.',
      // the first time something's handed over with more still aboard (0.251v): the clocks have just started again
      swiftAgain: 'The blue bar under an address is its Swift clock. Every stop fills them all up again, so carry as much as you like.',
      // the first time there's more than one trail (0.250v): which is which
      lead: { keys: 'The big trail is your next stop, and the small ones are where the rest go. Press a number, or click an address, to change which is next.', touch: 'The big trail is your next stop, and the small ones are where the rest go. Tap an address to change which is next.' },
      read: 'You can read any letter in your bag. Nobody ever knows.',
      newLetters: 'New post in the post boxes.',
      fragile: 'Fragile! Every bump costs care.',
      warm: 'Warm! It cools as you ride.',
      shed: 'Eighty coins! That\'s the red post scooter, in Genzo\'s shed by the post office.',
      trip: 'Two on one trip. People tip.',
      cold: 'Cold! It melts in the sun, and lasts longer in the shade.',
      bulky: 'Bulky! On two wheels you\'re slower while it\'s aboard.',
      long: 'Long! It takes two boxes in a row, along or across.',
      veryLong: 'Very long! Three boxes in a row. Only the kei truck, the post trike and the van have room for it inside.',
      big: 'Big! It takes four boxes, two by two.',
      onTop: 'Too big for your boxes, so it\'s tied on top, and you\'re slower. Something bigger from Genzo\'s shed would carry it inside.',
      onTopAgain: 'Tied on top. You\'re slower.',
      tooBig: (who, what, on) => `${who} has ${what}, but it won\'t fit in ${on}\'s boxes. With nothing else aboard, it can be tied on top. Or come back on something bigger.`,
      full: (who, what) => `${who} has ${what}, but there\'s no room. Come back with some, or move things round with Cargo in your bag.`,
      fullTouch: (who, what) => `${who} has ${what}, but there\'s no room. Come back with some, or move things round with Cargo in your bag.`,
      noSeat: 'No seat? I\'m not riding on that. Come back with something I can sit on.',
      // and when there is a seat, but it's full of post (0.281v)
      noRoom: 'There\'s a seat under all that, I suppose? Make some room. I don\'t ride on top of the post.',
      express: 'Express post: its clock doesn\'t start again when you stop. Take it first.',
      registered: 'Registered post: mind the bumps. It pays more if it arrives unmarked.',
      // the first rides on the train and the ferry (prompt 22)
      trainLesson: 'The mill\'s a long way. The train\'s quicker: ride onto Hibari station\'s platform, pick Mizuno, and it takes you right there.',
      trainLater: { keys: 'By road, then. M on any platform calls a train.', touch: 'By road, then. The map button on any platform calls a train.' },
      ferryLesson: { keys: 'This is how the ferry works: ride onto a pier and press E. Captain Nagi comes in to the pier and takes you.', touch: 'This is how the ferry works: ride onto a pier and tap the ferry button. Captain Nagi comes in to the pier and takes you.' },
      tip: n => `People love the unicycle: ${n} coins extra.`,
      wholeMap: 'Every torii on the island. Your map shows it all now.',
      puppy: { keys: 'Mochi only follows slow riders. Hold Shift to ride gently.', touch: 'Mochi only follows slow riders. Push the stick halfway.' },
      puppySat: 'Too fast for Mochi! He has sat down. Go back for him.',
      puppyFound: 'Mochi is following you. Take him home to Aya.',
      ice: 'Ice! Brake, and you keep sliding.',
      rocks: 'The rocks are off the bridge. You can ride straight over to the Tea Hills now.',
    },
    // what the signposts call the places they point to, on top of the place names below
    signs: { festival: 'Minato Square', postoffice: 'Post office', pond: 'Duck pond', mill: 'Watermill', cabin: 'Log cabin', inari: 'Inari Hill', tea: 'The Tea Hills', red: 'Akabashi Bridge', sakura: 'Sakura Isle', shrine: 'The shrine' },
    // the real end of the game
    end: {
      title: 'The island is talking again',
      body: 'Thanks for riding. The whole island is still out there, and Biscuit still knows the way.',
      tally: { stamps: 'stamps', torii: 'torii', pages: 'lost pages', stickers: 'stickers' },
      ride: 'Keep riding',
      again: 'Play again',
    },
    // for testing: what finishing opens up, without having to finish
    ending: {
      title: 'Pretend you\'ve finished',
      body: 'For testing only. Play the real ending, with every job done and everything found, or just open up what finishing opens up.',
      watch: 'Play the ending, with everything found',
      ready: n => `Getting the island ready: ${n} pictures to take`,
      plain: 'Finish the game',
      everything: 'Finish with every collectible',
    },
    again: {
      title: 'Play again',
      camera: 'Camera',
      free: 'Free ride',
      freeOn: 'On',
      freeOff: 'Off',
      locked: 'Locked',
      freeHow: { keys: 'Press F while riding to go anywhere, even over water.', touch: 'Tap Fly while riding to go anywhere, even over water.' },
      freeOffNote: 'Off for this game, so you stay on the ground.',
      freeLocked: 'Finish with every collectible to open this.',
      start: 'Start again',
      ride: 'Keep riding',
      forget: 'Forget the ending',
    },
    freeLocked: 'Free ride opens when you finish the game with every collectible.',
    freeOffNow: 'Free ride is off for this game.',
    flyButton: 'Fly',
    freeOn: 'Free ride: go anywhere',
    freeOff: 'Back on the ground',
    // the arcade feel, a test (prompt 44): V switches it
    arcadeOn: 'Arcade feel: on. Snappy, with drifts and hops. V for the plain ride',
    arcadeOff: 'Arcade feel: off. The plain ride. V brings the arcade feel back',
    // the postmark book (prompts 80 to 83)
    postmark: {
      title: 'Postmark book',
      tabPost: 'Post',
      tabBook: 'Postmark book',
      fresh: 'new!',
      count: (n, of) => `Postmarks: ${n} of ${of}`,
      inked: name => `${name}: a new postmark, inked and ready. Press it anywhere you like.`,
      press: 'Move the stamp with the mouse or the arrows, R to turn it. Click, or press E, to press it down. It stays where you put it.',
      waiting: n => `${n} postmark${n === 1 ? '' : 's'} still to press. Pick one from the tray.`,
      pressed: name => `${name}, pressed.`,
      none: 'No postmarks yet. Every post box has its own: open one with E.',
      day: n => `DAY ${n}`,
      close: 'Close',
      back: 'Back to the bag',
    },
    // the bag, as Pip's backpack (prompts 82 and 83)
    backpack: {
      title: 'Your bag',
      book: 'Postmark book',
      point: 'Point at a parcel to see who it\'s for, or click a space to pack.',
      empty: 'Nothing in your bag. Ride up to someone with post for you, or a post box.',
      free: 'Takes no room',
      torii: (n, of) => `Torii ${n}/${of}`,
      pages: (n, of) => `Pages ${n}/${of}`,
      stickers: (n, of) => `Stickers ${n}/${of}`,
      pack: 'Pack',
    },
    places: {
      plains: 'Inaho Plains', falls: 'Otaki Falls', lake: 'Kagami Lake', millford: 'Mizuno', westfarm: 'Nishi Farm', barnfarm: 'Akagura Farm', larkfield: 'Hibari', hayhollow: 'Wara Hollow', stonebridge: 'Akabashi Bridge',
      desert: 'The Tea Hills', drycreek: 'Chaya', oasis: 'Shimizu Spring', steps: 'Tobishima', snowland: 'The White Hills', fuji: 'Mount Fuji', frostholm: 'Yukimura', pinewatch: 'Matsumi', frozenlake: 'Koori Lake', watchpoint: 'Miharashi',
      festival: 'Minato Square', row: 'Lantern Row', rows: 'The Tea Rows', hanare: 'Hanarejima', shrine: 'Inari Shrine', ruins: 'Inari Hill', lighthouse: 'Lighthouse Isle', blossom: 'Sakura Isle', skerries: 'Kojima', palace: 'Castle Hill', oldtown: 'Old Town', square: 'Lantern Square', market: 'Fish Market', harbor: 'Minato Harbour',
    },
  },
};
// the sack can be read, by anyone nosy, a bit early. Nobody ever knows
CONTENT.jobs.find(j => j.id === 'z2').read = CONTENT.story.everyone.pages.flat();
