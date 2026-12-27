/* The vehicles you can ride, brought over from the vehicle lab (games/vehicle-lab, where the other 42 wait for a later update): how each is built,
   where it carries things, and where a passenger sits. How each one rides, what it costs and what it says about itself are in content.js, under
   garage.vehicles. A vehicle faces along local x, with its middle at the origin and its wheels on z = 0, the same as Biscuit and the traffic.
   In world units: 16 voxels to a unit, so anything thinner than about .03 disappears. */
'use strict';
Object.assign(MANIFEST.paints, {
  vTeal: [52, 156, 150], vTealDark: [34, 112, 112], vMint: [152, 216, 190], vSky: [116, 184, 232], vSkyDark: [70, 132, 186], vNavy: [44, 62, 112], vOlive: [116, 128, 74], vOliveDark: [84, 94, 56],
  vOrange: [240, 130, 50], vOrangeDark: [194, 96, 40], vYellow: [248, 204, 62], vYellowDark: [204, 158, 40], vPink: [242, 152, 178], vPinkDark: [204, 104, 136], vPlum: [130, 76, 142], vBrown: [122, 82, 54], vBrownDark: [84, 56, 42],
  vSilver: [188, 194, 206], vChrome: [226, 230, 236], vBlack: [46, 44, 56], vGrey: [112, 112, 124], vWhite: [246, 246, 240], vShade: [206, 208, 210], vRed: [216, 54, 46], vRedDark: [150, 36, 42], vGreen: [66, 150, 90], vGreenDark: [44, 104, 72],
  vSand: [228, 206, 158], vLeaf: [120, 182, 70], vLeafDark: [84, 146, 60], vWood: [190, 140, 86], vWoodPale: [222, 182, 124], vStraw: [232, 200, 110], vPaper: [240, 236, 224],
  vBread: [226, 172, 84], vBreadTop: [244, 212, 120], vIce: [190, 232, 244], vGlassLight: [120, 170, 200], vRubber: [62, 60, 70], vDog: [228, 176, 112], vDogLight: [250, 240, 224],
  cargoBox: [214, 172, 118], cargoTape: [176, 132, 82], cargoFragile: [214, 64, 52], cargoWarm: [236, 150, 70], cargoCold: [150, 206, 236], cargoSack: [226, 206, 160],
});
CP.Parts = (() => {
  // a solid wheel, standing on the ground. y: how far out from the middle
  const wheel = (m, M, x, y, r, t = .07, hub = 'stone') => {
    m.tube([x, y - t, r], [x, y + t, r], r, r, M('tyre'));
    m.tube([x, y - t - .006, r], [x, y + t + .006, r], r * .5, r * .5, M(hub));
  };
  // four of them. front, back: where along. out: how far from the middle
  const wheels = (m, M, front, back, out, r, t, hub) => {
    for (const x of [front, back]) for (const s of [-1, 1]) wheel(m, M, x, s * out, r, t, hub);
  };
  // a big thin wheel you can see through, for a bicycle
  const ring = (m, M, x, y, r, paint = 'tyre', hub = 'vGrey') => {
    m.arc([x, y, r], [1, 0, 0], [0, 0, 1], r, 0, 6.283, M(paint), .024, Math.max(12, Math.round(r * 44)));
    m.ball([x, y, r], .035, M(hub));
    for (let k = 0; k < 3; k++) { const a = k / 3 * 3.1416; m.tube([x - Math.cos(a) * r, y, r - Math.sin(a) * r], [x + Math.cos(a) * r, y, r + Math.sin(a) * r], .004, .004, M('vSilver')); }
  };
  // the rider leaning into a turn: turns a point of their upper body round the hip, about the line the vehicle points along. lean is in radians
  const tipper = (hx, y0, hz, lean) => {
    const c = Math.cos(lean), s = Math.sin(lean);
    return (x, y, z) => [x, y0 + (y - y0) * c - (z - hz) * s, hz + (y - y0) * s + (z - hz) * c];
  };
  // turning round a standing line at (cx, cy) by a radians: positive turns towards the vehicle's right (+y)
  const turner = (cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p => [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c, p[2]];
  };
  // a helmet on a head at (hx, hy, hz), its face turned by look radians: the stripe over the top and the visor. With no look, the same boxes
  // as ever; turned, thin tubes along the way it faces, as a box can't turn (prompt 47)
  const helmetTrim = (m, M, hx, hy, hz, look, stripe, front, back, visorAt) => {
    if (!look) {
      m.box(hx + back, hy - .03, hz - .01, hx + front, hy + .03, hz + .19, M(stripe));
      m.box(hx + visorAt, hy - .1, hz, hx + visorAt + .09, hy + .1, hz + .03, M('woodDark'));
      return;
    }
    const t = turner(hx, hy, look);
    m.tube(t([hx + back, hy, hz + .15]), t([hx + front, hy, hz + .15]), .035, .035, M(stripe));
    m.tube(t([hx + visorAt + .05, hy - .1, hz + .015]), t([hx + visorAt + .05, hy + .1, hz + .015]), .025, .025, M('woodDark'));
  };
  /* Pip's backpack (prompts 82 and 83), in the colours of the user's picture: mustard canvas, its flap a shade darker, brown straps over the
     shoulders and the red post badge. Two fat tubes up the back, so it's wider than it is deep. hip and shoulder: [x, z] of the body's line;
     tip: how the body leans and turns, so the pack goes with it */
  const backpack = (m, M, hx, hz, sx, sz, y, tip, k = 1) => {
    const P = M('pack', [214, 160, 46]), D = M('packDark', [184, 128, 36]), F = M('packStrap', [104, 64, 42]), ax = sx - hx, az = sz - hz, len = Math.hypot(ax, az), ux = ax / len, uz = az / len, nx = -uz, nz = ux;
    const on = (a, out, side = 0) => tip(hx + ux * a + nx * out * k, y + side * k, hz + uz * a + nz * out * k);
    for (const side of [-.055, .055]) m.tube(on(.03, .2, side), on(.24, .2, side), .1 * k, .09 * k, P);
    m.tube(on(.21, .19), on(.27, .17), .112 * k, .106 * k, D);
    for (const side of [-.09, .09]) m.tube(on(.26, .12, side), on(.32, -.02, side), .025, .025, F);
    m.ball(on(.14, .3), .035 * k, M('packBadge', [216, 58, 46]));
  };
  // whoever's riding: Pip, in your helmet. hip and shoulder are [x, z]. hand: [x, how far out, z]. feet: [knee, ankle] for each side, each [x, z], or one pair
  // for both. lean: how far the body tips into a turn. The hands stay on the bars and the feet stay down, and everything above the hip goes over.
  // look: how far the head turns into a turn, in radians; the shoulders turn part of that way (prompt 47)
  const pip = (m, M, o) => {
    const { hip, shoulder = [hip[0] + .09, hip[1] + .34], hand, feet, y = 0, hat = 'helmet', hatPaint = 'helmet', stripe = 'helmetDark', k = 1, lean = 0, look = 0 } = o, J = M('jacket'), L = M('jacketDark'), S = M('pipSkin');
    const [hx, hz] = hip, [sx, sz] = shoulder, leanTip = tipper(hx, y, hz, lean), twist = look ? turner(hx, y, look * CONTENT.garage.arcade.look.shoulders) : null, tip = twist ? (a, b, c) => twist(leanTip(a, b, c)) : leanTip;
    m.tube([hx, y, hz], tip(sx, y, sz), .16 * k, .12 * k, J);
    for (const s of [-1, 1]) {
      if (hand) {
        m.tube(tip(sx, y + s * .13 * k, sz - .04), [hand[0], y + s * hand[1], hand[2]], .045, .04, J);
        m.ball([hand[0] + .01, y + s * hand[1], hand[2]], .05, S);
      }
      const here = s < 0 ? feet[0] : feet[1] || feet[0], [knee, ankle] = here, out = y + s * .13 * k;
      m.tube([hx + .02, y + s * .1 * k, hz], [knee[0], out, knee[1]], .065, .055, L);
      m.tube([knee[0], out, knee[1]], [ankle[0], out, ankle[1]], .055, .045, L);
      m.box(ankle[0] - .05, out - .05, ankle[1] - .08, ankle[0] + .13, out + .05, ankle[1], M('tyre'));
    }
    if (o.pack !== false) backpack(m, M, hx, hz, sx, sz, y, tip, k);
    const [hx2, hy, hz2] = tip(sx + .04, y, sz + .15);
    m.ball([hx2, hy, hz2], .125 * k, S);
    if (hat === 'helmet') {
      m.ball([hx2 - .02, hy, hz2 + .04], .15 * k, M(hatPaint), { squash: [1.06, 1, .9] });
      helmetTrim(m, M, hx2, hy, hz2, look, stripe, .15, -.17, .12);
    } else if (hat === 'straw') {
      m.tube([hx2, hy, hz2 + .08], [hx2, hy, hz2 + .11], .25, .25, M(hatPaint));
      m.ball([hx2, hy, hz2 + .11], .12, M(hatPaint));
    }
  };
  // sitting on a moped, the way Pip sits on Biscuit
  const onMoped = (m, M, o = {}) => pip(m, M, { hip: [-.26, .64], hand: [.4, .27, .9], feet: [[[.06, .46], [.08, .38]]], ...o });
  // sitting at a car's wheel, for anything with no roof: head and shoulders, in your helmet
  const atWheel = (m, M, x, y, z) => {
    m.tube([x, y, z], [x + .04, y, z + .3], .15, .11, M('jacket'));
    m.ball([x + .07, y, z + .44], .115, M('pipSkin'));
    m.ball([x + .05, y, z + .48], .13, M('helmet'), { squash: [1.06, 1, .86] });
    m.box(x - .09, y - .03, z + .46, x + .19, y + .03, z + .62, M('helmetDark'));
    m.tube([x + .05, y - .13, z + .24], [x + .34, y - .12, z + .16], .04, .035, M('jacket'));
    m.tube([x + .05, y + .13, z + .24], [x + .34, y + .12, z + .16], .04, .035, M('jacket'));
    m.tube([x + .36, y - .13, z + .08], [x + .36, y + .13, z + .22], .02, .02, M('vBlack'));
  };
  // the part of a car or van above its waist: glass all round, narrowing to a painted roof. From the back of the base to the front of it
  const cabin = (m, M, back, front, topBack, topFront, wide, topWide, z0, z1, roof, glass = 'carGlass') => {
    const c = [[back, -wide, z0], [front, -wide, z0], [front, wide, z0], [back, wide, z0]], d = [[topBack, -topWide, z1], [topFront, -topWide, z1], [topFront, topWide, z1], [topBack, topWide, z1]], from = [(back + front) / 2, 0, (z0 + z1) / 2];
    for (let k = 0; k < 4; k++) m.face([c[k], c[(k + 1) % 4], d[(k + 1) % 4], d[k]], M(glass), { from });
    m.face(d, M(roof), { normal: [0, 0, 1] });
    m.box(topBack, -topWide, z1 - .01, topFront, topWide, z1 + .03, M(roof));
    for (const s of [-1, 1]) for (const [a, b] of [[back, topBack], [front, topFront], [(back + front) / 2, (topBack + topFront) / 2]]) m.tube([a, s * wide, z0], [b, s * topWide, z1], .018, .018, M(roof));
  };
  // headlamps and tail lamps. front, back: where along. out: how far from the middle. z: how high
  const lamps = (m, M, front, back, out, z, r = .06) => {
    for (const s of [-1, 1]) {
      m.ball([front, s * out, z], r, M('lamp'));
      m.ball([back, s * out, z], r * .8, M('flagRed'));
    }
  };
  // Hinata, sitting up beside you or behind you, wherever there's a seat. Biscuit has its own way of carrying her: MANIFEST.models.pillion
  const sits = (m, M, x, y, z) => {
    const L = MANIFEST.people.hinata, coat = M('hinataCoat', L.coat), skin = M('hinataSkin', L.skin), hair = M('hinataHat', L.hatColor);
    m.tube([x, y, z], [x + .04, y, z + .32], .14, .11, coat);
    for (const s of [-1, 1]) m.tube([x + .03, y + s * .12, z + .28], [x + .22, y + s * .14, z + .16], .04, .035, coat);
    m.ball([x + .06, y, z + .45], .11, skin);
    m.ball([x + .04, y, z + .49], .11, hair);
    m.ball([x - .05, y, z + .57], .05, hair);
  };
  // something you're carrying, filling the boxes it's in, a little way in from their edges. kind: what sort of thing it is, which decides how it looks
  const parcel = (m, M, kind, x0, y0, x1, y1, z) => {
    const ix = (x1 - x0) * .1, iy = (y1 - y0) * .1, a = x0 + ix, b = x1 - ix, c = y0 + iy, d = y1 - iy;
    if (kind === 'letter') {
      // a little bundle of letters standing up, tied with string
      m.box(a, c, z, b, d, z + .14, M('envelope'));
      m.box((a + b) / 2 - .02, c - .005, z, (a + b) / 2 + .02, d + .005, z + .15, M('envelopeSeal'));
      return;
    }
    if (kind === 'sack') {
      m.ball([(a + b) / 2, (c + d) / 2, z + .1], Math.min(b - a, d - c) * .5, M('cargoSack'), { squash: [Math.max(1, (b - a) / (d - c)), Math.max(1, (d - c) / (b - a)), .7] });
      return;
    }
    const h = Math.min(.26, Math.max(.14, Math.min(b - a, d - c) * .8)), top = { fragile: 'cargoFragile', warm: 'cargoWarm', cold: 'cargoCold' }[kind];
    m.box(a, c, z, b, d, z + h, M(kind === 'cold' ? 'cargoCold' : 'cargoBox'));
    m.box(a - .004, (c + d) / 2 - .02, z + h - .002, b + .004, (c + d) / 2 + .02, z + h + .01, M(top || 'cargoTape'));
  };
  return { wheel, wheels, ring, turner, helmetTrim, backpack, pip, onMoped, atWheel, cabin, lamps, sits, parcel };
})();

