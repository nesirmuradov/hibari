/* The modern city, since 0.230v: Japanese buildings of today, in render, tile and concrete, one to five storeys, wall to wall along the streets.
   Each is made up from a few choices: its walls, its roof (flat behind a parapet, a roof terrace with a room on top, or a low hipped or gabled
   roof), balconies, an outside stair, air conditioners and drainpipes, and on the ground floor a home, a shop, or a convenience store, with signs
   in Japanese. They face whichever way their street runs. The city lays them out in src/world/props.js (modernCity). */
'use strict';
{
  const paints = MANIFEST.paints, Models = MANIFEST.models;
  Object.assign(paints, {
    // walls: render in soft colours, tile, concrete and metal siding
    mdCream: [238, 228, 206], mdWhite: [244, 242, 234], mdGrey: [204, 204, 200], mdBeige: [222, 206, 178], mdSand: [212, 190, 152], mdSky: [178, 196, 210], mdPink: [232, 198, 192], mdMint: [194, 220, 202], mdPeach: [236, 202, 170], mdLilac: [204, 196, 220],
    mdTileBlue: [78, 100, 128], mdTileBrick: [160, 100, 78], mdTileCream: [218, 206, 180], mdConcrete: [188, 186, 180], mdSiding: [128, 136, 146],
    // the bits that go with them: window frames, railings, balcony slabs, parapets and pipes
    mdFrame: [176, 182, 188], mdFrameDark: [72, 74, 84], mdRail: [58, 60, 70], mdRailLight: [196, 200, 206], mdPanel: [222, 226, 228], mdPanelBlue: [150, 172, 196], mdSlab: [212, 208, 200], mdParapet: [226, 222, 214], mdPipe: [126, 122, 118], mdBand: [196, 192, 184], mdDoor: [120, 92, 70], mdDoorGrey: [150, 156, 162], mdFrost: [214, 226, 232],
    // roofs
    mdRoofBrown: [142, 96, 70], mdRoofBrownB: [124, 82, 60], mdRoofGrey: [104, 108, 118], mdRoofGreyB: [90, 94, 104], mdRoofBlue: [82, 98, 128], mdRoofBlueB: [70, 84, 112], mdRoofGreen: [96, 126, 112], mdRoofGreenB: [82, 110, 98], mdRoofFlat: [170, 168, 162], mdRoofTar: [124, 124, 128], mdRoofMoss: [150, 164, 146], mdRoofSand: [196, 186, 164],
    // shops: shutters, awnings, boards and lettering
    mdShutter: [182, 184, 188], mdShutterLine: [150, 152, 158], mdAwnTeal: [70, 148, 146], mdAwnGreen: [78, 138, 92], mdAwnBlue: [66, 106, 168], mdAwnRed: [200, 70, 58], mdAwnYellow: [228, 184, 70], mdAwnBrown: [140, 98, 70], mdAwnWhite: [242, 238, 228],
    mdBoardWhite: [246, 244, 236], mdBoardYellow: [244, 212, 96], mdBoardRed: [204, 54, 48], mdBoardNavy: [44, 58, 102], mdBoardGreen: [52, 124, 82], mdBoardBrown: [118, 80, 56], mdBoardPink: [232, 132, 156], mdBoardBlue: [52, 104, 172], mdBoardCream: [240, 226, 196],
    mdInk: [36, 34, 44], mdInkWhite: [250, 248, 242], mdInkRed: [196, 46, 42], mdInkGold: [240, 200, 90], mdInkGreen: [44, 120, 80], mdInkBrown: [100, 66, 46],
    // and the convenience store's own colours, which glow after dark
    knLit: [236, 244, 255], knCoral: [240, 104, 90], knMint: [110, 206, 168], knWhite: [252, 250, 244],
    // things on balconies and roofs
    mdAC: [234, 234, 228], mdACDark: [132, 134, 138], mdFuton: [236, 192, 198], mdTowel: [190, 216, 236], mdTank: [214, 212, 204], mdLeaf: [86, 146, 80], mdLeafB: [64, 120, 66], mdPot: [176, 104, 72], mdBikeRed: [200, 60, 52], mdBikeBlue: [60, 100, 170],
  });

  /* ---------- lettering ---------- */
  // a small pixel font: each character eight rows of nine pixels, a pixel a sixteenth of a unit, so on the voxel grid it's crisp. The top bit is
  // the left-hand pixel
  const FONT = {
    'ラ': [124, 0, 254, 6, 4, 28, 48, 0], 'ー': [0, 0, 0, 254, 0, 0, 0, 0], 'メ': [4, 76, 120, 24, 60, 102, 192, 0], 'ン': [0, 192, 98, 6, 12, 56, 224, 0], 'そ': [124, 24, 48, 254, 16, 48, 28, 0],
    'ば': [207, 142, 190, 132, 220, 254, 190, 0], 'う': [124, 0, 124, 230, 6, 12, 56, 0], 'ど': [39, 32, 60, 120, 64, 192, 126, 0], 'ん': [32, 96, 96, 112, 210, 218, 142, 0], 'す': [24, 254, 56, 120, 120, 24, 48, 32],
    'し': [64, 64, 64, 64, 70, 70, 124, 0], 'カ': [16, 254, 254, 50, 38, 102, 204, 0], 'フ': [252, 254, 6, 4, 12, 56, 96, 0], 'ェ': [0, 0, 124, 124, 16, 16, 254, 0], 'パ': [11, 111, 76, 68, 198, 130, 130, 0],
    '本': [16, 511, 56, 124, 214, 511, 16, 16], 'く': [8, 56, 96, 64, 96, 56, 12, 0], 'り': [88, 124, 100, 68, 68, 12, 56, 0], 'さ': [16, 254, 248, 12, 124, 192, 124, 0], 'か': [32, 100, 510, 74, 75, 216, 176, 0],
    'な': [96, 254, 102, 76, 220, 190, 62, 0], 'や': [72, 126, 242, 98, 46, 32, 48, 0], 'お': [36, 254, 226, 124, 230, 186, 238, 0], 'た': [96, 240, 126, 78, 80, 208, 158, 0], 'こ': [124, 124, 24, 0, 64, 192, 126, 0],
    'め': [72, 124, 126, 242, 178, 230, 92, 0], 'が': [102, 96, 510, 74, 203, 216, 432, 0], 'ね': [64, 204, 254, 98, 194, 478, 95, 64], 'ク': [48, 126, 70, 132, 12, 24, 112, 0], 'リ': [68, 68, 68, 68, 12, 12, 56, 0],
    'ニ': [0, 124, 0, 0, 0, 254, 0, 0], 'グ': [55, 126, 68, 204, 8, 56, 96, 64], '中': [16, 254, 146, 146, 254, 16, 16, 16], 'と': [32, 32, 60, 112, 64, 192, 126, 0], 'マ': [254, 254, 6, 108, 56, 24, 8, 0],
    'ト': [96, 96, 96, 120, 110, 96, 96, 0], '山': [16, 146, 146, 146, 146, 146, 254, 130], '田': [254, 146, 146, 254, 146, 146, 254, 130], 'は': [196, 142, 190, 132, 220, 254, 252, 0],
  };
  const PX = 1 / 16, ADVANCE = 9 * PX, ROWS = 8;
  // the shops: what the board says, its colour, the lettering's, and the awning's. All made up, and none of them anyone's real name
  const SHOPS = [
    { text: 'ラーメン', board: 'mdBoardRed', ink: 'mdInkWhite', awning: 'mdAwnRed' }, { text: 'そば', board: 'mdBoardNavy', ink: 'mdInkWhite', awning: 'mdBoardNavy', noren: true },
    { text: 'うどん', board: 'mdBoardWhite', ink: 'mdInk', awning: 'mdAwnBrown', noren: true }, { text: 'すし', board: 'mdBoardNavy', ink: 'mdInkWhite', awning: 'mdBoardNavy', noren: true },
    { text: 'カフェ', board: 'mdBoardBrown', ink: 'mdBoardCream', awning: 'mdAwnGreen' }, { text: 'パン', board: 'mdBoardCream', ink: 'mdInkBrown', awning: 'mdAwnYellow' },
    { text: '本', board: 'mdBoardGreen', ink: 'mdInkWhite', awning: 'mdAwnGreen' }, { text: 'くすり', board: 'mdBoardWhite', ink: 'mdInkGreen', awning: 'mdAwnTeal' },
    { text: 'さかな', board: 'mdBoardBlue', ink: 'mdInkWhite', awning: 'mdAwnBlue' }, { text: 'やおや', board: 'mdBoardYellow', ink: 'mdInk', awning: 'mdAwnGreen' },
    { text: 'たばこ', board: 'mdBoardRed', ink: 'mdInkWhite', awning: 'mdAwnRed' }, { text: 'めがね', board: 'mdBoardWhite', ink: 'mdInk', awning: 'mdAwnBlue' },
    { text: 'クリーニング', board: 'mdBoardBlue', ink: 'mdInkWhite', awning: 'mdAwnTeal' }, { text: '中', board: 'mdBoardRed', ink: 'mdInkGold', awning: 'mdAwnRed' },
    { text: 'はな', board: 'mdBoardPink', ink: 'mdInkWhite', awning: 'mdAwnTeal' }, { text: 'ラーメン', board: 'mdBoardYellow', ink: 'mdInkRed', awning: 'mdAwnRed' },
  ];
  const NAMES = ['山田', '田中', '中山', '山中'];
  // what's painted big down the side of a tall building at the end of a row
  const BIG = ['ことりマート', 'ラーメン', 'カフェ', 'くすり', '山田', 'すし', 'パン', 'めがね'];
  const WALLS = ['mdCream', 'mdCream', 'mdWhite', 'mdWhite', 'mdGrey', 'mdBeige', 'mdSand', 'mdSky', 'mdPink', 'mdMint', 'mdPeach', 'mdLilac', 'mdConcrete', 'mdTileCream', 'mdSiding'];
  const LOWER = ['mdTileBlue', 'mdTileBrick', 'mdTileCream', 'mdConcrete', 'mdGrey'];
  const ROOFS = [['mdRoofBrown', 'mdRoofBrownB'], ['mdRoofGrey', 'mdRoofGreyB'], ['mdRoofBlue', 'mdRoofBlueB'], ['mdRoofGreen', 'mdRoofGreenB']];

  /* ---------- a building's own frame ---------- */
  // u runs along its front, left to right as you look at it from the street; v goes from its front to its back; z is up. face: the way its front
  // looks, S, N, E or W. Everything's given in u, v and z, and put in the world here, so one building can face any way
  function frame(m, o) {
    const { x0, y0, x1, y1, face } = o, ns = face === 'S' || face === 'N', W = ns ? x1 - x0 : y1 - y0, D = ns ? y1 - y0 : x1 - x0;
    const P = face === 'S' ? (u, v) => [x0 + u, y1 - v] : face === 'N' ? (u, v) => [x1 - u, y0 + v] : face === 'E' ? (u, v) => [x1 - v, y1 - u] : (u, v) => [x0 + v, y0 + u];
    const dir = face === 'S' ? (a, b) => [a, -b] : face === 'N' ? (a, b) => [-a, b] : face === 'E' ? (a, b) => [-b, -a] : (a, b) => [b, a];
    const at = ([u, v, z]) => [...P(u, v), z];
    return {
      W, D, ns,
      box(u0, v0, z0, u1, v1, z1, mat) { const [ax, ay] = P(u0, v0), [bx, by] = P(u1, v1); m.box(Math.min(ax, bx), Math.min(ay, by), z0, Math.max(ax, bx), Math.max(ay, by), z1, mat); },
      // a flat shape; from: a point behind it, so its thickness goes that way
      face(pts, mat, from) { m.face(pts.map(at), mat, from ? { from: at(from) } : { normal: [0, 0, 1] }); },
      tube(a, b, r0, r1, mat, opt) { m.tube(at(a), at(b), r0, r1, mat, opt); },
      ball(c, r, mat, opt = {}) { m.ball(at(c), r, mat, opt.squash && !ns ? { ...opt, squash: [opt.squash[1], opt.squash[0], opt.squash[2]] } : opt); },
      dir,
    };
  }
  // words on a board: from the left at u, with the bottom of the letters at z, standing proud of the board's face at v. Sideways: top to bottom
  function words(f, M, text, u, z, v, ink, down = false) {
    const mat = M(ink), chars = [...text];
    chars.forEach((ch, k) => {
      const rows = FONT[ch];
      if (!rows) return;
      const cu = down ? u : u + k * ADVANCE, cz = down ? z - k * (ROWS + 1) * PX : z;
      rows.forEach((bits, row) => {
        for (let col = 0; col < 9; col++) if ((bits >> (8 - col)) & 1) f.box(cu + col * PX, v - PX, cz + (ROWS - 1 - row) * PX, cu + (col + 1) * PX, v, cz + (ROWS - row) * PX, mat);
      });
    });
  }
  // words down a side wall, on a white board, top to bottom, scale times the size: side -1 the left wall, +1 the right. v: the middle of the
  // board across the wall; z: its top. Each letter reads the right way round from its side
  function sideWords(f, M, text, side, v, z, scale = 2) {
    const p = PX * scale, chars = [...text].filter(ch => FONT[ch]), h = chars.length * (ROWS + 1) * p + p, u = side < 0 ? 0 : f.W, out = side < 0 ? -1 : 1, Wb = 9 * p + 2 * p;
    f.box(Math.min(u, u + out * .04), v - Wb / 2, z - h, Math.max(u, u + out * .04), v + Wb / 2, z, M('mdBoardWhite'));
    const plane = u + out * .04, ink = M(text === 'ことりマート' ? 'knCoral' : 'mdBoardNavy');
    chars.forEach((ch, k) => {
      const rows = FONT[ch], top = z - p - k * (ROWS + 1) * p;
      rows.forEach((bits, row) => {
        for (let col = 0; col < 9; col++) if ((bits >> (8 - col)) & 1) {
          const c = side < 0 ? 8 - col : col, vv = v - 4.5 * p + c * p;
          f.box(Math.min(plane, plane + out * p), vv, top - (row + 1) * p, Math.max(plane, plane + out * p), vv + p, top - row * p, ink);
        }
      });
    });
  }
  const snap16 = v => Math.round(v * 16) / 16;
  const wide = text => [...text].length * ADVANCE;

  /* ---------- the parts ---------- */
  // a window in the front (v = 0) or the back (v = D, back = true): frame, glass, and a sill
  function windowAt(f, M, u, z, w, h, frame, back = false, frost = false) {
    const v = back ? f.D : 0, s = back ? 1 : -1, F = M(frame);
    f.box(u - w / 2 - .04, v + s * .015, z - .04, u + w / 2 + .04, v, z + h + .04, F);
    f.box(u - w / 2, v + s * .03, z, u + w / 2, v + s * .015, z + h, M(frost ? 'mdFrost' : 'glass'));
    if (w > .45) f.box(u - .015, v + s * .04, z, u + .015, v + s * .03, z + h, F);
    f.box(u - w / 2 - .06, v + s * .09, z - .07, u + w / 2 + .06, v, z - .03, F);
  }
  // a window in a side wall: left (side -1) or right (+1)
  function sideWindow(f, M, side, v, z, w, h, frame) {
    const u = side < 0 ? 0 : f.W, s = side < 0 ? -1 : 1, F = M(frame);
    f.box(Math.min(u, u + s * .015), v - w / 2 - .04, z - .04, Math.max(u, u + s * .015), v + w / 2 + .04, z + h + .04, F);
    f.box(Math.min(u + s * .015, u + s * .03), v - w / 2, z, Math.max(u + s * .015, u + s * .03), v + w / 2, z + h, M('glass'));
  }
  // an air conditioner's outside box, against the wall at v, with its fan
  function aircon(f, M, u, v, z, out = -1) {
    f.box(u - .19, v + out * .24, z, u + .19, v, z + .27, M('mdAC'));
    f.ball([u - .04, v + out * .245, z + .135], .09, M('mdACDark'), { squash: [1, .2, 1] });
  }
  // a railing: a rail on top, and bars, from (ua, va) to (ub, vb) at height z
  function railing(f, M, ua, va, ub, vb, z, h = .42, paint = 'mdRailLight') {
    const R = M(paint), len = Math.hypot(ub - ua, vb - va), n = Math.max(1, Math.round(len / .2));
    f.tube([ua, va, z + h], [ub, vb, z + h], .025, .025, R, { sides: 4, caps: false });
    f.tube([ua, va, z + .05], [ub, vb, z + .05], .015, .015, R, { sides: 4, caps: false });
    for (let k = 0; k <= n; k++) { const t = k / n, u = ua + (ub - ua) * t, v = va + (vb - va) * t; f.tube([u, v, z], [u, v, z + h], .012, .012, R, { sides: 4, caps: false }); }
  }
  // a balcony across the front at floor z: a slab, a railing, and sometimes washing, a futon, a plant or an air conditioner
  function balcony(f, M, u0, u1, z, deep, roll, front) {
    f.box(u0, -deep, z - .06, u1, 0, z + .02, M('mdSlab'));
    if (front.panel) {
      // a solid front: frosted glass, metal or concrete, with a rail along the top
      f.box(u0, -deep, z + .02, u1, -deep + .05, z + .4, M(front.panel));
      for (const u of [u0, u1 - .05]) f.box(u, -deep, z + .02, u + .05, 0, z + .4, M(front.panel));
      f.box(u0 - .01, -deep - .01, z + .4, u1 + .01, -deep + .06, z + .44, M(front.rail));
    } else {
      railing(f, M, u0 + .03, -deep + .03, u1 - .03, -deep + .03, z + .02, .42, front.rail);
      railing(f, M, u0 + .03, -deep + .03, u0 + .03, -.02, z + .02, .42, front.rail);
      railing(f, M, u1 - .03, -deep + .03, u1 - .03, -.02, z + .02, .42, front.rail);
    }
    if (roll < .3) {
      // a futon over the rail, airing
      const u = u0 + (u1 - u0) * (.3 + roll), h = .3;
      f.box(u - .22, -deep - .02, z + .44 - h, u + .22, -deep + .04, z + .5, M('mdFuton'));
    } else if (roll < .5) {
      f.tube([u0 + .1, -deep * .5, z + .7], [u1 - .1, -deep * .5, z + .7], .01, .01, M('mdRail'));
      for (let k = 0; k < 3; k++) { const u = u0 + .3 + k * .32; if (u < u1 - .2) f.box(u - .08, -deep * .5 - .01, z + .48, u + .08, -deep * .5 + .01, z + .7, M(k % 2 ? 'mdTowel' : 'mdAwnWhite')); }
    } else if (roll < .7) aircon(f, M, u1 - .35, -.02, z + .03, -1);
    if (roll > .8) { f.box(u0 + .15, -deep + .1, z + .02, u0 + .35, -deep + .3, z + .2, M('mdPot')); f.ball([u0 + .25, -deep + .2, z + .32], .16, M('mdLeaf'), { lump: .5, seed: roll * 9 }); }
  }
  // a bicycle by the wall, side on
  function bicycle(f, M, u, v, z, paint) {
    const T = M('tyre'), B = M(paint);
    for (const a of [-.22, .22]) f.tube([u + a, v - .03, z + .16], [u + a, v + .03, z + .16], .16, .16, T, { sides: 8 });
    f.tube([u - .22, v, z + .16], [u, v, z + .3], .02, .02, B);
    f.tube([u, v, z + .3], [u + .22, v, z + .16], .02, .02, B);
    f.tube([u - .05, v, z + .36], [u + .12, v, z + .36], .02, .02, B);
    f.box(u + .14, v - .08, z + .32, u + .3, v + .08, z + .42, M('mdRail'));
  }
  // a plant in a pot
  function potted(f, M, u, v, z, s = 1) {
    f.box(u - .1 * s, v - .1 * s, z, u + .1 * s, v + .1 * s, z + .18 * s, M('mdPot'));
    f.ball([u, v, z + .3 * s], .17 * s, M('mdLeaf'), { lump: .6, seed: u * 7 + v });
    f.ball([u + .06 * s, v - .05 * s, z + .42 * s], .1 * s, M('mdLeafB'), { lump: .6, seed: u * 3 });
  }

  /* ---------- the building ---------- */
  // o: x0, y0, x1, y1, the plot; face; z, the ground at its front; floors; kind: 'home', 'shop', 'apartment' or 'konbini'; seed, from 0 to 1, which
  // picks everything else; start, end: whether its left and right walls show, at the end of a row; shop: one of SHOPS, for a shop
  Models.modern = (m, M, o) => {
    const f = frame(m, o), { W, D } = f, kind = o.kind || 'home', floors = Math.max(1, o.floors || 2), z = o.z;
    let s = Math.floor((o.seed || .5) * 2147483646) + 1;
    const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }, pick = list => list[Math.floor(r() * list.length)];
    const konbini = kind === 'konbini', shop = kind === 'shop' || konbini, flat = konbini || kind === 'apartment' || r() < .55;
    const wall = konbini ? 'mdWhite' : pick(WALLS), lower = !konbini && r() < .35 ? pick(LOWER) : wall, frameMat = r() < .7 ? 'mdFrame' : 'mdFrameDark';
    // a shop's ground floor is taller, with room for its board over the door
    const ground = shop ? 1.5 : .84, up = .82, height = ground + (floors - 1) * up;
    // a room on the roof, set back from the front behind a terrace, on some flat roofs. Not on the narrowest
    const terrace = flat && !konbini && floors >= 2 && W >= 2.5 && D >= 3 && r() < .38, setback = terrace ? Math.min(1.1, D * .35) : 0;
    const top = terrace ? height - up : height, sides = [o.start ? -1 : 0, o.end ? 1 : 0].filter(Boolean);
    // the walls, down into the ground so a slope never shows under them, and the ground floor's own facing
    f.box(0, 0, z - .6, W, D, z + top, M(wall));
    if (lower !== wall) f.box(-.01, -.01, z - .6, W + .01, D + .01, z + ground, M(lower));
    if (terrace) f.box(0, setback, z + top, W, D, z + height, M(wall));
    // a band at every floor
    for (let k = 1; k < floors; k++) { const zf = z + ground + (k - 1) * up; if (terrace && k === floors - 1) break; f.box(-.02, -.02, zf - .03, W + .02, .02, zf + .03, M('mdBand')); }
    /* the floors above the ground: windows, and balconies on some, with a solid front or a railing */
    const bal = konbini ? 0 : kind === 'apartment' ? 1 : r() < .55 ? (r() < .5 ? 1 : 2) : 0, deep = .38 + r() * .14, bays = Math.max(1, Math.round(W / 1.25));
    const front = r() < .5 ? { panel: pick(['mdPanel', 'mdFrost', 'mdParapet', 'mdPanelBlue', wall]), rail: r() < .6 ? 'mdRailLight' : 'mdRail' } : { rail: r() < .75 ? 'mdRailLight' : 'mdRail' };
    for (let k = 1; k < floors; k++) {
      const zf = z + ground + (k - 1) * up, room = terrace && k === floors - 1, v0 = room ? setback : 0;
      if (room) {
        // the room on the roof: a window or two, and the terrace in front with a railing
        for (let b = 0; b < Math.max(1, bays - 1); b++) { const u = (b + .5) * W / Math.max(1, bays - 1); f.box(u - .3, v0 - .015, zf + .22, u + .3, v0, zf + .62, M(frameMat)); f.box(u - .26, v0 - .03, zf + .25, u + .26, v0 - .015, zf + .59, M('glass')); }
        railing(f, M, .05, .05, W - .05, .05, zf, .42, front.rail);
        if (r() < .7) potted(f, M, W * .2, setback * .5, zf, .9);
        if (r() < .5) potted(f, M, W * .75, setback * .4, zf, .8);
        continue;
      }
      const withBalcony = bal === 1 || (bal === 2 && k === floors - 1);
      if (withBalcony) {
        // a sliding glass door onto it, and a window beside, behind the front
        balcony(f, M, .12, W - .12, zf, deep, r(), front);
        for (let b = 0; b < bays; b++) { const u = (b + .5) * W / bays; f.box(u - .32, -.015, zf + .02, u + .32, 0, zf + .66, M(frameMat)); f.box(u - .28, -.03, zf + .05, u + .28, -.015, zf + .63, M('glass')); }
      } else for (let b = 0; b < bays; b++) {
        const u = (b + .5) * W / bays;
        windowAt(f, M, u, zf + .26, Math.min(.72, W / bays * .6), .38, frameMat, false, r() < .15);
        // now and then a little railing across it, or an air conditioner on a bracket under it
        if (r() < .2) railing(f, M, u - .36, -.1, u + .36, -.1, zf + .2, .2, front.rail);
        else if (r() < .18) aircon(f, M, u + .45, 0, zf + .02);
      }
      // the back, plainer
      for (let b = 0; b < Math.max(1, bays - 1); b++) windowAt(f, M, (b + .5) * W / Math.max(1, bays - 1), zf + .3, .4, .32, frameMat, true);
    }
    // the side walls that show, at the end of a row: small windows, an air conditioner, and on some tall ones a big sign
    const bigSign = sides.length && floors >= 3 && r() < .35 ? (shop ? null : pick(BIG)) : null;
    for (const side of sides) {
      const u = side < 0 ? 0 : W;
      for (let k = 1; k < floors; k++) { const zf = z + ground + (k - 1) * up; if (terrace && k === floors - 1) continue; sideWindow(f, M, side, D * .72, zf + .3, .4, .32, frameMat); }
      sideWindow(f, M, side, D * .72, z + .3, .4, .32, frameMat);
      if (r() < .6) f.box(u + (side < 0 ? -.27 : 0), D * .82, z + ground + .02, u + (side < 0 ? 0 : .27), D * .82 + .38, z + ground + .29, M('mdAC'));
      if (bigSign && side === sides[0]) sideWords(f, M, bigSign, side, D * .34, snap16(z + top - .3), 2);
    }
    // a drainpipe down a front corner
    const pipeU = r() < .5 ? .08 : W - .08;
    f.tube([pipeU, -.06, z], [pipeU, -.06, z + top], .03, .03, M('mdPipe'), { sides: 6 });
    /* the roof */
    let peak = z + height + .2;
    if (flat) {
      // a parapet round the edge, and what's up there: a water tank, air conditioners, a little room over the stairs, an aerial
      const zt = z + height, P = M('mdParapet'), v0 = terrace ? setback : 0;
      f.box(0, v0, zt, W, v0 + .08, zt + .2, P); f.box(0, D - .08, zt, W, D, zt + .2, P);
      f.box(0, v0, zt, .08, D, zt + .2, P); f.box(W - .08, v0, zt, W, D, zt + .2, P);
      f.box(.08, v0 + .08, zt, W - .08, D - .08, zt + .03, M(pick(['mdRoofFlat', 'mdRoofFlat', 'mdRoofTar', 'mdRoofMoss', 'mdRoofSand'])));
      if (terrace) { f.box(0, 0, z + top, W, .08, z + top + .12, P); f.box(.05, .05, z + top, W - .05, setback, z + top + .02, M('mdTileCream')); }
      if (!terrace && floors >= 3 && W >= 2.5 && D >= 2.8 && r() < .4) {
        const a = r() < .5 ? .25 : W - 1.25;
        f.box(a, D - 1.2, zt, a + 1, D - .2, zt + .72, M(wall));
        f.box(a + .3, D - 1.215, zt, a + .7, D - 1.2, zt + .6, M('mdDoorGrey'));
        f.box(a - .04, D - 1.24, zt + .72, a + 1.04, D - .16, zt + .78, P);
      }
      const roll = r();
      if (roll < .32 && W > 2.4) { f.tube([W * .7, D * .55, zt], [W * .7, D * .55, zt + .5], .28, .28, M('mdTank'), { sides: 10 }); f.box(W * .7 - .3, D * .55 - .3, zt, W * .7 + .3, D * .55 + .3, zt + .12, M('mdRail')); }
      else if (roll < .7) { aircon(f, M, W * .3, D * .6, zt + .03, 1); if (W > 3) aircon(f, M, W * .62, D * .6, zt + .03, 1); }
      if (r() < .45) { const u = W * .2, v = D * .45; f.tube([u, v, zt], [u, v, zt + .9], .015, .015, M('mdRail')); f.tube([u - .25, v, zt + .8], [u + .25, v, zt + .8], .012, .012, M('mdRail')); f.tube([u - .18, v, zt + .66], [u + .18, v, zt + .66], .012, .012, M('mdRail')); }
      if (r() < .3) { const v = D * .3; f.tube([.4, v, zt + .5], [W - .4, v, zt + .5], .01, .01, M('mdRail')); for (const u of [.4, W - .4]) f.tube([u, v, zt], [u, v, zt + .52], .015, .015, M('mdRail')); for (let k = 0; k < 3; k++) { const u = .7 + k * .45; if (u < W - .6) f.box(u - .1, v - .01, zt + .28, u + .1, v + .01, zt + .5, M(k % 2 ? 'mdTowel' : 'mdFuton')); } }
    } else {
      // a low hipped roof, or a gable across the front, in tile, overhanging a little
      const [A, B] = pick(ROOFS), zt = z + height, over = .22, rise = Math.min(.55, D * .14 + .15), hip = r() < .55;
      peak = zt + rise;
      const L = -over, R = W + over, F = -over, K = D + over;
      if (hip && W > 1.6) {
        const inset = Math.min((R - L) / 2 - .05, (K - F) / 2), ridgeV = (F + K) / 2;
        f.face([[L, F, zt - .04], [R, F, zt - .04], [R - inset, ridgeV, zt + rise], [L + inset, ridgeV, zt + rise]], M(A), [W / 2, D / 2, zt - .5]);
        f.face([[L, K, zt - .04], [R, K, zt - .04], [R - inset, ridgeV, zt + rise], [L + inset, ridgeV, zt + rise]], M(B), [W / 2, D / 2, zt - .5]);
        f.face([[L, F, zt - .04], [L, K, zt - .04], [L + inset, ridgeV, zt + rise]], M(B), [W / 2, D / 2, zt - .5]);
        f.face([[R, F, zt - .04], [R, K, zt - .04], [R - inset, ridgeV, zt + rise]], M(B), [W / 2, D / 2, zt - .5]);
        f.tube([L + inset, ridgeV, zt + rise], [R - inset, ridgeV, zt + rise], .04, .04, M('ridgeDark'), { sides: 4 });
      } else {
        // the ridge runs left to right, so the gables are on the sides
        const ridgeV = (F + K) / 2;
        f.face([[L, F, zt - .04], [R, F, zt - .04], [R, ridgeV, zt + rise], [L, ridgeV, zt + rise]], M(A), [W / 2, D / 2, zt - .5]);
        f.face([[L, K, zt - .04], [R, K, zt - .04], [R, ridgeV, zt + rise], [L, ridgeV, zt + rise]], M(B), [W / 2, D / 2, zt - .5]);
        for (const u of [0, W]) f.face([[u, 0, zt], [u, D, zt], [u, D / 2, zt + rise - .04]], M(wall), [W / 2, D / 2, zt]);
        f.tube([L, ridgeV, zt + rise], [R, ridgeV, zt + rise], .035, .035, M('ridgeDark'), { sides: 4 });
      }
    }
    /* the ground floor */
    const zg = z;
    if (konbini) {
      // the convenience store: glass right across, stripes of mint and coral, and its name on a white band, all lit after dark
      f.box(.12, -.03, zg, W - .12, 0, zg + .82, M('knLit'));
      const n = Math.max(2, Math.round(W / .9));
      for (let k = 0; k <= n; k++) { const u = .12 + (W - .24) * k / n; f.box(u - .025, -.05, zg, u + .025, -.03, zg + .82, M('mdFrame')); }
      f.box(W / 2 - .35, -.06, zg, W / 2 + .35, -.03, zg + .76, M('mdFrame'));
      f.box(W / 2 - .3, -.07, zg + .02, W / 2 + .3, -.06, zg + .72, M('knLit'));
      f.box(0, -.06, zg + .82, W, 0, zg + .88, M('knMint'));
      f.box(0, -.06, zg + .88, W, 0, zg + .9, M('knWhite'));
      f.box(0, -.06, zg + .9, W, 0, zg + .95, M('knCoral'));
      const name = W >= 3.75 ? 'ことりマート' : 'ことり', tw = wide(name), u0 = snap16(W / 2 - tw / 2), base = snap16(zg + .99);
      f.box(0, -.06, zg + .95, W, 0, zg + 1.5, M('knWhite'));
      words(f, M, name, u0, base, -.06, 'knCoral');
      // and the floor above reaches out over the door a little
      f.box(-.02, -.34, zg + 1.5, W + .02, 0, zg + 1.56, M('mdSlab'));
      // outside: vending machines, lit, and the bins
      const side = r() < .5 ? .3 : W - .9;
      for (const [k, paint] of [[0, 'vendRed'], [1, r() < .5 ? 'vendBlue' : 'vendRed']]) {
        const u = side + k * .32;
        f.box(u, -.36, zg, u + .3, -.06, zg + .66, M(paint));
        f.box(u + .03, -.37, zg + .3, u + .27, -.36, zg + .6, M('vendLit'));
        f.box(u + .05, -.37, zg + .08, u + .25, -.36, zg + .16, M('mdRail'));
      }
      const binU = side < W / 2 ? W - .9 : .3;
      for (let k = 0; k < 3; k++) f.box(binU + k * .2, -.3, zg, binU + k * .2 + .18, -.1, zg + .36, M(['mdAwnBlue', 'mdAwnGreen', 'mdAwnYellow'][k]));
    } else if (shop) {
      const sh = o.shop || SHOPS[Math.floor(r() * SHOPS.length)], open = r() < .82, glass = open ? 'glassLit' : 'glass';
      if (open) {
        // a shop front: glass, a door, and its curtain if it's that kind of place
        f.box(.1, -.03, zg, W - .1, 0, zg + .74, M(glass));
        const n = Math.max(2, Math.round(W / .8));
        for (let k = 0; k <= n; k++) { const u = .1 + (W - .2) * k / n; f.box(u - .025, -.05, zg, u + .025, -.03, zg + .74, M('mdFrameDark')); }
        f.box(-.01, -.04, zg + .74, W + .01, 0, zg + .8, M('mdFrameDark'));
        if (sh.noren) for (let k = 0; k < 3; k++) { const u = W / 2 - .33 + k * .22; f.box(u, -.07, zg + .46, u + .2, -.05, zg + .74, M(sh.awning)); }
      } else {
        // shut for the day: a shutter, with its lines
        f.box(.1, -.03, zg, W - .1, 0, zg + .8, M('mdShutter'));
        for (let k = 1; k < 9; k++) f.box(.1, -.04, zg + k * .09, W - .1, -.03, zg + k * .09 + .015, M('mdShutterLine'));
      }
      if (r() < .55) {
        // a fabric awning, sloping out over the pavement, under the board
        const aw = M(sh.awning), white = M('mdAwnWhite'), striped = r() < .4, n = Math.max(2, Math.round(W / .3));
        for (let k = 0; k < n; k++) { const ua = W * k / n, ub = W * (k + 1) / n; f.face([[ua, 0, zg + .88], [ub, 0, zg + .88], [ub, -.5, zg + .7], [ua, -.5, zg + .7]], striped && k % 2 ? white : aw, [(ua + ub) / 2, .2, zg + .5]); }
        f.box(0, -.52, zg + .62, W, -.48, zg + .7, aw);
      } else f.box(-.02, -.4, zg + .82, W + .02, 0, zg + .88, M(sh.awning));
      // the board across the front, over the awning, with the shop's name
      const fit = Math.max(1, Math.floor((W - .3) / ADVANCE)), text = [...sh.text].length > fit ? [...sh.text].slice(0, fit).join('') : sh.text, tw = wide(text), u0 = snap16(W / 2 - tw / 2), base = snap16(zg + .96);
      f.box(Math.max(.02, u0 - .14), -.06, base - .05, Math.min(W - .02, u0 + tw + .14), 0, base + ROWS * PX + .05, M(sh.board));
      words(f, M, text, u0, base, -.06, sh.ink);
      // and on some, a sign standing out from the wall, read from along the street: the same name, top to bottom
      if (floors >= 2 && r() < .5) {
        const n = [...sh.text].length, h = n * (ROWS + 1) * PX + .1, zt = snap16(Math.min(z + top - .1, zg + ground + .2 + h)), u = r() < .5 ? .06 : W - .06, out = .5;
        f.box(u - .04, -out, zt - h, u + .04, -.02, zt, M(sh.board));
        // on both faces, so it reads from either way along the street. Each letter is turned so it reads the right way round from its side
        for (const sideSign of [-1, 1]) {
          const plane = u + sideSign * .04;
          [...sh.text].forEach((ch, k) => {
            const rows = FONT[ch];
            if (!rows) return;
            const cz = zt - .05 - (k + 1) * (ROWS + 1) * PX + PX;
            rows.forEach((bits, row) => { for (let col = 0; col < 9; col++) if ((bits >> (8 - col)) & 1) { const vv = -out + .05 + (sideSign > 0 ? col : 8 - col) * PX; f.box(Math.min(plane, plane + sideSign * PX), vv, cz + (ROWS - 1 - row) * PX, Math.max(plane, plane + sideSign * PX), vv + PX, cz + (ROWS - row) * PX, M(sh.ink)); } });
          });
        }
      }
      // a plant by the door
      if (r() < .5) potted(f, M, W - .2, -.25, zg, .9);
    } else {
      // a home: the front door under a little canopy, a window, the meter box, and a bicycle or a plant
      const doorU = r() < .5 ? .45 : W - .45, door = r() < .5 ? 'mdDoor' : 'mdDoorGrey';
      f.box(doorU - .25, -.03, zg, doorU + .25, 0, zg + .68, M(door));
      f.box(doorU - .2, -.04, zg + .3, doorU - .16, -.03, zg + .36, M('mdFrame'));
      f.box(doorU - .38, -.3, zg + .74, doorU + .38, 0, zg + .79, M('mdSlab'));
      const winU = doorU < W / 2 ? W - .7 : .7;
      if (W > 2.2) windowAt(f, M, winU, zg + .3, Math.min(.7, W - 1.9), .34, frameMat, false, true);
      if (W > 3.4 && r() < .4) {
        // a garage
        const gu = doorU < W / 2 ? W - 1.3 : 1.3;
        f.box(gu - .6, -.03, zg, gu + .6, 0, zg + .66, M('mdShutter'));
        for (let k = 1; k < 7; k++) f.box(gu - .6, -.04, zg + k * .09, gu + .6, -.03, zg + k * .09 + .012, M('mdShutterLine'));
      }
      f.box(doorU + (doorU < W / 2 ? .34 : -.46), -.04, zg + .38, doorU + (doorU < W / 2 ? .46 : -.34), 0, zg + .54, M('mdACDark'));
      const roll = r();
      if (roll < .4) bicycle(f, M, doorU < W / 2 ? doorU + .75 : doorU - .75, -.25, zg, r() < .5 ? 'mdBikeRed' : 'mdBikeBlue');
      else if (roll < .75) potted(f, M, doorU < W / 2 ? doorU + .5 : doorU - .5, -.18, zg);
      // the name by the door, on some
      if (r() < .3) { const name = pick(NAMES), tw = wide(name), u0 = snap16(doorU - tw / 2), base = snap16(zg + .82); f.box(u0 - .04, -.05, base - .03, u0 + tw + .04, -.03, base + ROWS * PX + .03, M('mdBoardWhite')); words(f, M, name, u0, base, -.05, 'mdInk'); }
    }
    // an outside stair up the side to the first floor, at the end of a row, on some two- and three-storey buildings. noStair: there's a road
    // beside that wall, and it would stand out over it
    if (sides.length && floors >= 2 && floors <= 3 && !konbini && !bigSign && !o.noStair && r() < .5) {
      const side = sides[0], u = side < 0 ? -.55 : W + .55, z1 = zg + ground, steps = 8, v0 = D - .3, v1 = Math.max(.6, D - 2.4);
      for (let k = 0; k < steps; k++) { const v = v0 + (v1 - v0) * k / steps, zz = zg + (z1 - zg) * (k + 1) / steps; f.box(u - .25, Math.min(v, v + (v1 - v0) / steps), zz - .05, u + .25, Math.max(v, v + (v1 - v0) / steps), zz, M('mdRail')); }
      f.box(u - .27, v1 - .7, z1 - .06, u + .27, v1, z1, M('mdRail'));
      railing(f, M, u + side * .26, v0, u + side * .26, v1 - .7, zg, .45, 'mdRail');
    }
    // how high it reaches, for what it hides
    return { top: peak };
  };
  Models.modernFont = FONT;
  Models.modernShops = SHOPS;
}