/* Each vehicle: model(m, M, o) builds it, with o.frame for the picture of its moving legs and o.lean for how far the rider leans, in radians.
   places: where it carries things. Each is a grid of boxes, cols of them along the vehicle (back to front) and rows across it, laid out between
   x0 and x1 along it and y0 and y1 across it, with the floor at z. hidden: a closed box or a boot, so what's in it doesn't show. Its name is a word
   in content.js (ui.cargo.places). seat: where Hinata sits. 'pillion' is Biscuit's own way of carrying her, { at } is a seat you can see, { inside }
   is a seat behind glass, and no seat means she won't get on. takes: the boxes she sits in, as [place, col, row], which can't hold anything while
   she's aboard. top: where something too big for any box rides, strapped on: [how far along, how high]. */
MANIFEST.vehicles = (() => {
  const { wheel, wheels, ring, pip, onMoped, atWheel, cabin, lamps } = CP.Parts;
  // the usual step-through: a low floor, a shield for the legs, and a round back end
  const scoot = (m, M, o) => {
    const { body, trim = body, seat = 'woodDark', r = .2, rear = -.5, front = .56, t = .08 } = o, B = M(body), T = M(trim);
    wheel(m, M, rear, 0, r, t);
    wheel(m, M, front, 0, r, t);
    m.box(-.16, -.14, .26, .3, .14, .33, M('vRubber'));
    m.tube([.28, 0, .28], [.42, 0, .74], .16, .1, B);
    m.ball([-.44, 0, .46], .27, B, { squash: [1.25, 1, .62] });
    m.ball([-.02, 0, .3], .22, T, { squash: [1.5, .9, .36] });
    m.ball([front, 0, .38], .2, T, { squash: [1.15, .74, .55] });
    m.box(-.62, -.16, .58, -.08, .16, .66, M(seat));
    m.ball([.5, 0, .74], .085, M('lamp'));
    m.tube([.42, 0, .74], [.4, 0, .9], .03, .03, M('tyre'));
    m.tube([.4, -.31, .9], [.4, .31, .9], .03, .03, M('tyre'));
    m.ball([-.76, 0, .46], .06, M('flagRed'));
  };
  // a basket on the front, with nothing in it: what you carry goes in
  const basket = (m, M, x0, x1, z) => {
    m.box(x0, -.19, z - .2, x1, .19, z - .02, M('basket'));
    m.box(x0 + .03, -.16, z - .03, x1 - .03, .16, z - .01, M('woodDark'));
  };
  // the two feet on the pedals, in turn: one down and one up, swapped on the other frame. b: how far the bottom bracket is from x = 0
  const pedalling = (f, b = 0, z = 0) => {
    const down = [[b + .1, .46 + z], [b + .03, .16 + z]], up = [[b + .17, .6 + z], [b + .02, .33 + z]];
    return f ? [down, up] : [up, down];
  };
  // a kei truck: the square cab, and a flat bed behind it
  const kei = (m, M, o) => {
    const { paint, trim = 'vGrey', bed = 'vGrey', roof = paint, sidePaint = paint } = o, P = M(paint);
    wheels(m, M, .68, -.62, .38, .15, .06);
    m.box(.2, -.44, .2, 1, .44, .66, P);
    m.box(.98, -.44, .18, 1.04, .44, .3, M(trim));
    cabin(m, M, .24, .98, .3, .84, .43, .38, .66, 1.14, roof);
    m.box(.2, -.42, .66, .26, .42, 1.12, P);
    lamps(m, M, 1.02, -1.02, .3, .46);
    m.box(.98, -.2, .36, 1, .2, .44, M(trim));
    m.box(-1.02, -.44, .3, .2, .44, .38, M(bed));
    for (const s of [-1, 1]) m.box(-1.02, s * .44 - .022, .36, .2, s * .44 + .022, .62, M(sidePaint));
    m.box(-1.04, -.44, .36, -1, .44, .62, M(sidePaint));
  };
  // the part of a car below its windows
  const tub = (m, M, front, back, wide, low, belt, paint, bumper = 'vChrome') => {
    m.box(back, -wide, low, front, wide, belt, M(paint));
    m.box(front - .02, -wide - .01, low - .02, front + .04, wide + .01, low + .1, M(bumper));
    m.box(back - .04, -wide - .01, low - .02, back + .02, wide + .01, low + .1, M(bumper));
  };
  const V = {};
  // Biscuit, as it's always been, with the basket and the rack left empty for what you carry
  V.biscuit = {
    top: [-.62, .62],
    places: [
      { name: 'rack', cols: 1, rows: 2, x0: -.76, x1: -.46, y0: -.18, y1: .18, z: .6 },
      { name: 'basket', cols: 1, rows: 1, x0: .52, x1: .86, y0: -.17, y1: .17, z: .8 },
    ],
    seat: { pillion: true, takes: [[0, 0, 0], [0, 0, 1]] },
    model(m, M, o) {
      const bike = M('bike'), dark = M('bikeDark'), tyre = M('tyre');
      for (const [x, r] of [[-.5, .2], [.56, .19]]) {
        m.tube([x, -.09, r], [x, .09, r], r, r, tyre, { sides: 12 });
        m.tube([x, -.095, r], [x, .095, r], r * .5, r * .5, M('stone'), { sides: 8 });
      }
      m.ball([-.02, 0, .3], .26, bike, { level: 2, squash: [1.75, 1.08, .46] });
      m.ball([-.44, 0, .46], .27, bike, { level: 2, squash: [1.25, .98, .62] });
      m.tube([.2, 0, .24], [.42, 0, .74], .16, .1, bike, { sides: 8 });
      m.ball([.56, 0, .38], .2, dark, { level: 1, squash: [1.15, .74, .55] });
      m.box(-.5, -.17, .58, -.08, .17, .66, M('woodDark'));
      m.ball([.5, 0, .68], .085, M('lamp'), { level: 1 });
      m.ball([-.74, 0, .46], .06, M('flagRed'), { level: 0 });
      m.tube([.42, 0, .74], [.4, 0, .9], .03, .03, tyre, { sides: 5 });
      m.tube([.4, -.31, .9], [.4, .31, .9], .03, .03, tyre, { sides: 5 });
      basket(m, M, .5, .88, .8);
      m.box(-.78, -.2, .56, -.44, .2, .6, M('woodDark'));
      // parked in the shed, nobody on it
      if (o.parked) return;
      // Pip, the same as ever, leaning from the hip
      const jacket = M('jacket'), skin = M('pipSkin'), legs = M('jacketDark'), twist = o.look ? CP.Parts.turner(-.26, 0, o.look * CONTENT.garage.arcade.look.shoulders) : p => p, tip = (x, y, z) => { const c = Math.cos(o.lean || 0), s = Math.sin(o.lean || 0); return twist([x, y * c - (z - .64) * s, .64 + y * s + (z - .64) * c]); };
      m.tube([-.26, 0, .64], tip(-.17, 0, .98), .16, .12, jacket, { sides: 8 });
      CP.Parts.backpack(m, M, -.26, .64, -.17, .98, 0, tip);
      for (const k of [-1, 1]) {
        m.tube(tip(-.17, k * .13, .94), [.4, k * .27, .9], .045, .04, jacket, { sides: 5 });
        m.ball([.41, k * .27, .9], .05, skin, { level: 0 });
        m.tube([-.24, k * .1, .64], [.06, k * .17, .42], .065, .05, legs, { sides: 5 });
        m.box(.02, k * .17 - .05, .3, .2, k * .17 + .05, .38, tyre);
      }
      const [hx, hy, hz] = tip(-.13, 0, 1.13);
      m.ball([hx, hy, hz], .125, skin, { level: 1 });
      m.ball([hx - .02, hy, hz + .04], .15, M('helmet'), { level: 2, squash: [1.06, 1, .9] });
      CP.Parts.helmetTrim(m, M, hx, hy, hz, o.look || 0, 'helmetDark', .15, -.17, .12);
    },
  };
  V.postscoot = {
    top: [-.77, 1.06],
    places: [
      { name: 'topBox', cols: 2, rows: 1, x0: -1, x1: -.54, y0: -.22, y1: .22, z: .6, hidden: true },
      { name: 'basket', cols: 1, rows: 1, x0: .54, x1: .86, y0: -.17, y1: .17, z: .82 },
    ],
    model(m, M, o) {
      scoot(m, M, { body: 'vRed', trim: 'vRedDark', seat: 'vBlack' });
      basket(m, M, .5, .9, .82);
      m.box(-1, -.22, .58, -.54, .22, 1.04, M('vWhite'));
      m.box(-1.01, -.23, .8, -.53, .23, .88, M('vRed'));
      m.box(-1.02, -.1, .62, -1, .1, .76, M('envelope'));
      // parked in the shed, nobody on it
      if (!o.parked) onMoped(m, M, { lean: o.lean, look: o.look });
    },
  };
  V.sidecar = {
    top: [-.76, .62],
    places: [
      { name: 'rack', cols: 1, rows: 2, x0: -.92, x1: -.62, y0: -.18, y1: .18, z: .58 },
      { name: 'sidecar', cols: 2, rows: 1, x0: .1, x1: .5, y0: -.8, y1: -.48, z: .56 },
    ],
    seat: { at: [-.2, -.64, .48] },
    model(m, M, o) {
      scoot(m, M, { body: 'vOlive', trim: 'vOliveDark', seat: 'vBrown' });
      // the sidecar, on the left, with its own wheel and a small windscreen
      const y = -.64, O = M('vOlive');
      wheel(m, M, -.04, y, .17, .06);
      m.ball([-.04, y, .4], .26, O, { squash: [1.7, .92, .7] });
      m.ball([.34, y, .36], .16, O, { squash: [1.2, .9, .72] });
      m.box(-.34, y - .16, .5, .1, y + .16, .54, M('vOliveDark'));
      for (const s of [-1, 1]) m.tube([.14, y + s * .17, .55], [.2, y + s * .17, .78], .012, .012, M('vGrey'));
      m.box(.17, y - .17, .62, .19, y + .17, .78, M('vGlassLight'));
      m.tube([-.3, 0, .32], [-.3, y, .32], .025, .025, M('vGrey'));
      m.tube([.26, 0, .3], [.26, y, .3], .025, .025, M('vGrey'));
      m.box(-.94, -.2, .54, -.6, .2, .58, M('woodDark'));
      // Aya's dog, who gives up the seat for a passenger and rides on the rack's corner instead
      if (!o.passenger) {
        m.ball([-.16, y, .62], .13, M('vDog'), { squash: [1.2, .9, 1] });
        m.ball([-.02, y, .8], .11, M('vDog'));
        m.ball([.08, y, .78], .05, M('vDogLight'));
        for (const s of [-1, 1]) m.tube([-.02, y + s * .07, .88], [-.03, y + s * .09, .98], .03, .004, M('vDog'));
      }
      onMoped(m, M, { lean: o.lean, look: o.look });
    },
  };
  V.cafe = {
    top: [-.3, .7],
    places: [{ name: 'tankBag', cols: 1, rows: 1, x0: .02, x1: .3, y0: -.11, y1: .11, z: .82 }],
    model(m, M, o) {
      const R = M('vRed'), S = M('vChrome');
      wheel(m, M, -.58, 0, .22, .07, 'vGrey');
      wheel(m, M, .68, 0, .22, .06, 'vGrey');
      m.tube([.68, 0, .24], [.46, 0, .76], .03, .03, S);
      m.ball([.16, 0, .64], .2, R, { squash: [1.7, .82, .6] });
      m.box(-.5, -.1, .6, -.1, .1, .67, M('vBlack'));
      m.ball([-.56, 0, .66], .13, R, { squash: [1.3, .8, .7] });
      m.box(-.14, -.13, .26, .24, .13, .5, M('vGrey'));
      m.tube([-.7, .15, .3], [.14, .15, .28], .035, .035, S);
      m.tube([.46, -.2, .78], [.46, .2, .78], .025, .025, M('vBlack'));
      m.ball([.56, 0, .66], .09, M('lamp'));
      m.ball([-.72, 0, .66], .05, M('flagRed'));
      pip(m, M, { hip: [-.32, .68], shoulder: [.02, .94], hand: [.46, .2, .78], feet: [[[-.04, .5], [-.16, .36]]], lean: o.lean, look: o.look });
    },
  };
  // Pip's own: a basket hung on the bars, with room for one thing, and Pip's own bag over the shoulder. o.bare: before Genzo hands over the helmet, a
  // straw hat
  V.kick = {
    top: [-.2, .2],
    frames: 2,
    places: [{ name: 'basket', cols: 1, rows: 1, x0: .44, x1: .68, y0: -.13, y1: .13, z: .9 }],
    model(m, M, o) {
      const G = M('vSilver');
      wheel(m, M, -.42, 0, .09, .03);
      wheel(m, M, .42, 0, .09, .03);
      m.box(-.42, -.07, .12, .34, .07, .16, G);
      m.tube([.42, 0, .1], [.34, 0, 1.06], .025, .025, G);
      m.tube([.34, -.24, 1.08], [.34, .24, 1.08], .025, .025, M('vBlack'));
      // the basket, hung from the bars on two little straps
      m.box(.42, -.16, .72, .7, .16, .9, M('basket'));
      m.box(.45, -.13, .88, .67, .13, .905, M('woodDark'));
      for (const s of [-1, 1]) m.tube([.44, s * .12, .9], [.36, s * .12, 1.06], .014, .014, M('woodDark'));
      // the shoulder bag on the left hip, and its strap across to the other shoulder
      m.box(-.4, .13, .54, -.04, .26, .84, M('satchel'));
      m.box(-.41, .12, .76, -.03, .27, .86, M('basket'));
      m.tube([-.22, .2, .86], [-.02, -.16, 1.04], .022, .022, M('woodDark'));
      // one foot on the deck, and the other pushing
      const push = o.frame ? [[-.1, .42], [-.46, .24]] : [[-.08, .46], [-.22, .3]];
      pip(m, M, { hip: [-.08, .72], shoulder: [.02, 1.06], hand: [.34, .22, 1.04], feet: [[[.02, .46], [.04, .24]], push], lean: o.lean, look: o.look, ...(o.bare ? { hat: 'straw', hatPaint: 'vStraw' } : {}) });
    },
  };
  V.cargobike = {
    top: [.59, .34],
    frames: 2,
    places: [{ name: 'box', cols: 2, rows: 2, x0: .24, x1: .94, y0: -.2, y1: .2, z: .32 }],
    model(m, M, o) {
      const P = M('vOrange');
      ring(m, M, -.66, 0, .24);
      ring(m, M, 1.06, 0, .15);
      m.tube([-.66, 0, .24], [0, 0, .22], .026, .026, P);
      m.tube([0, 0, .22], [1, 0, .2], .03, .03, P);
      m.tube([-.66, 0, .24], [-.26, 0, .68], .026, .026, P);
      m.tube([0, 0, .22], [-.26, 0, .68], .026, .026, P);
      m.tube([0, 0, .22], [.1, 0, .72], .026, .026, P);
      m.tube([-.26, 0, .6], [.1, 0, .66], .026, .026, P);
      m.tube([.1, 0, .66], [.08, 0, .96], .026, .026, P);
      m.tube([.08, -.25, .98], [.08, .25, .98], .022, .022, M('vBlack'));
      m.box(-.44, -.06, .72, -.2, .06, .77, M('vBlack'));
      m.box(.2, -.24, .26, .98, .24, .32, M('vWood'));
      for (const s of [-1, 1]) m.box(.2, s * .24 - .02, .3, .98, s * .24 + .02, .62, M('vWood'));
      m.box(.2, -.24, .3, .24, .24, .62, M('vWood'));
      m.box(.94, -.24, .3, .98, .24, .62, M('vWood'));
      pip(m, M, { hip: [-.32, .78], shoulder: [-.2, 1.12], hand: [.06, .24, 1], feet: pedalling(o.frame), lean: o.lean, look: o.look });
    },
  };
  V.unicycle = {
    top: [-.22, 1.16],
    frames: 2,
    places: [{ name: 'satchel', cols: 1, rows: 1, x0: -.3, x1: -.14, y0: -.12, y1: .12, z: .9, hidden: true }],
    model(m, M, o) {
      wheel(m, M, 0, 0, .26, .03, 'vGrey');
      m.tube([0, 0, .26], [0, 0, .82], .028, .028, M('vRed'));
      m.box(-.12, -.07, .82, .12, .07, .87, M('vBlack'));
      const d = [[.1, .54], [.06, .12]], u = [[.14, .66], [.02, .4]];
      pip(m, M, { hip: [0, .9], shoulder: [.02, 1.24], hand: [.04, .5, 1.26], feet: o.frame ? [d, u] : [u, d], lean: o.lean, look: o.look });
      m.box(-.3, -.12, .9, -.14, .12, 1.14, M('satchel'));
    },
  };
  V.tuktuk = {
    top: [-.3, 1.3],
    places: [{ name: 'bench', cols: 2, rows: 2, x0: -.86, x1: -.34, y0: -.4, y1: .4, z: .68 }],
    seat: { at: [-.72, 0, .68], takes: [[0, 0, 0], [0, 0, 1]] },
    model(m, M) {
      const Y = M('vYellow'), G = M('vGreen');
      wheel(m, M, .82, 0, .16, .07);
      for (const s of [-1, 1]) wheel(m, M, -.52, s * .48, .17, .07);
      m.box(-.92, -.46, .22, .34, .46, .54, Y);
      m.box(-.94, -.47, .36, .36, .47, .4, G);
      m.ball([.54, 0, .36], .24, Y, { squash: [1.15, .8, .7] });
      m.tube([.82, 0, .18], [.66, 0, .56], .03, .03, M('vChrome'));
      m.box(.3, -.36, .54, .4, .36, .9, Y);
      m.box(.36, -.3, .68, .41, .3, 1.14, M('vGlassLight'));
      m.ball([.72, 0, .5], .085, M('lamp'));
      m.box(-.98, -.54, 1.18, .5, .54, 1.25, G);
      m.box(-.94, -.5, 1.25, .46, .5, 1.28, M('vLeafDark'));
      for (const [x, s] of [[-.92, -1], [-.92, 1], [.36, -1], [.36, 1]]) m.tube([x, s * .46, .54], [x, s * .5, 1.18], .018, .018, M('vBlack'));
      for (let k = 0; k < 7; k++) m.box(-.96 + k * .24, .53, 1.1, -.86 + k * .24, .56, 1.18, M(k % 2 ? 'vRed' : 'vYellow'));
      for (let k = 0; k < 7; k++) m.box(-.96 + k * .24, -.56, 1.1, -.86 + k * .24, -.53, 1.18, M(k % 2 ? 'vRed' : 'vYellow'));
      m.box(-.86, -.42, .54, -.32, .42, .68, M('vRed'));
      m.box(-.9, -.42, .68, -.84, .42, 1.02, M('vRed'));
      atWheel(m, M, -.08, 0, .54);
    },
  };
  V.jinriki = {
    top: [-.3, .72],
    frames: 2,
    places: [{ name: 'seat', cols: 1, rows: 2, x0: -.5, x1: -.12, y0: -.26, y1: .26, z: .7 }],
    seat: { at: [-.42, 0, .7], takes: [[0, 0, 0], [0, 0, 1]] },
    model(m, M, o) {
      const K = M('vBlack'), R = M('vRed');
      for (const s of [-1, 1]) ring(m, M, -.32, s * .36, .4, 'tyre', 'vRed');
      m.tube([-.32, -.36, .4], [-.32, .36, .4], .03, .03, K);
      m.box(-.56, -.3, .46, -.06, .3, .64, K);
      m.box(-.54, -.28, .62, -.1, .28, .7, R);
      m.box(-.6, -.3, .64, -.52, .3, 1.02, K);
      m.box(-.59, -.27, .68, -.53, .27, .98, R);
      m.ball([-.6, 0, 1], .42, K, { squash: [.55, 1, .66] });
      m.box(-.1, -.26, .34, .1, .26, .4, K);
      for (const s of [-1, 1]) {
        m.tube([-.06, s * .3, .5], [1.1, s * .26, .72], .022, .022, K);
        m.ball([-.32, s * .39, .4], .05, M('gold'));
      }
      m.tube([1.1, -.26, .72], [1.1, .26, .72], .02, .02, K);
      const a = [[.86, .44], [1.06, .2]], b = [[.72, .44], [.54, .22]];
      pip(m, M, { hip: [.74, .64], shoulder: [.84, .98], hand: [1.06, .26, .72], feet: o.frame ? [a, b] : [b, a] });
    },
  };
  V.posttrike = {
    top: [-.62, 1.16],
    places: [{ name: 'cabinet', cols: 2, rows: 3, x0: -1.02, x1: -.22, y0: -.4, y1: .4, z: .32, hidden: true }],
    model(m, M, o) {
      const R = M('vRed');
      wheel(m, M, .8, 0, .17, .07);
      for (const s of [-1, 1]) wheel(m, M, -.54, s * .4, .17, .07);
      m.box(-.14, -.15, .26, .4, .15, .33, M('vRubber'));
      m.tube([.42, 0, .28], [.56, 0, .78], .16, .1, R);
      m.ball([.8, 0, .36], .17, M('vRedDark'), { squash: [1.15, .74, .55] });
      m.ball([.64, 0, .78], .085, M('lamp'));
      m.tube([.54, -.3, .92], [.54, .3, .92], .03, .03, M('tyre'));
      m.box(.66, -.17, .6, .96, .17, .8, M('basket'));
      m.box(-.14, -.15, .56, .12, .15, .66, M('vBlack'));
      m.box(-1.04, -.42, .3, -.2, .42, 1.1, R);
      m.box(-1.05, -.43, .62, -.19, .43, .7, M('vWhite'));
      m.box(-.98, -.36, 1.1, -.26, .36, 1.14, M('vRedDark'));
      for (const s of [-1, 1]) m.box(-.72, s * .425, .78, -.5, s * .435, .94, M('envelope'));
      m.box(-1.06, -.16, .4, -1.04, .16, .58, M('envelope'));
      pip(m, M, { hip: [-.04, .68], hand: [.54, .28, .92], feet: [[[.26, .5], [.3, .4]]] });
    },
  };
  V.keitruck = {
    top: [-.42, .4],
    places: [{ name: 'bed', cols: 3, rows: 2, x0: -.98, x1: .16, y0: -.4, y1: .4, z: .38 }],
    seat: { inside: true },
    model(m, M) { kei(m, M, { paint: 'vWhite', sidePaint: 'vShade' }); },
  };
  V.parcelvan = {
    top: [-.2, 1.56],
    places: [{ name: 'van', cols: 4, rows: 3, x0: -1.16, x1: .46, y0: -.44, y1: .44, z: .24, hidden: true }],
    seat: { inside: true },
    model(m, M) {
      const W = M('vWhite'), G = M('vGreen');
      wheels(m, M, .72, -.76, .42, .16, .06);
      m.box(-1.2, -.48, .2, .9, .48, 1.5, W);
      m.box(.9, -.46, .2, 1.1, .46, .68, W);
      m.face([[1.1, -.42, .68], [1.1, .42, .68], [.92, .42, 1.34], [.92, -.42, 1.34]], M('carGlass'), { from: [0, 0, 1] });
      m.box(1.08, -.46, .18, 1.14, .46, .3, M('vGrey'));
      lamps(m, M, 1.12, -1.22, .34, .46);
      for (const s of [-1, 1]) {
        m.box(.5, s * .48 - .004, .68, .9, s * .48 + .004, 1.26, M('carGlass'));
        m.box(-1.2, s * .48 - .004, .3, .46, s * .48 + .004, .44, G);
        m.box(-1.2, s * .48 - .004, .44, .46, s * .48 + .004, .5, M('vYellow'));
      }
      // the side door, left open, and the shelves inside
      m.box(.04, -.486, .24, .44, -.476, 1.24, M('vBlack'));
      for (const z of [.5, .86]) m.box(.08, -.49, z - .02, .4, -.482, z, M('vWood'));
      m.box(.14, -.49, .52, .28, -.484, .7, M('vSand'));
      m.box(.2, -.49, .88, .36, -.484, 1.04, M('vSand'));
      m.box(-1.14, -.42, 1.5, .84, .42, 1.54, M('vShade'));
    },
  };
  V.hatch = {
    top: [-.3, 1.04],
    places: [{ name: 'boot', cols: 2, rows: 2, x0: -.86, x1: -.3, y0: -.38, y1: .38, z: .3, hidden: true }],
    seat: { inside: true },
    model(m, M) {
      wheels(m, M, .56, -.58, .38, .16, .06);
      tub(m, M, .96, -.88, .42, .2, .56, 'cream', 'vBlack');
      cabin(m, M, -.86, .46, -.82, .16, .41, .36, .56, 1, 'cream');
      m.box(-.88, -.425, .36, .96, -.415, .42, M('vBrown'));
      m.box(-.88, .415, .36, .96, .425, .42, M('vBrown'));
      for (const s of [-1, 1]) { m.box(.95, s * .32 - .08, .38, .97, s * .32 + .08, .5, M('lamp')); m.box(-.9, s * .32 - .08, .4, -.88, s * .32 + .08, .5, M('flagRed')); }
      m.box(.2, -.36, .56, .9, .36, .58, M('vShade'));
    },
  };
  V.rally = {
    top: [-.3, 1.06],
    places: [{ name: 'boot', cols: 2, rows: 2, x0: -.86, x1: -.3, y0: -.38, y1: .38, z: .3, hidden: true }],
    seat: { inside: true },
    model(m, M) {
      wheels(m, M, .56, -.58, .38, .17, .07, 'vWhite');
      tub(m, M, .96, -.88, .42, .22, .56, 'vWhite', 'vBlack');
      cabin(m, M, -.86, .46, -.82, .16, .41, .36, .56, 1, 'vRed');
      for (const s of [-1, 1]) {
        m.box(-.88, s * .415 - .006, .28, .96, s * .425 + .006, .36, M('vRed'));
        m.box(-.88, s * .415 - .006, .36, .96, s * .425 + .006, .4, M('vSkyDark'));
        m.box(-.92, s * .3 - .1, .1, -.89, s * .3 + .1, .24, M('vRed'));
      }
      lamps(m, M, .97, -.89, .3, .42);
      for (const y of [-.24, -.08, .08, .24]) m.ball([.95, y, .58], .055, M('lamp'));
      m.box(-.9, -.36, 1.02, -.7, .36, 1.05, M('vBlack'));
    },
  };
  V.convertible = {
    top: [-.6, .64],
    places: [{ name: 'boot', cols: 2, rows: 1, x0: -.86, x1: -.5, y0: -.34, y1: .34, z: .3, hidden: true }],
    seat: { at: [-.3, .16, .46] },
    model(m, M) {
      const R = M('vRed');
      wheels(m, M, .58, -.58, .36, .15, .06, 'vChrome');
      tub(m, M, .92, -.88, .4, .18, .48, 'vRed');
      m.ball([.54, 0, .46], .4, R, { squash: [1.2, 1, .28] });
      m.box(-.72, -.3, .4, -.32, .3, .62, M('vBlack'));
      m.box(-.3, -.32, .46, .14, .32, .5, M('vBlack'));
      m.face([[.2, -.36, .5], [.2, .36, .5], [.1, .34, .86], [.1, -.34, .86]], M('vGlassLight'), { from: [-.3, 0, .6] });
      m.box(-.86, -.36, .5, -.68, .36, .62, M('vBrown'));
      lamps(m, M, .92, -.89, .28, .42);
      atWheel(m, M, -.26, -.14, .46);
    },
  };
  V.jeep = {
    top: [-.55, .64],
    places: [{ name: 'back', cols: 2, rows: 2, x0: -.8, x1: -.3, y0: -.32, y1: .32, z: .62 }],
    seat: { at: [-.26, .16, .46] },
    model(m, M) {
      const O = M('vOlive');
      wheels(m, M, .56, -.56, .38, .19, .08, 'vGrey');
      m.box(-.82, -.38, .3, .9, .38, .62, O);
      m.box(.36, -.36, .62, .9, .36, .66, M('vOliveDark'));
      for (const x of [.56, -.56]) for (const s of [-1, 1]) m.box(x - .24, s * .38, .36, x + .24, s * .48, .42, O);
      m.box(.3, -.36, .62, .34, .36, 1.02, M('vGrey'));
      m.box(.31, -.32, .68, .33, .32, 1, M('vGlassLight'));
      for (const s of [-1, 1]) { m.tube([-.28, s * .34, .64], [-.28, s * .34, 1.16], .022, .022, M('vBlack')); m.tube([-.28, s * .34, 1.16], [.3, s * .34, 1.02], .022, .022, M('vBlack')); }
      m.tube([-.28, -.34, 1.16], [-.28, .34, 1.16], .022, .022, M('vBlack'));
      m.tube([-.92, 0, .6], [-.86, 0, .6], .18, .18, M('tyre'));
      m.tube([-.93, 0, .6], [-.85, 0, .6], .08, .08, M('vGrey'));
      m.box(.9, -.34, .22, .96, .34, .32, M('vBlack'));
      for (const y of [-.2, -.1, 0, .1, .2]) m.box(.905, y - .02, .36, .915, y + .02, .58, M('vOliveDark'));
      lamps(m, M, .92, -.84, .29, .54, .07);
      atWheel(m, M, -.24, -.14, .46);
    },
  };
  V.keisports = {
    top: [-.2, .8],
    places: [{ name: 'frunk', cols: 1, rows: 1, x0: .5, x1: .86, y0: -.24, y1: .24, z: .2, hidden: true }],
    seat: { inside: true },
    model(m, M) {
      const Y = M('vYellow');
      wheels(m, M, .56, -.56, .4, .15, .08, 'vBlack');
      m.box(-.88, -.42, .16, .3, .42, .46, Y);
      m.face([[.3, -.42, .46], [.3, .42, .46], [1, .36, .28], [1, -.36, .28]], Y, { from: [.4, 0, .2] });
      m.box(.3, -.42, .16, 1, .42, .28, Y);
      m.box(.98, -.38, .14, 1.04, .38, .24, M('vBlack'));
      cabin(m, M, -.54, .3, -.4, .02, .4, .32, .46, .78, 'vBlack');
      m.box(-.96, -.4, .62, -.74, .4, .66, M('vBlack'));
      for (const s of [-1, 1]) m.box(-.84, s * .34 - .02, .46, -.8, s * .34 + .02, .62, M('vBlack'));
      for (const s of [-1, 1]) { m.box(.56, s * .26 - .09, .42, .72, s * .26 + .09, .5, Y); m.box(.71, s * .26 - .08, .43, .73, s * .26 + .08, .49, M('lamp')); m.box(-.9, s * .28 - .1, .34, -.88, s * .28 + .1, .42, M('flagRed')); }
    },
  };
  for (const v of Object.values(V)) v.frames = v.frames || 1;
  return V;
})();

/* A vehicle as you see it: the vehicle itself, whatever you're carrying in the places that are open to the sky, and Hinata if she's with you.
   o: { frame, lean, cargo: [{ place, col, row, w, h, kind }], passenger } */
MANIFEST.vehicleLook = (m, M, id, o) => {
  const V = MANIFEST.vehicles[id];
  V.model(m, M, o);
  for (const q of o.cargo || []) {
    const P = V.places[q.place];
    if (!P || P.hidden) continue;
    const cw = (P.x1 - P.x0) / P.cols, rh = (P.y1 - P.y0) / P.rows, x0 = P.x0 + q.col * cw, y0 = P.y0 + q.row * rh;
    CP.Parts.parcel(m, M, q.kind, x0, y0, x0 + q.w * cw, y0 + q.h * rh, P.z);
  }
  if (o.passenger && V.seat && V.seat.pillion) MANIFEST.models.pillion(m, M);
  else if (o.passenger && V.seat && V.seat.at) CP.Parts.sits(m, M, ...V.seat.at);
};

/* Vehicles standing still in the world, nobody on them: on show in Genzo's shed. Anything here is built facing east at the origin, then moved to
   (x, y, z) and turned a quarter at a time. turn counts quarter turns clockwise on the map, from facing east: 1 faces south */
MANIFEST.turned = (m, build, x, y, z, turn = 0) => {
  const t = new CP.Mesh(), q = ((turn % 4) + 4) % 4, odd = q % 2;
  build(t);
  const spin = p => { let [a, b] = p; for (let k = 0; k < q; k++) [a, b] = [-b, a]; return [a + x, b + y, p[2] + z]; };
  const span = (lo, hi) => { const p = spin(lo), r = spin(hi); return [[Math.min(p[0], r[0]), Math.min(p[1], r[1]), p[2]], [Math.max(p[0], r[0]), Math.max(p[1], r[1]), r[2]]]; };
  for (const op of t.ops) {
    [op.lo, op.hi] = span(op.lo, op.hi);
    if (op.t === 1) { op.a = spin(op.a); op.b = spin(op.b); }
    if (op.t === 2) { op.c = spin(op.c); if (odd) op.s = [op.s[1], op.s[0], op.s[2]]; }
    if (op.t === 3) { op.pts = op.pts.map(spin); const n = spin([op.n[0], op.n[1], 0]); op.n = [n[0] - x, n[1] - y, op.n[2]]; }
    m.ops.push(op);
  }
};
// o: { id, turn, paint }. Biscuit comes in whatever paint you've chosen for her
MANIFEST.models.parked = (m, M, x, y, z, o) => {
  const paint = o.paint && CONTENT.garage.mopeds.find(q => q.id === o.paint), P = paint ? (name, rgb) => (name === 'bike' ? M('bike' + paint.id, paint.body) : name === 'bikeDark' ? M('bikeDark' + paint.id, paint.dark) : M(name, rgb)) : M;
  MANIFEST.turned(m, t => MANIFEST.vehicles[o.id].model(t, P, { parked: true, frame: 0, lean: 0 }), x, y, z, o.turn);
};
MANIFEST.footprints.parked = o => (o.turn || 0) % 2 ? [[-.36, -1.05, .36, 1.1]] : [[-1.05, -.36, 1.1, .36]];
/* Something under a dust sheet, about the size of a moped. A tyre shows under the hem at each end. Genzo says it isn't for sale */
Object.assign(MANIFEST.paints, { dustSheet: [214, 206, 188], dustSheetDark: [180, 170, 150] });
MANIFEST.models.shedSheet = (m, M, x, y, z, o = {}) => MANIFEST.turned(m, t => {
  const S = M('dustSheet'), D = M('dustSheetDark');
  // two wheels showing under the hem, so it reads as something you could ride
  t.tube([.56, -.07, .19], [.56, .07, .19], .19, .19, M('tyre'));
  t.tube([-.5, -.08, .2], [-.5, .08, .2], .2, .2, M('tyre'));
  t.ball([-.3, 0, .54], .46, S, { squash: [1.22, .7, .7], lump: .2, seed: 3 });
  t.ball([.42, 0, .66], .36, S, { squash: [.95, .9, .92], lump: .2, seed: 7 });
  t.ball([.08, 0, .78], .28, D, { squash: [1.35, .72, .45], lump: .3, seed: 11 });
  // the handlebars, poking out under the cloth, and the sheet hanging in folds at the sides
  for (const s of [-1, 1]) t.ball([.42, s * .3, .88], .11, S, { squash: [1, 1.2, .8] });
  for (const s of [-1, 1]) for (const a of [-.62, -.2, .3]) t.box(a - .07, s * .3 - .03, .24, a + .07, s * .3 + .03, .5, D);
}, x, y, z, o.turn);
MANIFEST.footprints.shedSheet = o => ((o && o.turn) || 0) % 2 ? [[-.36, -1, .36, 1]] : [[-1, -.36, 1, .36]];
/* Genzo's shed with what's on show in it, put up as one piece so that the roof is always in front of what's inside. o: { postscoot, sheet, biscuit },
   where biscuit is the paint she's in, or nothing if she isn't there. The ground it stands on is kept by shedSite, which draws nothing */
MANIFEST.models.shedWithShow = (m, M, x, y, z, o) => {
  const S = PLAN.shedShow, floor = z + .05;
  MANIFEST.models.garageShed(m, M, x, y, z);
  if (o.postscoot) MANIFEST.models.parked(m, M, S.postscoot[0], S.postscoot[1], floor, { id: 'postscoot', turn: S.turn });
  if (o.sheet) MANIFEST.models.shedSheet(m, M, S.sheet[0], S.sheet[1], floor, { turn: S.turn });
  if (o.biscuit) MANIFEST.models.parked(m, M, S.biscuit[0], S.biscuit[1], floor, { id: 'biscuit', turn: S.turn, paint: o.biscuit });
};
MANIFEST.models.shedSite = () => {};
// the shed, and the fronts of what's on show, out in front of it
MANIFEST.footprints.shedSite = (...a) => [...MANIFEST.footprints.garageShed(...a), [-1.8, .06, .7, 1.05]];
/* What the bigger parcels look like tied on top, when they're too big for any box: built round the origin, a little over a unit across, and put where
   each vehicle's `top` says. The tea chest, the paint, the lantern paper and the sacks have theirs in japan.js */
Object.assign(MANIFEST.paints, { loadKaya: [226, 186, 112], loadKayaDark: [168, 128, 70], loadCool: [92, 150, 206], loadCoolLid: [238, 242, 244], loadDrum: [92, 112, 84], loadDrumRim: [62, 74, 58], loadFuroshiki: [122, 78, 146], loadFuroshikiDark: [92, 54, 112], loadMelon: [168, 214, 104], loadBark: [110, 74, 52], loadBlossom: [250, 206, 220], loadLantern: [220, 62, 46], loadLanternDark: [58, 40, 40] });
// the shogi board, set up as the game stands, on its four little legs
MANIFEST.models.boardLoad = (m, M, x, y, z) => {
  for (const [a, b] of [[-.28, -.28], [.28, -.28], [-.28, .28], [.28, .28]]) m.box(x + a - .06, y + b - .06, z - .2, x + a + .06, y + b + .06, z - .08, M('loadKayaDark'));
  m.box(x - .38, y - .38, z - .08, x + .38, y + .38, z + .2, M('loadKaya'));
  for (let k = -2; k <= 2; k++) { m.box(x + k * .13 - .006, y - .36, z + .2, x + k * .13 + .006, y + .36, z + .21, M('loadKayaDark')); m.box(x - .36, y + k * .13 - .006, z + .2, x + .36, y + k * .13 + .006, z + .21, M('loadKayaDark')); }
  for (const [a, b] of [[-.26, -.2], [-.13, .07], [0, -.07], [.13, .2], [.26, .07], [-.26, .2]]) m.box(x + a - .04, y + b - .04, z + .21, x + a + .04, y + b + .04, z + .27, M('loadKayaDark'));
};
// lantern five hundred: round, red, with black rims
MANIFEST.models.lanternLoad = (m, M, x, y, z) => {
  m.ball([x, y, z + .2], .44, M('loadLantern'), { squash: [1, 1, .9] });
  for (const up of [-.18, .58]) m.tube([x, y, z + up], [x, y, z + up + .08], .2, .2, M('loadLanternDark'));
};
// a cool box of fish, with one tail out from under the lid
MANIFEST.models.fishLoad = (m, M, x, y, z) => {
  m.box(x - .42, y - .32, z - .18, x + .42, y + .32, z + .2, M('loadCool'));
  m.box(x - .44, y - .34, z + .2, x + .44, y + .34, z + .27, M('loadCoolLid'));
  m.box(x + .36, y - .08, z + .2, x + .52, y + .08, z + .3, M('loadCool'));
};
// a drum of lamp oil, standing up, with a rim at each end
MANIFEST.models.oilLoad = (m, M, x, y, z) => {
  m.tube([x, y, z - .2], [x, y, z + .4], .3, .3, M('loadDrum'));
  for (const up of [-.2, .08, .36]) m.tube([x, y, z + up], [x, y, z + up + .04], .31, .31, M('loadDrumRim'));
};
// Chiyo's tea set, in its box, wrapped in a cloth with the knot on top
MANIFEST.models.teaLoad = (m, M, x, y, z) => {
  m.box(x - .4, y - .26, z - .18, x + .4, y + .26, z + .16, M('loadFuroshiki'));
  m.ball([x, y, z + .2], .1, M('loadFuroshikiDark'));
  for (const s of [-1, 1]) m.ball([x + s * .1, y, z + .22], .06, M('loadFuroshikiDark'));
};
// bread for forty: a long basket of green melon bread
MANIFEST.models.breadLoad = (m, M, x, y, z) => {
  m.box(x - .46, y - .24, z - .18, x + .46, y + .24, z + .02, M('basket'));
  for (const [a, b] of [[-.3, -.1], [-.1, .1], [.1, -.1], [.3, .1], [-.3, .12], [.3, -.1]]) m.ball([x + a, y + b, z + .06], .12, M('loadMelon'), { squash: [1, 1, .7] });
};
// a blossom branch, lying along, with flowers on its twigs
MANIFEST.models.branchLoad = (m, M, x, y, z) => {
  m.tube([x - .5, y, z], [x + .5, y + .04, z + .1], .04, .025, M('loadBark'));
  m.tube([x, y, z + .05], [x + .2, y + .2, z + .2], .025, .015, M('loadBark'));
  for (const [a, b, c] of [[-.4, 0, .06], [-.2, .02, .1], [0, -.02, .12], [.2, .2, .22], [.3, .03, .14], [.5, .04, .16], [.1, .12, .2]]) m.ball([x + a, y + b, z + c], .07, M('loadBlossom'));
};
