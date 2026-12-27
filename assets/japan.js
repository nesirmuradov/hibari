/* Japan: everything that gives the island its look, built from the same simple shapes as the rest of the manifest. Anything here
   replaces the model of the same name, so the plan's places stay where they are and only what stands on them changes. */
'use strict';
{
  const paints = MANIFEST.paints, Models = MANIFEST.models, footprints = MANIFEST.footprints;
  Object.assign(paints, {
    // timber, plaster and paper
    jpWood: [116, 80, 56], jpWoodDark: [70, 48, 40], jpWoodPale: [176, 136, 92], jpPlaster: [242, 234, 216], jpPlasterDim: [214, 204, 186], jpPaper: [248, 240, 216], stoneFoot: [132, 128, 128], stoneLight: [176, 172, 168], stoneDark: [112, 110, 114], kuraBlack: [52, 50, 58],
    // roofs: charcoal and slate tile, the red-brown tile of the coast, and thatch
    roofRed: [152, 76, 58], roofRedB: [132, 64, 50], roofBlue: [76, 88, 114], roofBlueB: [64, 74, 98], roofOrange: [170, 100, 60], roofOrangeB: [148, 86, 52], roofGreen: [88, 116, 100], roofGreenB: [74, 100, 86], roofBrown: [88, 84, 86], roofBrownB: [74, 70, 74], roofYellow: [180, 148, 94], roofYellowB: [158, 126, 76],
    tileRed: [76, 82, 102], tileRedB: [64, 70, 88], tileBlue: [66, 76, 102], tileBlueB: [56, 64, 88], tileBrown: [88, 82, 80], tileBrownB: [74, 70, 68], tileSlate: [70, 76, 88], tileSlateB: [58, 64, 76], tileOchre: [94, 116, 100], tileOchreB: [80, 100, 86], thatch: [180, 148, 94], thatchDark: [150, 118, 72], ridgeDark: [58, 54, 60],
    // the city's walls, in old plaster and timber instead of pastel paint
    wallCream: [240, 230, 208], wallPeach: [216, 198, 172], wallGold: [198, 164, 116], wallRose: [172, 118, 94], wallMint: [156, 166, 150], wallBlue: [126, 140, 156], wallBrick: [122, 86, 68],
    // shrine colours
    vermilion: [226, 66, 42], vermilionDark: [176, 46, 34], gold: [240, 196, 84], lanternRed: [255, 96, 66], lanternGold: [255, 208, 120], lanternPale: [255, 232, 170], ropeWhite: [240, 236, 220],
    // plants
    mapleRed: [212, 62, 44], mapleDeep: [168, 44, 40], mapleOrange: [236, 128, 50], mapleGold: [244, 184, 66], citrusLeaf: [52, 134, 82], citrusDeep: [38, 112, 72], citrusFruit: [255, 188, 46], cedar: [38, 92, 72], cedarLight: [54, 112, 84], pineDark: [44, 96, 74], pineLight: [66, 122, 88], bambooStem: [120, 174, 92], bambooDark: [90, 150, 80], bambooLeaf: [104, 176, 84], teaLeaf: [62, 142, 80], riceGreen: [108, 186, 86], riceGold: [226, 182, 72], blossom: [255, 196, 214], blossomDeep: [248, 158, 188],
    duck: [248, 246, 236], duckBill: [244, 160, 52], poleDark: [66, 62, 70], vendRed: [196, 62, 54], vendBlue: [64, 104, 170], vendLit: [236, 244, 255], towerOrange: [238, 94, 44], towerWhite: [246, 242, 232], mirrorOrange: [236, 120, 40], mirrorGlass: [176, 214, 232],
  });
  MANIFEST.japan = true;

  const hash2 = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };

  /* ---------- roofs ---------- */
  // a gable roof with a soft curve and courses of tile. cx, cy: its middle. len: half its length along the ridge. span: half its width
  function gable(m, M, o) {
    const { x, cy, z, len, span, rise, over = .22, a = 'tileSlate', b = o.a ? o.a + 'B' : 'tileSlateB', ridge = 'x', rows = 6, curve = 1.25, cap = 'ridgeDark', wall } = o;
    const along = ridge === 'x', P = (q, r, zz) => (along ? [x + q, cy + r, zz] : [x + r, cy + q, zz]), reach = span + over, centre = [x, cy, z + .05], A = M(a), B = M(b);
    const zr = r => z + rise - rise * Math.pow(Math.abs(r) / span, curve);
    // solid inside, so a far slope seen at a shallow angle never shows its underside
    for (let k = 0; k < 5; k++) { const r0 = span * (1 - k / 5), r1 = span * (1 - (k + 1) / 5); m.box(...P(-len, -r1, zr(r0)), ...P(len, r1, zr(r1)), M(a)); }
    for (const side of [-1, 1]) for (let k = 0; k < rows; k++) {
      const r0 = reach * k / rows, r1 = reach * (k + 1) / rows;
      m.face([P(-len - over, side * r0, zr(r0)), P(len + over, side * r0, zr(r0)), P(len + over, side * r1, zr(r1)), P(-len - over, side * r1, zr(r1))], k % 2 ? B : A, { from: centre });
    }
    m.tube(P(-len - over, 0, z + rise + .02), P(len + over, 0, z + rise + .02), .055, .055, M(cap));
    for (const end of [-1, 1]) {
      m.ball(P(end * (len + over), 0, z + rise + .05), .1, M(cap), { squash: [1, 1, .8] });
      if (wall) m.face([P(end * len, -span, z), P(end * len, span, z), P(end * len, 0, z + rise)], M(wall), { from: centre });
    }
  }
  // the shape that says Japan: a four-sided skirt, with a small gable sitting on top of it
  function hipGable(m, M, o) {
    const { x, cy, z, hx, hy, rise, over = .3, a = 'tileSlate', b = o.a ? o.a + 'B' : 'tileSlateB', ridge = 'x', wall = 'jpWoodDark', cap = 'ridgeDark' } = o, along = ridge === 'x';
    const A = M(a), B = M(b), centre = [x, cy, z + .05], zt = z + rise * .56, ex = hx + over, ey = hy + over, tx = along ? hx * .76 : hx * .46, ty = along ? hy * .46 : hy * .76;
    const ring = t => { const c = t * t * .4 + t * .6; return [ex + (tx - ex) * t, ey + (ty - ey) * t, z + (zt - z) * c]; };
    for (let k = 0; k < 4; k++) {
      const [ax, ay, az] = ring(k / 4), [bx, by, bz] = ring((k + 1) / 4), P = k % 2 ? B : A;
      m.face([[x - ax, cy + ay, az], [x + ax, cy + ay, az], [x + bx, cy + by, bz], [x - bx, cy + by, bz]], P, { from: centre });
      m.face([[x - ax, cy - ay, az], [x + ax, cy - ay, az], [x + bx, cy - by, bz], [x - bx, cy - by, bz]], P, { from: centre });
      m.face([[x + ax, cy - ay, az], [x + ax, cy + ay, az], [x + bx, cy + by, bz], [x + bx, cy - by, bz]], P, { from: centre });
      m.face([[x - ax, cy - ay, az], [x - ax, cy + ay, az], [x - bx, cy + by, bz], [x - bx, cy - by, bz]], P, { from: centre });
    }
    const top = z + rise, W = M(wall), rows = 3;
    // solid inside, so a far slope seen at a shallow angle never shows its underside
    for (let k = 0; k < 4; k++) { const [, , az] = ring(k / 4), [bx, by, bz] = ring((k + 1) / 4); m.box(x - bx, cy - by, az, x + bx, cy + by, bz, A); }
    for (let k = 0; k < 4; k++) { const q0 = k / 4, q1 = (k + 1) / 4, sx = along ? tx : tx * (1 - q1), sy = along ? ty * (1 - q1) : ty; m.box(x - sx, cy - sy, zt + (top - zt) * q0, x + sx, cy + sy, zt + (top - zt) * q1, A); }
    for (let k = 0; k < rows; k++) {
      const q0 = k / rows, q1 = (k + 1) / rows, P = k % 2 ? B : A, spanAt = q => 1 - q, zAt = q => zt + (top - zt) * q;
      for (const s of [-1, 1]) {
        if (along) m.face([[x - tx, cy + s * ty * spanAt(q0), zAt(q0)], [x + tx, cy + s * ty * spanAt(q0), zAt(q0)], [x + tx, cy + s * ty * spanAt(q1), zAt(q1)], [x - tx, cy + s * ty * spanAt(q1), zAt(q1)]], P, { from: [x, cy, zt - .4] });
        else m.face([[x + s * tx * spanAt(q0), cy - ty, zAt(q0)], [x + s * tx * spanAt(q0), cy + ty, zAt(q0)], [x + s * tx * spanAt(q1), cy + ty, zAt(q1)], [x + s * tx * spanAt(q1), cy - ty, zAt(q1)]], P, { from: [x, cy, zt - .4] });
      }
    }
    for (const s of [-1, 1]) {
      if (along) m.face([[x + s * tx * .96, cy - ty, zt], [x + s * tx * .96, cy + ty, zt], [x + s * tx * .96, cy, top]], W, { normal: [s, 0, 0] });
      else m.face([[x - tx, cy + s * ty * .96, zt], [x + tx, cy + s * ty * .96, zt], [x, cy + s * ty * .96, top]], W, { normal: [0, s, 0] });
    }
    const end = q => (along ? [x + q, cy, top + .03] : [x, cy + q, top + .03]), span = along ? tx : ty;
    m.tube(end(-span - .06), end(span + .06), .07, .07, M(cap));
    for (const s of [-1, 1]) m.ball(end(s * (span + .1)), .12, M(cap), { squash: [1, 1, .9] });
  }
  // a four-sided roof skirt, as on a pagoda or a castle
  function skirt(m, M, cx, cy, z, half, over, rise, a, b, top = .25) {
    const o = half + over, i = half * top, A = M(a), B = M(b || a + 'B'), c = [cx, cy, z - .1];
    m.box(cx - half * .72, cy - half * .72, z, cx + half * .72, cy + half * .72, z + rise * .36, A);
    m.box(cx - i, cy - i, z + rise * .36, cx + i, cy + i, z + rise, A);
    for (const [ax, ay, bx, by] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) {
      const mid = z + rise * .36;
      m.face([[cx + ax * o, cy + ay * o, z], [cx + bx * o, cy + by * o, z], [cx + bx * half * .72, cy + by * half * .72, mid], [cx + ax * half * .72, cy + ay * half * .72, mid]], A, { from: c });
      m.face([[cx + ax * half * .72, cy + ay * half * .72, mid], [cx + bx * half * .72, cy + by * half * .72, mid], [cx + bx * i, cy + by * i, z + rise], [cx + ax * i, cy + ay * i, z + rise]], B, { from: c });
    }
  }

  /* ---------- houses ---------- */
  function shoji(m, M, x, y, z, wide, tall, sideways, frame) {
    const F = M(frame), G = M('glass');
    if (sideways) {
      m.box(x - .014, y - wide / 2, z, x + .014, y + wide / 2, z + tall, G);
      m.box(x - .018, y - .02, z, x + .018, y + .02, z + tall, F);
      m.box(x - .018, y - wide / 2, z + tall / 2 - .012, x + .018, y + wide / 2, z + tall / 2 + .012, F);
    } else {
      m.box(x - wide / 2, y - .014, z, x + wide / 2, y + .014, z + tall, G);
      m.box(x - .02, y - .018, z, x + .02, y + .018, z + tall, F);
      m.box(x - wide / 2, y - .018, z + tall / 2 - .012, x + wide / 2, y + .018, z + tall / 2 + .012, F);
    }
  }
  function home(m, M, o) {
    const { x, y, z = 0, w = 2.4, d = 1.8, ridge = 'x', roof = 'roofBrown', wall = 'jpPlaster', post = 'jpWood', low = 'jpWoodDark', door = 'jpWoodDark', noren } = o;
    const h = (o.h || .74) * 1.18, rise = (o.rise || .6) * (o.thatch ? 1.5 : 1.08), cy = y - d / 2, hx = w / 2, hy = d / 2, zw = z + h, P = M(post), W = M(wall), L = M(low), S = M('stoneFoot');
    m.box(x - hx, cy - hy, z - .5, x + hx, cy + hy, zw, W);
    m.box(x - hx - .03, cy - hy - .03, z, x + hx + .03, cy + hy + .03, z + .08, S);
    m.box(x - hx - .012, cy - hy - .012, z + .08, x + hx + .012, cy + hy + .012, z + .3, L);
    const bays = Math.max(2, Math.round(w / .68));
    for (let k = 0; k <= bays; k++) { const px = x - hx + w * k / bays; m.box(px - .03, y, z, px + .03, y + .02, zw, P); m.box(px - .03, cy - hy - .02, z, px + .03, cy - hy, zw, P); }
    const sideBays = Math.max(1, Math.round(d / .68));
    for (let k = 0; k <= sideBays; k++) { const py = cy - hy + d * k / sideBays; for (const s of [-1, 1]) m.box(x + s * hx - .012, py - .03, z, x + s * hx + .012, py + .03, zw, P); }
    for (const s of [-1, 1]) m.box(x + s * hx - .012, cy - hy, zw - .1, x + s * hx + .012, cy + hy, zw - .02, P);
    m.box(x - hx, y, zw - .1, x + hx, y + .02, zw - .02, P);
    // the door: sliding lattice, and a cloth over it if it's a shop
    const dx = o.doorX == null ? .14 : o.doorX, top = z + Math.min(.66, h * .78);
    m.box(x + dx - .24, y, z, x + dx + .24, y + .024, top, M(door));
    for (let k = -2; k <= 2; k++) m.box(x + dx + k * .09 - .012, y + .02, z + .1, x + dx + k * .09 + .012, y + .036, top - .04, M('jpWoodPale'));
    if (noren) m.box(x + dx - .28, y + .02, top - .2, x + dx + .28, y + .05, top, M(noren));
    // paper windows
    if (!o.plain) {
      for (const k of [-1, 1]) { const q = x + (k < 0 ? -hx * .58 : hx * .62); if (Math.abs(q - (x + dx)) > .42) shoji(m, M, q, y + .02, z + h * .42, .36, h * .34, false, post); }
      for (const s of [-1, 1]) shoji(m, M, x + s * (hx + .018), cy, z + h * .42, .4, h * .34, true, post);
    }
    if (o.thatch || o.plain) gable(m, M, { x, cy, z: zw, len: ridge === 'x' ? hx : hy, span: ridge === 'x' ? hy : hx, rise, ridge, over: o.thatch ? .3 : .22, a: roof, b: o.roofB, rows: o.thatch ? 4 : 6, wall, cap: o.thatch ? 'thatchDark' : 'ridgeDark', curve: o.thatch ? 1.05 : 1.25 });
    else hipGable(m, M, { x, cy, z: zw, hx, hy, rise: rise * .95, ridge, over: .26, a: roof, b: o.roofB });
    // a small tiled skirt over the front, on anything with room for one
    if (!o.thatch && w > 2) {
      const sk = o.roofB || roof + 'B';
      m.face([[x - hx - .05, y, top + .16], [x + hx + .05, y, top + .16], [x + hx + .05, y + .34, top + .02], [x - hx - .05, y + .34, top + .02]], M(sk), { from: [x, y - .4, top - .4] });
    }
    return null;
  }
  Models.house = (m, M, o) => {
    const thatch = o.roof === 'roofYellow';
    const logs = o.wall === 'log';
    return home(m, M, { ...o, wall: logs ? 'jpWood' : o.wall === 'plasterWarm' ? 'jpPlasterDim' : 'jpPlaster', post: logs ? 'jpWoodDark' : 'jpWood', thatch });
  };
  Models.watermill = (m, M, x, y, z) => {
    m.box(x - 2.4, y - 3.3, z - .5, x + 2.4, y, z + .5, M('stoneFoot'));
    home(m, M, { x, y: y - .02, z: z + .44, w: 4.4, d: 3.2, h: 1.2, rise: .9, ridge: 'x', roof: 'roofYellow', thatch: true, doorX: -.8 });
    m.tube([x + 2.2, y - .9, z + .9], [x + 2.2, y + 1, z + .9], .09, .09, M('jpWoodDark'));
    for (const dy of [-1, 1]) m.box(x + 2.05, y + dy * .55 - .09, z - .5, x + 2.35, y + dy * .55 + .09, z + 1.1, M('jpWoodDark'));
  };
  Models.cottage = (m, M, x, y, z, o = {}) => home(m, M, { x, y, z, w: o.w || 3, d: o.d || 2.4, h: o.h || .8, rise: o.rise || .7, ridge: o.ridge || 'y', roof: o.roof || 'roofBrown', roofB: o.roofB, wall: o.wall === 'log' ? 'jpWood' : 'jpPlaster', thatch: o.roof === 'roofYellow', noren: 'awningBlue' });
  Models.lodge = (m, M, x, y, z) => {
    // a hot-spring inn: two floors of warm windows and a snowy roof
    home(m, M, { x, y, z, w: 6, d: 4, h: 1.5, rise: 1.3, ridge: 'x', roof: 'snow', roofB: 'snowShade', wall: 'jpWood', noren: 'bannerRed' });
    for (let k = 0; k < 5; k++) shoji(m, M, x - 2.2 + k * 1.1, y + .02, z + 1.02, .6, .34, false, 'jpWoodDark');
    return { x: x + 1.8, y: y - 2, z: z + 3 };
  };
  Models.tradingPost = (m, M, x, y, z) => {
    home(m, M, { x, y, z, w: 6, d: 4, h: 1, rise: 1, ridge: 'x', roof: 'roofGreen', wall: 'jpWood', post: 'jpWoodDark', noren: 'awningGreen' });
    for (const k of [-2.2, -1.1, 1.1, 2.2]) { shoji(m, M, x + k, y + .02, z + .46, .7, .4, false, 'jpWoodDark'); m.ball([x + k, y + .26, z + 1], .12, M('lanternRed'), { squash: [1, 1, 1.25] }); }
  };
  Models.shelter = (m, M, x, y, z) => {
    for (const [a, b] of [[-1.5, -2.2], [1.5, -2.2], [-1.5, 0], [1.5, 0]]) m.tube([x + a, y + b, z], [x + a, y + b, z + 1.2], .07, .06, M('jpWood'));
    gable(m, M, { x, cy: y - 1.1, z: z + 1.2, len: 1.6, span: 1.2, rise: .8, ridge: 'x', a: 'thatch', b: 'thatchDark', rows: 3, cap: 'thatchDark', curve: 1 });
    m.box(x - 1.2, y - 1.8, z, x + 1.2, y - .5, z + .34, M('jpWoodPale'));
  };
  Models.barn = (m, M, x, y, z) => {
    // a big white storehouse with a black base
    const w = 6, d = 5.4, h = 1.9, cy = y - d / 2;
    m.box(x - w / 2, cy - d / 2, z - .5, x + w / 2, cy + d / 2, z + h, M('jpPlaster'));
    m.box(x - w / 2 - .02, cy - d / 2 - .02, z, x + w / 2 + .02, cy + d / 2 + .02, z + .7, M('kuraBlack'));
    for (let k = 0; k < 13; k++) m.box(x - w / 2 + k * .5, y + .02, z, x - w / 2 + k * .5 + .03, y + .03, z + .7, M('jpPlasterDim'));
    m.box(x - .7, y, z, x + .7, y + .03, z + 1.2, M('jpWoodDark'));
    for (const k of [-1.9, 1.9]) m.box(x + k - .24, y, z + 1.1, x + k + .24, y + .03, z + 1.5, M('kuraBlack'));
    gable(m, M, { x, cy, z: z + h, len: w / 2, span: d / 2, rise: 1.5, ridge: 'x', a: 'tileSlate', b: 'tileSlateB', wall: 'jpPlaster' });
  };
  Models.silo = (m, M, x, y, z) => {
    const w = 1.7, d = 1.7, h = 1.6, cy = y - .95;
    m.box(x - w / 2, cy - d / 2, z - .5, x + w / 2, cy + d / 2, z + h, M('jpPlaster'));
    m.box(x - w / 2 - .02, cy - d / 2 - .02, z, x + w / 2 + .02, cy + d / 2 + .02, z + .55, M('kuraBlack'));
    gable(m, M, { x, cy, z: z + h, len: w / 2, span: d / 2, rise: .8, ridge: 'x', a: 'tileSlate', wall: 'jpPlaster', rows: 4 });
    m.box(x - .24, y - .08, z + .98, x + .24, y - .05, z + 1.3, M('kuraBlack'));
  };

  /* ---------- the town: narrow timber shop-houses ---------- */
  Models.block = (m, M, o) => {
    const { x, y, z, w, d, h, wall, shop } = o, hx = w / 2, cy = y - d / 2, floors = Math.max(1, Math.round(h / .84)), up = h / floors, roofA = o.roof && paints[o.roof] ? o.roof : 'tileSlate', roofB = o.roofB && paints[o.roofB] ? o.roofB : roofA + 'B', P = M('jpWood'), PD = M('jpWoodDark'), W = M(wall || 'wallCream');
    m.box(x - hx, cy - d / 2, z - .5, x + hx, y, z + h, W);
    // ground floor: dark timber and lattice, bright inside if it's a shop
    m.box(x - hx - .012, cy - d / 2 - .012, z, x + hx + .012, y + .012, z + up, PD);
    const bays = Math.max(2, Math.round(w / 1.05));
    if (shop) {
      m.box(x - hx + .12, y + .012, z + .08, x + hx - .12, y + .03, z + up - .14, M('glassLit'));
      for (let k = 0; k <= bays * 2; k++) m.box(x - hx + w * k / (bays * 2) - .02, y + .03, z, x - hx + w * k / (bays * 2) + .02, y + .05, z + up, PD);
      m.box(x - hx + .1, y + .03, z + up - .34, x + hx - .1, y + .06, z + up - .1, M(shop));
      m.ball([x + hx - .22, y + .22, z + up - .34], .13, M('lanternRed'), { squash: [1, 1, 1.25] });
      m.box(x - hx + .08, y + .02, z + .24, x - hx + .2, y + .3, z + up - .1, M(shop));
    } else {
      for (let k = 0; k < w / .13; k++) m.box(x - hx + k * .13, y + .012, z + .1, x - hx + k * .13 + .03, y + .03, z + up - .12, M('jpWoodPale'));
      m.box(x - .24, y + .03, z, x + .24, y + .05, z + .62, PD);
    }
    for (let f = 1; f <= floors; f++) {
      const zf = z + f * up;
      if (f < floors) {
        // a tiled skirt all the way round at each floor, and wide paper windows above it
        const skirtAt = (ax, ay, bx, by, ox, oy) => m.face([[ax, ay, zf + .1], [bx, by, zf + .1], [bx + ox, by + oy, zf - .08], [ax + ox, ay + oy, zf - .08]], M(roofB), { from: [x, cy, zf - .6] });
        skirtAt(x - hx - .08, y, x + hx + .08, y, 0, .36);
        skirtAt(x - hx - .08, cy - d / 2, x + hx + .08, cy - d / 2, 0, -.3);
        skirtAt(x - hx, cy - d / 2 - .08, x - hx, y + .08, -.3, 0);
        skirtAt(x + hx, cy - d / 2 - .08, x + hx, y + .08, .3, 0);
        for (let k = 0; k < bays; k++) shoji(m, M, x - hx + (k + .5) * w / bays, y + .012, zf + up * .3, Math.min(.84, w / bays * .72), up * .4, false, 'jpWoodDark');
        for (const s of [-1, 1]) shoji(m, M, x + s * (hx + .012), cy, zf + up * .3, Math.min(1, d * .34), up * .4, true, 'jpWoodDark');
      } else if (floors === 1) m.face([[x - hx - .08, y, zf - .1], [x + hx + .08, y, zf - .1], [x + hx + .08, y + .34, zf - .24], [x - hx - .08, y + .34, zf - .24]], M(roofB), { from: [x, y - .4, zf - .6] });
      for (let k = 0; k <= bays; k++) m.box(x - hx + w * k / bays - .03, y, zf - up, x - hx + w * k / bays + .03, y + .02, zf, P);
    }
    for (const s of [-1, 1]) m.box(x + s * hx - .012, cy - d / 2, z + up, x + s * hx + .012, cy - d / 2 + .06, z + h, P);
    // timber framing on the ends and back, with a floor line at each storey
    for (const s of [-1, 1]) {
      const X0 = x + s * hx - .014, X1 = x + s * hx + .014;
      for (const q of [-1, -.34, .34, 1]) m.box(X0, cy + q * d / 2 - .03, z + up, X1, cy + q * d / 2 + .03, z + h, P);
      for (let f = 1; f <= floors; f++) m.box(X0, cy - d / 2, z + f * up - .05, X1, cy + d / 2, z + f * up + .02, P);
    }
    for (let k = 0; k <= bays; k++) m.box(x - hx + w * k / bays - .03, cy - d / 2 - .014, z + up, x - hx + w * k / bays + .03, cy - d / 2 + .014, z + h, P);
    for (let f = 1; f <= floors; f++) m.box(x - hx, cy - d / 2 - .014, z + f * up - .05, x + hx, cy - d / 2 + .014, z + f * up + .02, P);
    const rise = Math.min(1.2, d * .27);
    if (hash2(x, y) < .68) hipGable(m, M, { x, cy, z: z + h, hx, hy: d / 2, rise, ridge: 'x', a: roofA, b: roofB, over: .3 });
    else gable(m, M, { x, cy, z: z + h, len: hx, span: d / 2, rise, ridge: 'x', a: roofA, b: roofB, wall: wall || 'wallCream', over: .28 });
    return null;
  };

  /* ---------- halls by the water ---------- */
  function hall(m, M, x, y, z, w, d, h, wall, roof, front) {
    const cy = y - d / 2;
    m.box(x - w / 2, cy - d / 2, z - .5, x + w / 2, y, z + h, M(wall));
    m.box(x - w / 2 - .012, cy - d / 2 - .012, z, x + w / 2 + .012, y + .012, z + .5, M('jpWoodDark'));
    const bays = Math.round(w / 1.6);
    for (let k = 0; k <= bays; k++) m.box(x - w / 2 + w * k / bays - .05, y, z, x - w / 2 + w * k / bays + .05, y + .03, z + h, M('jpWood'));
    for (let k = 0; k < bays; k++) {
      const cx = x - w / 2 + (k + .5) * w / bays;
      if (front) { m.box(cx - .6, y + .012, z, cx + .6, y + .03, z + 1.05, M('jpWoodDark')); m.box(cx - .62, y + .03, z + .82, cx + .62, y + .05, z + 1.1, M(front[k % front.length])); } else shoji(m, M, cx, y + .012, z + h * .5, .9, h * .3, false, 'jpWoodDark');
    }
    gable(m, M, { x, cy, z: z + h, len: w / 2, span: d / 2, rise: Math.min(2, d * .32), ridge: 'x', a: roof, wall, over: .28 });
  }
  Models.warehouse = (m, M, x, y, z, o = {}) => hall(m, M, x, y, z, o.w || 8, o.d || 5, 1.9, 'jpPlaster', 'tileSlate');
  Models.marketHall = (m, M, x, y, z, o = {}) => hall(m, M, x, y, z, o.w || 14, o.d || 5.5, 1.7, 'jpPlasterDim', 'tileBlue', ['awningBlue', 'awningRed', 'awningGold', 'awningGreen']);
  Models.kiosk = (m, M, x, y, z) => { home(m, M, { x, y: y - .1, z, w: 1.7, d: 1.7, h: .78, rise: .55, ridge: 'x', roof: 'roofRed', wall: 'jpWood', noren: 'awningRed', plain: true }); };
  Models.stall = (m, M, x, y, z, paint) => {
    // a street stall on a cart, with a striped roof and a red lantern
    const A = M(paint || 'awningRed'), W = M('awningWhite'), P = M('jpWood');
    m.box(x - .75, y - .42, z + .12, x + .75, y + .42, z + .58, P);
    m.box(x - .8, y - .46, z + .58, x + .8, y + .46, z + .64, M('jpWoodPale'));
    for (const a of [-.72, .72]) for (const b of [-.4, .4]) m.box(x + a - .03, y + b - .03, z, x + a + .03, y + b + .03, z + 1.26, M('jpWoodDark'));
    for (let k = 0; k < 6; k++) { const a0 = -.86 + k * .287, a1 = a0 + .287; m.face([[x + a0, y - .5, z + 1.4], [x + a1, y - .5, z + 1.4], [x + a1, y + .56, z + 1.12], [x + a0, y + .56, z + 1.12]], k % 2 ? W : A, { from: [x, y, z + .8] }); }
    m.ball([x - .62, y + .5, z + .94], .13, M('lanternRed'), { squash: [1, 1, 1.25] });
    m.ball([x + .62, y + .5, z + .94], .13, M('lanternRed'), { squash: [1, 1, 1.25] });
    m.box(x - .5, y + .34, z + .66, x - .2, y + .44, z + .74, M('flagRed'));
    m.box(x + .1, y + .34, z + .66, x + .5, y + .44, z + .76, M('gold'));
  };
  Models.cafe = (m, M, x, y, z, o = {}) => {
    // a red bench under a big paper umbrella
    const paint = o.paint || 'awningRed', cy = y - .6;
    m.tube([x, cy, z], [x, cy, z + 1.4], .03, .03, M('jpWoodDark'));
    m.tube([x, cy, z + 1.1], [x, cy, z + 1.48], .86, .04, M(paint));
    m.box(x - .55, cy + .1, z + .28, x + .55, cy + .44, z + .34, M('vermilion'));
    for (const a of [-.48, .48]) m.box(x + a - .03, cy + .12, z, x + a + .03, cy + .42, z + .28, M('jpWoodDark'));
  };

  /* ---------- gates, shrines and the like ---------- */
  // a torii. w: span between the pillars. h: height. ux, uy: the direction it spans, along x unless told otherwise
  Models.torii = (m, M, x, y, z, o = {}) => {
    const H = o.h || 2.6, W = o.w || 2.4, ux = o.ux === undefined ? 1 : o.ux, uy = o.uy || 0, V = M('vermilion'), D = M('vermilionDark'), K = M('kuraBlack'), G = M('gold'), r = H * .04 + .03;
    const at = (q, zz, f = 0) => [x + ux * q - uy * f, y + uy * q + ux * f, z + zz];
    for (const s of [-1, 1]) {
      m.tube(at(s * W / 2, 0), at(s * W / 2 * .95, H * .9), r, r * .84, V);
      m.tube(at(s * W / 2, 0), at(s * W / 2, H * .09), r * 1.24, r * 1.2, K);
    }
    m.tube(at(-W * .62, H * .68), at(W * .62, H * .68), r * .52, r * .52, V);
    m.tube(at(0, H * .68), at(0, H * .88), r * .6, r * .6, D);
    m.tube(at(-W * .1, H * .78), at(W * .1, H * .78), r * .66, r * .66, G);
    // the top beam, turning up at the ends
    m.tube(at(-W * .56, H * .9), at(W * .56, H * .9), r * .72, r * .72, V);
    m.tube(at(-W * .54, H * .985), at(W * .54, H * .985), r * .62, r * .62, K);
    for (const s of [-1, 1]) {
      m.tube(at(s * W * .54, H * .985), at(s * W * .72, H * 1.05), r * .62, r * .46, K);
      m.tube(at(s * W * .56, H * .9), at(s * W * .7, H * .955), r * .7, r * .46, V);
    }
  };
  // the great gate standing in the sea, with its side legs and a ring of foam round each foot
  Models.toriiSea = (m, M, x, y) => {
    const H = 4.8, W = 4.4;
    for (const s of [-1, 1]) for (const f of [-.9, 0, .9]) m.ball([x + s * W / 2, y + f, .02], f ? .28 : .42, M('foam'), { squash: [1.3, 1, .12] });
    Models.torii(m, M, x, y, 0, { w: W, h: H });
    const V = M('vermilion'), K = M('kuraBlack');
    for (const s of [-1, 1]) {
      for (const f of [-1, 1]) {
        m.tube([x + s * W / 2, y + f * .9, 0], [x + s * W / 2, y + f * .9, H * .56], .13, .11, V);
        m.tube([x + s * W / 2, y + f * .9, 0], [x + s * W / 2, y + f * .9, .3], .17, .16, K);
      }
      m.tube([x + s * W / 2, y - .9, H * .54], [x + s * W / 2, y + .9, H * .54], .08, .08, V);
      m.tube([x + s * W / 2, y - .9, H * .26], [x + s * W / 2, y + .9, H * .26], .07, .07, V);
    }
    m.tube([x - W * .1, y + .03, H * .78], [x + W * .1, y + .03, H * .78], .2, .2, M('gold'));
  };
  // a stone lantern
  Models.column = (m, M, x, y, z, o = {}) => {
    const cy = y - .4, S = M('stoneLight'), D = M('stoneDark');
    m.tube([x, cy, z], [x, cy, z + .12], .3, .26, D);
    m.tube([x, cy, z + .1], [x, cy, z + .7], .1, .1, S);
    m.box(x - .24, cy - .24, z + .68, x + .24, cy + .24, z + .76, S);
    m.box(x - .15, cy - .15, z + .76, x + .15, cy + .15, z + 1.02, M('lanternPale'));
    m.tube([x, cy, z + 1.02], [x, cy, z + 1.34], .36, .03, D);
    m.ball([x, cy, z + 1.38], .05, S);
  };
  footprints.column = () => [[-.3, -.7, .3, -.1]];
  Models.chapel = (m, M, x, y, z) => {
    // a small shrine on posts, with a rope and a red lantern
    const w = 3, d = 2.6, cy = y - d / 2 - .3, V = M('vermilion'), W = M('jpPlaster'), F = z + .34;
    m.box(x - w / 2 - .2, cy - d / 2 - .2, z, x + w / 2 + .2, cy + d / 2 + .2, F, M('jpWoodDark'));
    m.box(x - w / 2, cy - d / 2, F, x + w / 2, cy + d / 2, F + 1, W);
    for (const a of [-1, -.33, .33, 1]) m.box(x + a * w / 2 - .05, y - .3, F, x + a * w / 2 + .05, y - .26, F + 1, V);
    for (const a of [-1, 1]) m.box(x + a * w / 2 - .02, cy - d / 2, F, x + a * w / 2 + .02, cy + d / 2, F + 1, V);
    m.box(x - .6, y - .3, F, x + .6, y - .27, F + .8, M('jpWoodDark'));
    m.tube([x - .9, y - .24, F + .86], [x + .9, y - .24, F + .86], .05, .05, M('ropeWhite'));
    m.box(x - .7, y - .3, z, x + .7, y + .32, z + .1, M('stoneLight'));
    m.box(x - .7, y - .3, z + .1, x + .7, y + .06, z + .22, M('stoneLight'));
    gable(m, M, { x, cy, z: F + 1, len: w / 2, span: d / 2, rise: 1.15, ridge: 'x', over: .34, a: 'roofGreen', b: 'roofGreenB', wall: 'jpPlaster' });
    for (const s of [-1, 1]) { m.tube([x + s * (w / 2 + .3), cy, F + 2.15], [x + s * (w / 2 + .46), cy, F + 2.56], .05, .05, M('gold')); }
    m.ball([x + 1, y - .1, F + .7], .14, M('lanternRed'), { squash: [1, 1, 1.25] });
    m.ball([x - 1, y - .1, F + .7], .14, M('lanternRed'), { squash: [1, 1, 1.25] });
    return null;
  };
  // the five-storey pagoda
  Models.clockTower = (m, M, x, y, z) => {
    const cy = y - 1, V = M('vermilion'), W = M('jpPlaster');
    let zz = z, half = .86;
    m.box(x - 1.05, cy - 1.05, z, x + 1.05, cy + 1.05, z + .2, M('stoneLight'));
    zz += .2;
    for (let k = 0; k < 5; k++) {
      const tall = .68 - k * .03;
      m.box(x - half, cy - half, zz, x + half, cy + half, zz + tall, W);
      for (const a of [-1, 0, 1]) { m.box(x + a * half - .035, cy + half, zz, x + a * half + .035, cy + half + .02, zz + tall, V); m.box(x + a * half - .035, cy - half - .02, zz, x + a * half + .035, cy - half, zz + tall, V); m.box(x + half, cy + a * half - .035, zz, x + half + .02, cy + a * half + .035, zz + tall, V); m.box(x - half - .02, cy + a * half - .035, zz, x - half, cy + a * half + .035, zz + tall, V); }
      m.box(x - half * .3, cy + half, zz, x + half * .3, cy + half + .02, zz + tall * .8, M('jpWoodDark'));
      skirt(m, M, x, cy, zz + tall, half, .28, .32, 'tileSlate', 'tileSlateB', .68);
      zz += tall + .28;
      half -= .11;
    }
    m.tube([x, cy, zz - .14], [x, cy, zz + .9], .05, .02, M('gold'));
    for (let k = 0; k < 4; k++) { const q = zz + .1 + k * .16; m.tube([x, cy, q], [x, cy, q + .03], .14 - k * .018, .14 - k * .018, M('gold')); }
    return null;
  };
  // the castle on the hill: stone base, white walls, dark roofs, gold on top
  Models.palace = (m, M, x, y, z) => {
    const W = M('jpPlaster'), cy = y - 3, S = M('stoneLight'), S2 = M('stoneDark');
    // long white walls with tile roofs either side
    for (const s of [-1, 1]) {
      const cx = x + s * 6.1;
      m.box(cx - 2, cy - 2.2, z - .4, cx + 2, cy + 2.2, z + .4, S2);
      m.box(cx - 1.8, cy - 2, z + .4, cx + 1.8, cy + 2, z + 1.2, W);
      gable(m, M, { x: cx, cy, z: z + 1.2, len: 1.8, span: 2, rise: .9, ridge: 'y', a: 'tileSlate', wall: 'jpPlaster' });
      for (let k = 0; k < 4; k++) m.box(cx - 1.4 + k * .9, cy + 2, z + .7, cx - 1.1 + k * .9, cy + 2.03, z + 1, M('kuraBlack'));
    }
    // the stone base leans in as it rises
    const B = 3.9, B2 = 3.2, top = z + 1.6;
    for (const [ax, ay, bx, by] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) m.face([[x + ax * B, cy + ay * B * .8, z], [x + bx * B, cy + by * B * .8, z], [x + bx * B2, cy + by * B2 * .8, top], [x + ax * B2, cy + ay * B2 * .8, top]], S, { from: [x, cy, z + .5] });
    m.box(x - B2, cy - B2 * .8, z, x + B2, cy + B2 * .8, top, S2);
    let zz = top, half = 2.7;
    for (let k = 0; k < 4; k++) {
      const tall = 1.14 - k * .08, front = cy + half * .86, back = cy - half * .86;
      m.box(x - half, back, zz, x + half, front, zz + tall, W);
      m.box(x - half - .012, back - .012, zz, x + half + .012, front + .012, zz + tall * .2, M('kuraBlack'));
      const n = Math.max(2, Math.round(half * 1.6));
      for (let q = 0; q < n; q++) {
        const wx = x - half + (q + .5) * 2 * half / n, wy = cy + ((q + .5) / n * 2 - 1) * half * .86;
        m.box(wx - .1, front, zz + tall * .36, wx + .1, front + .02, zz + tall * .62, M('glass'));
        m.box(wx - .1, back - .02, zz + tall * .36, wx + .1, back, zz + tall * .62, M('glass'));
        for (const s of [-1, 1]) m.box(x + s * half - .01, wy - .1, zz + tall * .36, x + s * half + .01, wy + .1, zz + tall * .62, M('glass'));
      }
      skirt(m, M, x, cy, zz + tall, half, .3, .42, 'tileBlue', 'tileBlueB', .62);
      for (const s of [-1, 1]) m.ball([x + s * (half + .26), cy + half * .86 + .3, zz + tall + .06], .09, M('gold'));
      zz += tall + .4;
      half -= .52;
    }
    m.box(x - .7, cy - .5, zz - .1, x + .7, cy + .5, zz + .34, W);
    gable(m, M, { x, cy, z: zz + .34, len: .7, span: .5, rise: .5, ridge: 'x', a: 'tileBlue', over: .24, rows: 3 });
    for (const s of [-1, 1]) m.ball([x + s * .86, cy, zz + .94], .14, M('gold'), { squash: [1, .6, 1.5] });
    m.box(x - .7, y - 1.1, z + .02, x + .7, y - .6, z + .96, M('jpWoodDark'));
    return null;
  };
  Models.gate = (m, M, x, y, z, o) => {
    const h = o.wide / 2 + .6, tall = 2.4, S = M('stoneLight');
    for (const s of [-1, 1]) m.box(x + s * h - .6, y - .7, z - .2, x + s * h + .6, y + .5, z + tall, S);
    for (const s of [-1, 1]) m.box(x + s * h - .62, y + .5, z, x + s * h + .62, y + .52, z + .5, M('stoneDark'));
    m.box(x - h - .4, y - .34, z + tall, x + h + .4, y + .34, z + tall + .4, M('jpWood'));
    gable(m, M, { x, cy: y, z: z + tall + .4, len: h + .4, span: .6, rise: .7, ridge: 'x', a: 'tileBlue', over: .24, rows: 3 });
    m.box(x - 1.2, y + .34, z + tall + .08, x + 1.2, y + .37, z + tall + .34, M('kuraBlack'));
  };
  Models.fountain = (m, M, x, y, z) => {
    // a round stone pond with a lantern in the middle
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283, b = (k + 1) / 20 * 6.283, r = 1.9; m.tube([x + Math.cos(a) * r, y + Math.sin(a) * r, z + .1], [x + Math.cos(b) * r, y + Math.sin(b) * r, z + .1], .13, .13, M('stoneLight')); }
    m.tube([x, y, z], [x, y, z + .1], 1.84, 1.84, M('lakeWater'));
    m.tube([x, y, z], [x, y, z + .22], .44, .36, M('stoneDark'));
    Models.column(m, M, x, y + .4, z + .18);
  };
  /* the city's red and white lattice tower, in Lantern Square in place of the fountain (prompt 80). Four legs sweep in as they rise, in bands of
     orange and white, with crossed bracing on every face and arches between the legs at the foot. A big deck with lit windows stands a little
     under halfway, a small one higher up, and the mast on top: about 12.5 units in all, the tallest thing on the island but Fuji. A flat stone
     plinth first (two shapes, which props.js lays flat) */
  Models.cityTower = (m, M, x, y, z) => {
    const O = M('towerOrange'), Wt = M('towerWhite'), Lit = M('glassLit'), D = M('poleDark');
    m.box(x - 2.7, y - 2.7, z, x + 2.7, y + 2.7, z + .05, M('stoneLight'));
    m.box(x - 2.35, y - 2.35, z + .05, x + 2.35, y + 2.35, z + .08, M('stoneDark'));
    const z0 = z + .08, TOP = 10.4, B = 2.05, T = .18, half = t => T + (B - T) * Math.pow(1 - t, 2.1);
    const at = (t, sx, sy) => { const h = half(t); return [x + sx * h, y + sy * h, z0 + t * TOP]; };
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], LEVELS = [0, .1, .19, .28, .37, .47, .56, .65, .74, .82, .9, 1];
    for (let k = 0; k < LEVELS.length - 1; k++) {
      const a = LEVELS[k], b = LEVELS[k + 1], mat = k % 2 ? Wt : O;
      for (const [sx, sy] of C) m.tube(at(a, sx, sy), at(b, sx, sy), .17 - a * .1, .17 - b * .1, mat);
      if (k < 2) continue;
      for (let f = 0; f < 4; f++) {
        const [px, py] = C[f], [qx, qy] = C[(f + 1) % 4];
        m.tube(at(a, px, py), at(b, qx, qy), .045, .045, mat);
        m.tube(at(a, qx, qy), at(b, px, py), .045, .045, mat);
        m.tube(at(a, px, py), at(a, qx, qy), .06, .06, mat);
      }
    }
    // the arches at the foot, one on each face, up to the first beam
    const beam = LEVELS[2];
    for (let f = 0; f < 4; f++) {
      const [px, py] = C[f], [qx, qy] = C[(f + 1) % 4], h = half(.06), cx = x + (px + qx) / 2 * h, cy = y + (py + qy) / 2 * h, ex = (qx - px) / 2, ey = (qy - py) / 2;
      m.arc([cx, cy, z0 + .06 * TOP], [ex, ey, 0], [0, 0, 1], h, 0, Math.PI, O, .07, 9);
      m.tube(at(beam, px, py), at(beam, qx, qy), .07, .07, Wt);
    }
    // a deck: a white floor, a band of lit windows all round, a white roof with an orange rim
    const deck = (t0, t1, out) => {
      const w = half((t0 + t1) / 2) + out, a = z0 + t0 * TOP, b = z0 + t1 * TOP, g = (b - a) * .22;
      m.box(x - w, y - w, a, x + w, y + w, a + g, Wt);
      m.box(x - w + .04, y - w + .04, a + g, x + w - .04, y + w - .04, b - g, Lit);
      for (const [sx, sy] of C) m.box(x + sx * w - .08 * (sx + 1), y + sy * w - .08 * (sy + 1), a + g, x + sx * w - .08 * (sx - 1), y + sy * w - .08 * (sy - 1), b - g, Wt);
      m.box(x - w - .05, y - w - .05, b - g, x + w + .05, y + w + .05, b, Wt);
      m.box(x - w - .08, y - w - .08, b - .05, x + w + .08, y + w + .08, b + .04, O);
    };
    deck(.385, .465, .32);
    deck(.745, .785, .2);
    // the mast, in bands, with a light on top
    const top = z0 + TOP;
    for (let k = 0; k < 6; k++) m.tube([x, y, top + k * .34], [x, y, top + (k + 1) * .34], .13 - k * .015, .12 - k * .015, k % 2 ? Wt : O);
    m.tube([x, y, top + 2.04], [x, y, top + 2.3], .02, .02, D);
    m.ball([x, y, top + 2.32], .06, M('lanternRed'));
  };
  Models.planter = (m, M, x, y, z) => {
    m.box(x - .24, y - .24, z, x + .24, y + .24, z + .22, M('stoneDark'));
    m.tube([x, y, z + .2], [x + .06, y, z + .5], .05, .03, M('bark'));
    m.ball([x + .04, y, z + .62], .24, M('pineDark'), { squash: [1.3, 1.1, .7], lump: .3, seed: 2 });
    m.ball([x - .14, y, z + .46], .13, M('pineLight'), { squash: [1.2, 1, .6] });
  };
  Models.streetLamp = (m, M) => {
    m.tube([0, 0, -.1], [0, 0, 1.28], .05, .04, M('poleDark'));
    m.box(-.15, -.15, 1.28, .15, .15, 1.58, M('lanternPale'));
    m.box(-.2, -.2, 1.58, .2, .2, 1.64, M('poleDark'));
    m.box(-.18, -.18, 1.22, .18, .18, 1.28, M('poleDark'));
  };
  // a street pole with its crossbar and a box up top. ux, uy: along the road
  Models.pole = (m, M, x, y, z, ux = 1, uy = 0) => {
    const D = M('poleDark');
    m.tube([x, y, z - .1], [x, y, z + 3.1], .07, .05, D);
    m.tube([x - ux * .44, y - uy * .44, z + 2.84], [x + ux * .44, y + uy * .44, z + 2.84], .04, .04, D);
    m.tube([x - ux * .36, y - uy * .36, z + 2.5], [x + ux * .36, y + uy * .36, z + 2.5], .035, .035, D);
    m.tube([x + uy * .17, y - ux * .17, z + 2.02], [x + uy * .17, y - ux * .17, z + 2.34], .11, .11, M('stoneLight'));
  };
  // a vending machine with a lit front. fx, fy: the side it faces
  Models.vending = (m, M, x, y, z, fx = 0, fy = 1, paint = 'vendRed') => {
    const P = M(paint), L = M('glassLit'), wide = .32, deep = .2, tall = 1.1;
    const X = fx ? deep : wide, Y = fx ? wide : deep;
    m.box(x - X, y - Y, z, x + X, y + Y, z + tall, P);
    if (fx) {
      m.box(x + fx * deep, y - wide + .05, z + .4, x + fx * (deep + .02), y + wide - .05, z + 1, L);
      m.box(x + fx * deep, y - wide + .08, z + .1, x + fx * (deep + .02), y + wide - .08, z + .28, M('kuraBlack'));
    } else {
      m.box(x - wide + .05, y + fy * deep, z + .4, x + wide - .05, y + fy * (deep + .02), z + 1, L);
      m.box(x - wide + .08, y + fy * deep, z + .1, x + wide - .08, y + fy * (deep + .02), z + .28, M('kuraBlack'));
    }
  };
  // the curved mirror at a blind corner
  Models.roadMirror = (m, M, x, y, z) => {
    m.tube([x, y, z], [x, y, z + 1.7], .035, .03, M('mirrorOrange'));
    m.ball([x, y, z + 1.86], .24, M('mirrorOrange'), { squash: [1, .3, 1] });
    m.ball([x, y + .05, z + 1.86], .18, M('mirrorGlass'), { squash: [1, .3, 1] });
  };
  Models.carpPole = (m, M, x, y, z) => {
    m.tube([x, y, z], [x, y, z + 3.4], .05, .025, M('jpWoodPale'));
    [['flagRed', 3], ['awningBlue', 2.55], ['awningGold', 2.1]].forEach(([c, h], k) => {
      const L = 1.1 - k * .14;
      for (let q = 0; q < 5; q++) m.ball([x + .16 + q * L / 5, y, z + h - Math.sin(q * .9) * .05], .15 - q * .02, M(q === 0 ? 'jpPaper' : c));
    });
  };

  /* ---------- plants ---------- */
  const crown = (m, M, cz, k, a, b, n = 12, flat = 1, seed = 0) => {
    for (let q = 0; q < n; q++) {
      const t = CP.hash(q + seed, 7) * 6.283, up = CP.hash(q + seed, 8) * 2 - 1, d = Math.cbrt(CP.hash(q + seed, 9)), f = Math.sqrt(1 - up * up);
      m.ball([Math.cos(t) * f * d * .78 * k, Math.sin(t) * f * d * .72 * k, cz + up * d * .54 * k * flat], (.3 + CP.hash(q + seed, 11) * .18) * k, M(CP.hash(q + seed, 13) > .66 ? b : a), { lump: .5, seed: q });
    }
  };
  Models.maple = (m, M, a = 'mapleRed', b = 'mapleOrange', k = 1) => {
    m.tube([0, 0, -.1], [0, 0, 1.1 * k], .13 * k, .07 * k, M('jpWoodDark'));
    m.tube([0, 0, .7 * k], [.3 * k, .1, 1.3 * k], .06, .04, M('jpWoodDark'));
    m.tube([0, 0, .7 * k], [-.3 * k, -.1, 1.25 * k], .06, .04, M('jpWoodDark'));
    crown(m, M, 1.5 * k, k * 1.08, a, b, 13, .84);
  };
  Models.citrus = (m, M) => {
    m.tube([0, 0, -.1], [0, 0, .7], .1, .07, M('bark'));
    crown(m, M, 1, .78, 'citrusLeaf', 'citrusDeep', 11);
    for (let q = 0; q < 12; q++) { const t = CP.hash(q, 21) * 6.283, up = CP.hash(q, 22) * 1.6 - .6, r = .54; m.ball([Math.cos(t) * r * Math.cos(up), Math.sin(t) * r * Math.cos(up), 1 + Math.sin(up) * r * .9], .075, M('citrusFruit')); }
  };
  Models.cedar = (m, M) => {
    m.tube([0, 0, -.1], [0, 0, .7], .12, .08, M('jpWoodDark'));
    [[.46, .5, 1.1], [1, .42, 1], [1.5, .3, .95]].forEach(([z, w, tall], k) => m.tube([0, 0, z], [0, 0, z + tall], w, 0, M(k === 2 ? 'cedarLight' : 'cedar')));
  };
  Models.blackPine = (m, M) => {
    const T = M('jpWoodDark');
    m.tube([0, 0, -.1], [.2, .04, .76], .12, .08, T);
    m.tube([.2, .04, .76], [-.1, 0, 1.3], .08, .05, T);
    m.tube([.2, .04, .76], [.74, .1, 1.02], .05, .03, T);
    m.tube([-.05, 0, 1.1], [-.66, -.1, 1.26], .05, .03, T);
    for (const [x, y, z, r] of [[.74, .1, 1.1, .46], [-.66, -.1, 1.34, .5], [-.1, 0, 1.56, .56], [.3, -.2, 1.42, .34], [.1, .3, 1.28, .34]]) {
      m.ball([x, y, z], r, M('pineDark'), { squash: [1.2, 1.1, .46], lump: .3, seed: x * 9 });
      m.ball([x + .04, y, z + .1], r * .74, M('pineLight'), { squash: [1.15, 1, .34], lump: .3, seed: y * 9 });
    }
  };
  Models.bamboo = (m, M) => {
    for (let q = 0; q < 9; q++) {
      const a = CP.hash(q, 31) * 6.283, r = CP.hash(q, 32) * .46, x = Math.cos(a) * r, y = Math.sin(a) * r, h = 2.2 + CP.hash(q, 33) * 1.1;
      m.tube([x, y, -.1], [x * 1.3, y * 1.3, h], .04, .025, M(q % 3 ? 'bambooStem' : 'bambooDark'));
      for (let k = 0; k < 4; k++) m.ball([x * 1.3 + (CP.hash(q, k) - .5) * .44, y * 1.3 + (CP.hash(k, q) - .5) * .44, h - k * .34], .2 - k * .02, M(k % 2 ? 'bambooLeaf' : 'teaLeaf'), { squash: [1.2, 1.2, .5], lump: .5, seed: q + k });
    }
  };
  // ducks instead of sheep
  Models.sheep = (m, M) => {
    m.ball([0, 0, .28], .2, M('duck'), { squash: [1.3, .9, .85] });
    m.ball([.24, 0, .52], .13, M('duck'));
    m.ball([.38, 0, .5], .065, M('duckBill'), { squash: [1.3, .9, .5] });
    m.ball([-.26, 0, .36], .07, M('duck'), { squash: [1, .7, 1] });
    for (const s of [-1, 1]) m.box(-.03, s * .07 - .025, 0, .05, s * .07 + .025, .12, M('duckBill'));
  };

  /* ---------- the post, and the people it reaches ---------- */
  Object.assign(paints, {
    postRound: [216, 52, 42], postRoundDark: [160, 38, 38], sackTan: [226, 202, 158], sackDark: [176, 148, 108], bunGold: [240, 198, 96], bunDark: [204, 150, 66], tofu: [250, 248, 238], trayBlue: [84, 128, 176],
    crow: [42, 40, 52], strawCoat: [196, 164, 100], soilDark: [84, 62, 50], clothRed: [206, 64, 54], clothBlue: [70, 104, 160], clothWhite: [246, 240, 226], clothGold: [232, 176, 70], clothGreen: [84, 138, 96], clothPink: [232, 136, 150],
    mochiCream: [244, 214, 170], mochiWhite: [252, 246, 234], sawdust: [226, 196, 140], stumpTop: [214, 176, 124],
  });
  Object.assign(MANIFEST.people, {
    genzo: { skin: [226, 178, 146], coat: [52, 74, 118], legs: [58, 52, 64], hat: 'cap', hatColor: [40, 54, 92], beard: [232, 230, 226], scale: 1.06 },
    ren: { skin: [204, 150, 112], coat: [78, 96, 74], legs: [70, 58, 52], hat: 'band', hatColor: [236, 232, 220], hair: [40, 34, 36], axe: true, scale: 1.04 },
    aya: { skin: [240, 200, 168], coat: [178, 84, 66], legs: [92, 84, 98], hat: 'cone', hatColor: [222, 190, 112], hair: [52, 40, 40] },
    hiro: { skin: [236, 186, 150], coat: [246, 240, 228], legs: [70, 66, 84], hat: 'chef', hatColor: [252, 250, 244], apron: true, scale: 1.1 },
    mio: { skin: [226, 178, 142], coat: [66, 92, 150], legs: [62, 66, 92], hat: 'scarf', hatColor: [240, 214, 120] },
    tetsu: { skin: [224, 180, 150], coat: [120, 104, 86], legs: [84, 72, 58], hat: 'cap', hatColor: [96, 84, 62], beard: [226, 224, 218], scale: .96 },
    haru: { skin: [240, 200, 172], coat: [144, 86, 120], legs: [96, 72, 96], hat: 'bun', hatColor: [226, 226, 228], scale: .9 },
    kenta: { skin: [240, 200, 170], coat: [226, 96, 66], legs: [64, 84, 132], hat: 'cap', hatColor: [246, 208, 70], scale: .7 },
    sorry: { skin: [226, 178, 146], coat: [236, 130, 50], legs: [64, 70, 92], hat: 'cap', hatColor: [248, 246, 236] },
    boyA: { skin: [236, 192, 160], coat: [90, 150, 196], legs: [70, 70, 90], hat: 'cap', hatColor: [246, 208, 70], scale: .7 },
    girlA: { skin: [240, 200, 170], coat: [232, 136, 150], legs: [116, 76, 110], hat: 'none', hair: [40, 32, 36], scale: .7 },
  });
  // people, with a few hats that belong here, and a way of sitting down
  const standing = Models.person;
  Models.person = (m, M, id, look) => {
    const k = look.scale || 1, headZ = 1.08 * k;
    if (!look.sit) {
      standing(m, M, id, look);
    } else {
      // the same person on a bench: legs out in front, and everything else a little lower
      const skin = M(id + 'Skin', look.skin), coat = M(id + 'Coat', look.coat), legs = M(id + 'Legs', look.legs), low = .38 - .42 * k;
      for (const s of [-1, 1]) {
        m.tube([0, s * .1 * k, .42 * k + low], [.26 * k, s * .11 * k, .42 * k + low], .08 * k, .07 * k, legs);
        m.tube([.26 * k, s * .11 * k, .42 * k + low], [.28 * k, s * .11 * k, .08], .065 * k, .055 * k, legs);
      }
      m.tube([0, 0, .36 * k + low], [0, 0, .86 * k + low], .23 * k, .17 * k, coat);
      for (const s of [-1, 1]) m.tube([0, s * .22 * k, .82 * k + low], [.14 * k, s * .22 * k, .52 * k + low], .07 * k, .055 * k, coat);
      m.ball([0, 0, headZ + low], .17 * k, skin);
      if (look.hatColor) {
        const hat = M(id + 'Hat', look.hatColor);
        m.ball([-.02 * k, 0, headZ + low + .06 * k], .17 * k, hat, { squash: [1, 1, look.hat === 'cap' ? .62 : 1] });
        if (look.hat === 'bun') m.ball([-.1 * k, 0, headZ + low + .2 * k], .08 * k, hat);
      }
    }
    if (look.broom && !look.sit) { m.tube([.16 * k, -.34 * k, .14], [.08 * k, -.3 * k, 1.16 * k], .018, .018, M('jpWood')); m.tube([.16 * k, -.34 * k, .2], [.2 * k, -.35 * k, 0], .05, .13, M('hay')); }
    const z = look.sit ? headZ + .38 - .42 * k : headZ;
    if (look.hat === 'cone') {
      m.tube([0, 0, z + .09 * k], [0, 0, z + .42 * k], .42 * k, .02, M(id + 'Hat', look.hatColor));
    }
    if (look.hat === 'band') {
      m.tube([0, 0, z + .06 * k], [0, 0, z + .12 * k], .178 * k, .178 * k, M(id + 'Hat', look.hatColor));
      m.ball([-.17 * k, 0, z + .08 * k], .05 * k, M(id + 'Hat', look.hatColor));
    }
    if (look.hat === 'eboshi') m.tube([-.01 * k, 0, z + .08 * k], [-.08 * k, 0, z + .52 * k], .17 * k, .07 * k, M(id + 'Hat', look.hatColor));
    if (look.tail) m.tube([-.16 * k, 0, z + .02 * k], [-.22 * k, 0, z - .5 * k], .07 * k, .04 * k, M(id + 'Hair', look.hair));
  };
  Models.puppy = (m, M, sitting) => {
    const C = M('mochiCream'), W = M('mochiWhite'), K = M('kuraBlack'), drop = sitting ? -.08 : 0;
    for (const s of [-1, 1]) {
      m.box(.1, s * .09 - .03, 0, .16, s * .09 + .03, .2, C);
      if (!sitting) m.box(-.2, s * .09 - .03, 0, -.14, s * .09 + .03, .2, C);
    }
    if (sitting) m.ball([-.12, 0, .16], .17, C, { squash: [1, 1, .95] });
    else m.ball([-.03, 0, .27], .16, C, { squash: [1.4, .9, .85] });
    m.ball([sitting ? .02 : .04, 0, sitting ? .3 : .26], .12, W, { squash: [1.1, .8, .8] });
    const hz = .44 + drop + (sitting ? .1 : 0), hx = sitting ? .08 : .2;
    m.ball([hx, 0, hz], .15, C);
    m.ball([hx + .12, 0, hz - .04], .07, W, { squash: [1.1, 1, .8] });
    m.ball([hx + .18, 0, hz - .03], .025, K);
    for (const s of [-1, 1]) {
      m.ball([hx + .1, s * .07, hz + .03], .02, K);
      m.tube([hx - .02, s * .09, hz + .1], [hx - .02, s * .1, hz + .24], .05, .01, C);
    }
    m.ball([sitting ? -.26 : -.24, 0, sitting ? .2 : .42], .07, C, { squash: [.9, .9, 1.2] });
  };
  // the old round post box
  Models.postboxJp = (m, M, x, y, z) => {
    const R = M('postRound'), D = M('postRoundDark'), K = M('kuraBlack');
    m.box(x - .24, y - .24, z, x + .24, y + .24, z + .1, M('stoneDark'));
    m.tube([x, y, z + .1], [x, y, z + 1.04], .23, .23, R);
    m.tube([x, y, z + .1], [x, y, z + .2], .25, .25, D);
    m.tube([x, y, z + 1.04], [x, y, z + 1.1], .31, .31, K);
    m.ball([x, y, z + 1.12], .23, K, { squash: [1, 1, .5] });
    for (const s of [-1, 1]) {
      m.box(x - .15, y + s * .2, z + .76, x + .15, y + s * .25, z + .84, K);
      m.box(x - .1, y + s * .2, z + .42, x + .1, y + s * .25, z + .64, M('jpPaper'));
    }
  };
  footprints.postboxJp = () => [[-.2, -.2, .2, .2]];
  // the post mark, on a board that stands up where you can see it
  const postMark = (m, M, x, y, z) => {
    const R = M('postRound'), W = M('jpPaper');
    m.box(x - .42, y - .04, z, x + .42, y + .04, z + .84, R);
    for (const s of [-1, 1]) {
      const f = y + s * .05, b = y + s * .07, a = Math.min(f, b), c = Math.max(f, b);
      m.box(x - .28, a, z + .62, x + .28, c, z + .7, W);
      m.box(x - .22, a, z + .46, x + .22, c, z + .54, W);
      m.box(x - .04, a, z + .14, x + .04, c, z + .54, W);
    }
  };
  Models.postOffice = (m, M, x, y, z) => {
    home(m, M, { x, y, z, w: 6, d: 3.8, h: 1.1, rise: 1, ridge: 'x', roof: 'roofRed', roofB: 'roofRedB', wall: 'jpPlaster', noren: 'flagRed', doorX: -.6 });
    for (const k of [1, 2.1]) shoji(m, M, x + k, y + .02, z + .46, .84, .5, false, 'jpWood');
    m.box(x - 3, y + .02, z + .98, x + 3, y + .05, z + 1.1, M('postRound'));
    m.tube([x - 3.6, y + .3, z], [x - 3.6, y + .3, z + 2.3], .05, .05, M('jpWoodDark'));
    postMark(m, M, x - 3.6, y + .3, z + 1.7);
  };
  footprints.postOffice = () => [[-3, -3.8, 3, 0], [-3.7, .2, -3.5, .4]];
  // the shed beside the post office, where Genzo has kept Biscuit running all these years
  Models.garageShed = (m, M, x, y, z) => {
    const w = 4.4, d = 3, cy = y - d / 2, h = 1.34, W = M('jpWood'), P = M('jpWoodDark'), K = M('kuraBlack');
    m.box(x - w / 2 - .06, cy - d / 2 - .06, z - .3, x + w / 2 + .06, y + .06, z + .05, M('stoneFoot'));
    m.box(x - w / 2, cy - d / 2, z, x + w / 2, cy - d / 2 + .1, z + h, W);
    for (const s of [-1, 1]) m.box(x + s * w / 2 - .06, cy - d / 2, z, x + s * w / 2 + .06, y, z + h, W);
    m.box(x - w / 2 + .06, cy - d / 2 + .1, z + .05, x + w / 2 - .06, cy - d / 2 + .13, z + h, K);
    for (const a of [-1, 0, 1]) m.box(x + a * w / 2 - .05, y - .05, z, x + a * w / 2 + .05, y + .05, z + (a ? h : 0), P);
    // the bench along the back, the tools over it, and a red box
    m.box(x - 1.9, cy - d / 2 + .14, z + .5, x + 1, cy - d / 2 + .7, z + .58, M('jpWoodPale'));
    for (const a of [-1.8, .9]) m.box(x + a - .04, cy - d / 2 + .2, z, x + a + .04, cy - d / 2 + .66, z + .5, P);
    m.box(x - 1.5, cy - d / 2 + .2, z + .58, x - .8, cy - d / 2 + .56, z + .84, M('postRound'));
    m.box(x - 1.5, cy - d / 2 + .34, z + .84, x - .8, cy - d / 2 + .42, z + .9, K);
    for (let k = 0; k < 6; k++) m.box(x - .5 + k * .24 - .02, cy - d / 2 + .13, z + .8, x - .5 + k * .24 + .02, cy - d / 2 + .16, z + 1.12 - (k % 2) * .1, M('stone'));
    // tyres in a stack, and a drum of oil
    for (let k = 0; k < 3; k++) m.tube([x + 1.56, cy - .7, z + .08 + k * .17], [x + 1.56, cy - .7, z + .22 + k * .17], .3, .3, M('tyre'));
    m.tube([x + 1.5, cy + .5, z], [x + 1.5, cy + .5, z + .7], .26, .26, M('hullBlue'));
    m.tube([x + 1.5, cy + .5, z + .32], [x + 1.5, cy + .5, z + .38], .27, .27, K);
    gable(m, M, { x, cy, z: z + h, len: w / 2, span: d / 2, rise: .9, ridge: 'x', over: .3, a: 'roofRed', b: 'roofRedB', wall: 'jpWood' });
    // the board over the front
    m.box(x - .9, y + .02, z + h - .34, x + .9, y + .08, z + h - .02, M('postRound'));
    for (const a of [-.6, -.3, 0, .3, .6]) m.box(x + a - .08, y + .08, z + h - .24, x + a + .08, y + .1, z + h - .12, M('jpPaper'));
  };
  footprints.garageShed = () => [[-2.3, -3.05, 2.3, .06]];
  Models.bakery = (m, M, x, y, z, o = {}) => {
    home(m, M, { x, y, z, w: 4.8, d: 3.2, h: 1.04, rise: .9, ridge: 'x', roof: 'roofOrange', roofB: 'roofOrangeB', wall: 'jpPlaster', doorX: 1.4, plain: true });
    // the shop window, and a chimney for the oven
    m.box(x - 2.1, y + .012, z + .3, x + .8, y + .03, z + .92, M('glassLit'));
    for (let k = 0; k <= 4; k++) m.box(x - 2.1 + k * .725 - .02, y + .03, z + .3, x - 2.1 + k * .725 + .02, y + .05, z + .92, M('jpWoodDark'));
    m.box(x - 2.14, y + .012, z + .08, x + .84, y + .08, z + .3, M('jpWood'));
    m.box(x + 1.2, y - 2.3, z + 1, x + 1.72, y - 1.78, z + 2.72, M('wallBrick'));
    m.box(x + 1.14, y - 2.36, z + 2.72, x + 1.78, y - 1.72, z + 2.82, M('stoneDark'));
    return { x: x + 1.46, y: y - 2.04, z: z + 2.86 };
  };
  footprints.bakery = () => [[-2.4, -3.2, 2.4, 0]];
  // boards up over a shop window
  Models.shutters = (m, M, x, y, z, o = {}) => {
    const w = o.w || 3, h = o.h || .9, n = Math.round(w / .36);
    for (let k = 0; k < n; k++) m.box(x - w / 2 + k * w / n + .012, y, z, x - w / 2 + (k + 1) * w / n - .012, y + .06, z + h, M(k % 2 ? 'jpWood' : 'jpWoodDark'));
    m.box(x - w / 2 - .03, y + .02, z + h * .68, x + w / 2 + .03, y + .08, z + h * .76, M('jpWoodDark'));
  };
  // what a shop puts out when it opens: a striped cloth over the door and a board to stand things on
  Models.shopFront = (m, M, x, y, z, o = {}) => {
    const w = o.w || 3, A = M(o.paint || 'awningRed'), W = M('awningWhite'), n = Math.round(w / .4), top = z + (o.h || 1.08);
    for (let k = 0; k < n; k++) { const a = x - w / 2 + k * w / n, b = x - w / 2 + (k + 1) * w / n; m.face([[a, y + .02, top], [b, y + .02, top], [b, y + .66, top - .3], [a, y + .66, top - .3]], k % 2 ? W : A, { from: [x, y, top - 1] }); }
    m.box(x - w / 2 + .1, y + .1, z, x - w / 2 + .18, y + .3, z + .3, M('jpWoodDark'));
    m.box(x + w / 2 - .18, y + .1, z, x + w / 2 - .1, y + .3, z + .3, M('jpWoodDark'));
    m.box(x - w / 2 + .06, y + .06, z + .3, x + w / 2 - .06, y + .36, z + .36, M('jpWoodPale'));
    for (let k = 0; k < w * 3; k++) m.ball([x - w / 2 + .24 + k * .33, y + .2, z + .42], .09, M(k % 3 === 2 ? 'bunDark' : 'bunGold'), { squash: [1, 1, .7] });
  };
  footprints.shopFront = o => [[-(o.w || 3) / 2, .05, (o.w || 3) / 2, .36]];
  // a small stall selling melon bread
  Models.breadStall = (m, M, x, y, z) => {
    Models.stall(m, M, x, y, z, 'awningGold');
    for (let k = 0; k < 7; k++) m.ball([x - .6 + k * .2, y + (k % 2 ? .18 : -.02), z + .72], .09, M(k % 3 === 2 ? 'bunDark' : 'bunGold'), { squash: [1, 1, .72] });
  };
  footprints.breadStall = () => [[-.8, -.46, .8, .46]];
  Models.signpost = (m, M, x, y, z, o = {}) => {
    const P = M('jpWoodDark'), B = M('jpPaper'), R = M('postRound'), boards = o.boards || 2;
    m.tube([x, y, z], [x, y, z + 1.3 + boards * .24], .05, .045, P);
    m.box(x - .07, y - .07, z + 1.3 + boards * .24, x + .07, y + .07, z + 1.38 + boards * .24, R);
    for (let k = 0; k < boards; k++) {
      const up = z + .98 + k * .26, s = k % 2 ? -1 : 1;
      m.box(x + s * .04, y - .025, up, x + s * .62, y + .025, up + .18, B);
      m.box(x + s * .62, y - .025, up + .03, x + s * .7, y + .025, up + .15, B);
      m.box(x + s * .1, y - .03, up + .08, x + s * .5, y + .03, up + .1, M('jpWoodDark'));
    }
  };
  footprints.signpost = () => [[-.08, -.08, .08, .08]];
  // a great cedar, down across the road with its roots in the air. ux, uy: the way it lies
  Models.fallenCedar = (m, M, x, y, z, o = {}) => {
    const ux = o.ux === undefined ? 0 : o.ux, uy = o.uy === undefined ? 1 : o.uy, L = o.len || 5.6, at = (q, s = 0, up = 0) => [x + ux * q - uy * s, y + uy * q + ux * s, z + up], B = M('jpWoodDark'), P = M('jpWood');
    m.tube(at(-L / 2, 0, .34), at(L / 2, 0, .22), .34, .1, B);
    m.tube(at(-L / 2, 0, .38), at(L / 2 * .4, 0, .3), .24, .1, P);
    m.ball(at(-L / 2 - .1, 0, .46), .72, M('soilDark'), { squash: [.42, 1, 1], lump: .5, seed: 3 });
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; m.tube(at(-L / 2 - .2, Math.cos(a) * .5, .46 + Math.sin(a) * .5), at(-L / 2 - .34, Math.cos(a) * .96, .46 + Math.sin(a) * .9), .05, .012, P); }
    for (let k = 0; k < 11; k++) {
      const q = -L / 2 + .9 + k * (L - .9) / 11, s = (k % 2 ? 1 : -1) * (.32 + CP.hash(k, 3) * .36), r = .46 - k * .022;
      m.tube(at(q, 0, .3), at(q, s * 1.3, .42), .04, .02, B);
      m.ball(at(q, s * 1.3, .5), r, M(k % 3 === 1 ? 'cedarLight' : 'cedar'), { squash: [1.3, 1.2, .72], lump: .5, seed: k });
    }
    m.ball(at(L / 2 + .2, 0, .34), .42, M('cedar'), { squash: [1.2, 1, .8], lump: .5, seed: 13 });
  };
  // and what's left when it's been dealt with
  Models.logStack = (m, M, x, y, z) => {
    for (let k = 0; k < 3; k++) for (let q = 0; q < 3 - k; q++) {
      const px = x - .5 + q * .42 + k * .21, up = z + .2 + k * .34;
      m.tube([px, y - .7, up], [px, y + .7, up], .2, .2, M('jpWood'));
      m.tube([px, y + .68, up], [px, y + .72, up], .16, .16, M('stumpTop'));
    }
  };
  footprints.logStack = () => [[-.8, -.7, .8, .7]];
  Models.stump = (m, M, x, y, z) => {
    m.tube([x, y, z], [x, y, z + .34], .26, .22, M('jpWoodDark'));
    m.tube([x, y, z + .34], [x, y, z + .36], .2, .2, M('stumpTop'));
  };
  footprints.stump = () => [[-.2, -.2, .2, .2]];
  Models.carvedDuck = (m, M, x, y, z) => {
    Models.stump(m, M, x, y, z);
    const W = M('jpWoodPale'), up = z + .36;
    m.ball([x, y, up + .13], .13, W, { squash: [1.3, .9, .85] });
    m.ball([x + .13, y, up + .28], .08, W);
    m.ball([x + .22, y, up + .27], .04, M('jpWood'), { squash: [1.3, .9, .5] });
  };
  footprints.carvedDuck = () => [[-.2, -.2, .2, .2]];
  Models.scarecrow = (m, M, x, y, z) => {
    const P = M('jpWoodDark'), S = M('strawCoat');
    m.tube([x, y, z], [x, y, z + 1.44], .045, .04, P);
    m.tube([x - .7, y, z + 1.02], [x + .7, y, z + 1.02], .035, .035, P);
    m.tube([x, y, z + .5], [x, y, z + 1.08], .26, .17, M('clothBlue'));
    for (const s of [-1, 1]) {
      m.tube([x, y, z + 1.02], [x + s * .62, y, z + 1.02], .1, .08, M('clothBlue'));
      m.ball([x + s * .72, y, z + 1.02], .08, S, { lump: .6, seed: s + 3 });
    }
    m.ball([x, y, z + 1.26], .16, M('sackTan'));
    m.tube([x, y, z + 1.34], [x, y, z + 1.68], .38, .02, S);
    for (const s of [-1, 1]) m.ball([x + s * .06, y + .14, z + 1.28], .022, M('kuraBlack'));
    m.box(x - .05, y + .15, z + 1.2, x + .05, y + .17, z + 1.215, M('kuraBlack'));
  };
  footprints.scarecrow = () => [];
  Models.crows = (m, M, x, y, z, o = {}) => {
    const C = M('crow');
    for (const [a, b, up] of o.spots || [[0, 0, 0]]) {
      m.ball([x + a, y + b, z + up + .08], .08, C, { squash: [1.3, .8, .8] });
      m.ball([x + a + .08, y + b, z + up + .16], .05, C);
      m.ball([x + a + .13, y + b, z + up + .15], .02, M('gold'));
    }
  };
  // a tall cloth banner on a pole. ux, uy: the way the cloth hangs out from the pole
  Models.banner = (m, M, x, y, z, o = {}) => {
    const ux = o.ux === undefined ? 1 : o.ux, uy = o.uy || 0, top = z + (o.h || 3), wide = o.wide || .62, A = M(o.paint || 'clothRed'), W = M(o.band || 'clothWhite');
    m.tube([x, y, z], [x, y, top + .08], .035, .03, M('jpWoodDark'));
    m.tube([x, y, top], [x + ux * wide, y + uy * wide, top], .02, .02, M('jpWoodDark'));
    m.face([[x, y, top], [x + ux * wide, y + uy * wide, top], [x + ux * wide, y + uy * wide, top - 1.9], [x, y, top - 1.9]], A, { normal: [-uy, ux, 0] });
    m.face([[x, y, top - .34], [x + ux * wide, y + uy * wide, top - .34], [x + ux * wide, y + uy * wide, top - .6], [x, y, top - .6]], W, { normal: [-uy, ux, 0] });
  };
  footprints.banner = () => [[-.06, -.06, .06, .06]];
  // paper lanterns on a rope between two poles. o.to: the far pole, as [x, y]
  Models.lanternRope = (m, M, x, y, z, o) => {
    const [x1, y1] = o.to, tall = o.h || 2.9, pole = M('jpWoodDark'), n = o.n || 6, top = z + tall, sag = t => top - Math.sin(t * Math.PI) * .34;
    for (const [a, b] of [[x, y], [x1, y1]]) m.tube([a, b, z - .1], [a, b, top + .06], .05, .04, pole);
    for (let k = 0; k <= n; k++) {
      const t = k / n, px = lerp(x, x1, t), py = lerp(y, y1, t);
      if (k < n) m.tube([px, py, sag(t)], [lerp(x, x1, (k + 1) / n), lerp(y, y1, (k + 1) / n), sag((k + 1) / n)], .018, .018, pole);
      if (k > 0 && k < n) m.ball([px, py, sag(t) - .17], .14, M(k % 2 ? 'lanternRed' : 'lanternGold'), { squash: [1, 1, 1.25] });
    }
  };
  footprints.lanternRope = o => [[-.08, -.08, .08, .08], [o.to[0] - o.x - .08, o.to[1] - o.y - .08, o.to[0] - o.x + .08, o.to[1] - o.y + .08]];
  Models.porchLantern = (m, M, x, y, z) => {
    m.tube([x, y, z], [x, y, z + 1.2], .03, .03, M('jpWoodDark'));
    m.tube([x, y, z + 1.2], [x + .22, y, z + 1.2], .02, .02, M('jpWoodDark'));
    m.ball([x + .22, y, z + 1], .15, M('lanternRed'), { squash: [1, 1, 1.25] });
  };
  footprints.porchLantern = () => [[-.05, -.05, .05, .05]];
  Models.washing = (m, M, x, y, z, o = {}) => {
    const w = o.w || 2.4, P = M('jpWoodDark'), cloth = ['clothRed', 'clothWhite', 'clothBlue', 'clothWhite', 'clothGold'];
    for (const s of [-1, 1]) m.tube([x + s * w / 2, y, z], [x + s * w / 2, y, z + 1.3], .035, .03, P);
    m.tube([x - w / 2, y, z + 1.26], [x + w / 2, y, z + 1.26], .014, .014, P);
    for (let k = 0; k < 5; k++) {
      const a = x - w / 2 + .14 + k * (w - .2) / 5, b = a + (w - .2) / 5 - .08;
      m.box(a, y - .012, z + 1.26 - (k % 2 ? .4 : .58), b, y + .012, z + 1.26, M(cloth[k]));
    }
  };
  footprints.washing = o => [[-(o.w || 2.4) / 2 - .05, -.05, -(o.w || 2.4) / 2 + .05, .05], [(o.w || 2.4) / 2 - .05, -.05, (o.w || 2.4) / 2 + .05, .05]];
  Models.jetty = (m, M, x, y, z, o = {}) => {
    const n = o.n || 4, top = z + .2;
    for (let k = 0; k < n; k++) m.box(x - .5, y - (k + 1) * .7 + .02, top - .06, x + .5, y - k * .7, top, M(k % 2 ? 'jpWoodPale' : 'jpWood'));
    for (let k = 0; k <= n; k += 2) for (const s of [-1, 1]) m.tube([x + s * .46, y - k * .7, z - .5], [x + s * .46, y - k * .7, top + .14], .04, .04, M('jpWoodDark'));
  };
  footprints.jetty = () => [];
  Models.flowerPots = (m, M, x, y, z) => {
    for (const [a, b, c] of [[-.3, 0, 'flowerPink'], [0, .06, 'flowerGold'], [.3, 0, 'flowerWhite']]) {
      m.tube([x + a, y + b, z], [x + a, y + b, z + .18], .08, .1, M('wallBrick'));
      m.ball([x + a, y + b, z + .27], .12, M(c), { lump: .5, seed: a * 9 + 3 });
    }
  };
  footprints.flowerPots = () => [];
  Models.sacks = (m, M, x, y, z) => {
    const S = M('sackTan'), D = M('sackDark');
    for (const [a, b, up, r] of [[-.3, 0, .2, .28], [.26, .04, .2, .28], [-.02, -.02, .56, .26]]) {
      m.ball([x + a, y + b, z + up], r, up > .3 ? D : S, { squash: [1.2, .86, .8] });
      m.tube([x + a, y + b, z + up + r * .7], [x + a, y + b, z + up + r * 1.1], .05, .03, D);
    }
  };
  footprints.sacks = () => [[-.6, -.3, .6, .3]];
  Models.cat = (m, M, x, y, z, o = {}) => {
    const C = M(o.paint || 'clothGold'), W = M('mochiWhite');
    m.ball([x, y, z + .1], .14, C, { squash: [1.3, .9, .7] });
    m.ball([x + .16, y, z + .14], .09, C);
    for (const s of [-1, 1]) m.tube([x + .14, y + s * .05, z + .2], [x + .14, y + s * .06, z + .28], .03, .005, C);
    m.ball([x + .22, y, z + .12], .035, W);
    m.tube([x - .16, y, z + .06], [x - .02, y + .16, z + .04], .025, .02, C);
  };
  footprints.cat = () => [];
  Models.bench = (m, M, x, y, z) => {
    m.box(x - .7, y - .16, z + .26, x + .7, y + .14, z + .32, M('jpWoodPale'));
    m.box(x - .7, y - .2, z + .34, x + .7, y - .15, z + .6, M('jpWood'));
    for (const k of [-.6, .6]) m.box(x + k - .04, y - .16, z, x + k + .04, y + .12, z + .26, M('jpWoodDark'));
  };
  footprints.bench = () => [[-.7, -.2, .7, .14]];
  // a paper kite on the wind
  Models.kite = (m, M, paint = 'clothRed') => {
    const P = M(paint);
    m.face([[0, 0, .62], [0, .46, .12], [0, 0, -.54], [0, -.46, .12]], P, { normal: [1, 0, 0] });
    m.face([[.01, 0, .3], [.01, .2, .12], [.01, 0, -.16], [.01, -.2, .12]], M('clothWhite'), { normal: [1, 0, 0] });
    for (let k = 0; k < 5; k++) m.ball([0, Math.sin(k * 1.4) * .12, -.6 - k * .2], .05, M(k % 2 ? 'clothGold' : paint));
  };
  /* ---------- the hills: tea, an ice stall, foxes, a shrine and what's left of a bridge ---------- */
  Object.assign(paints, {
    cedarDeck: [222, 176, 118], cedarDeckB: [204, 156, 102], foxStone: [238, 234, 224], foxShade: [204, 200, 192], paperSlip: [250, 246, 232], teaTray: [118, 166, 84], teaTrayB: [94, 142, 70], chestWood: [170, 122, 78], chestDark: [112, 78, 52],
    iceWhite: [244, 250, 255], iceBlue: [156, 210, 238], syrupRed: [232, 70, 72], barrierRed: [216, 64, 52], barrierWhite: [246, 242, 232], coneOrange: [240, 112, 44], shogiWood: [226, 188, 122], shogiPiece: [246, 226, 176], tarp: [104, 118, 130], tarpB: [84, 98, 110],
    bambooPipe: [126, 172, 96], basket: [186, 146, 88], basketB: [150, 114, 66],
  });
  Object.assign(MANIFEST.people, {
    chiyo: { skin: [238, 206, 176], coat: [64, 104, 86], legs: [48, 74, 64], hat: 'bun', hatColor: [226, 226, 228], scale: .82 },
    fumi: { skin: [216, 170, 130], coat: [66, 84, 130], legs: [58, 68, 104], hat: 'straw', hatColor: [226, 196, 124], hair: [40, 34, 36], apron: true },
    nao: { skin: [236, 192, 158], coat: [66, 150, 206], legs: [70, 76, 96], hat: 'band', hatColor: [248, 246, 236], hair: [36, 30, 34], scale: .84 },
    kichi: { skin: [230, 188, 154], coat: [246, 242, 232], legs: [150, 176, 214], hat: 'eboshi', hatColor: [44, 42, 50], beard: [228, 226, 222] },
    sana: { skin: [240, 202, 172], coat: [248, 244, 236], legs: [212, 58, 50], hat: 'none', hair: [34, 28, 32], tail: true, scale: .9 },
    crew: { skin: [226, 178, 146], coat: [236, 130, 50], legs: [64, 70, 92], hat: 'cap', hatColor: [248, 246, 236] },
    towcrew: { skin: [226, 178, 146], coat: [236, 130, 50], legs: [64, 70, 92], hat: 'cap', hatColor: [248, 246, 236] },
    paintcrew: { skin: [216, 170, 136], coat: [236, 130, 50], legs: [64, 70, 92], hat: 'cap', hatColor: [226, 66, 42] },
    roadcrew: { skin: [226, 182, 150], coat: [236, 130, 50], legs: [64, 70, 92], hat: 'cap', hatColor: [248, 246, 236], scale: .94 },
    picker: { skin: [222, 176, 138], coat: [70, 96, 140], legs: [64, 70, 96], hat: 'straw', hatColor: [226, 196, 124], hair: [40, 34, 36], apron: true },
  });
  // a shed at the top of the rows, open at the sides, with its trays of drying leaf and the stove that roasts them
  Models.teaShed = (m, M, x, y, z) => {
    const w = 5, d = 3, cy = y - d / 2, P = M('jpWoodDark');
    m.box(x - w / 2 - .1, cy - d / 2 - .1, z - .3, x + w / 2 + .1, cy + d / 2 + .1, z + .06, M('stoneFoot'));
    for (const a of [-1, 0, 1]) for (const b of [-1, 1]) m.tube([x + a * w / 2, cy + b * d / 2, z], [x + a * w / 2, cy + b * d / 2, z + 1.5], .07, .06, P);
    for (const lev of [.4, .8, 1.16]) for (const s of [.3, 1.5]) {
      m.box(x + s - .62, cy - 1, z + lev, x + s + .62, cy + 1, z + lev + .05, M('jpWoodPale'));
      m.box(x + s - .52, cy - .9, z + lev + .05, x + s + .52, cy + .9, z + lev + .09, M(lev === .8 ? 'teaTrayB' : 'teaTray'));
    }
    m.box(x - w / 2 + .25, cy - .7, z, x - .35, cy + .7, z + .78, M('stoneFoot'));
    m.box(x - w / 2 + .35, cy - .6, z + .78, x - .45, cy + .6, z + .84, M('kuraBlack'));
    m.tube([x - 1.5, cy - .5, z + .8], [x - 1.5, cy - .5, z + 2.5], .1, .09, M('kuraBlack'));
    gable(m, M, { x, cy, z: z + 1.5, len: w / 2, span: d / 2, rise: .9, ridge: 'x', over: .34, a: 'thatch', b: 'thatchDark', rows: 4, cap: 'thatchDark', curve: 1.05 });
  };
  footprints.teaShed = () => [[-2.6, -3.1, 2.6, .1]];
  Models.dryingRack = (m, M, x, y, z) => {
    const P = M('jpWoodDark');
    for (const a of [-.8, .8]) for (const b of [-.42, .42]) m.tube([x + a, y + b, z], [x + a, y + b, z + 1.06], .03, .03, P);
    for (const lev of [.36, .68, 1]) {
      m.box(x - .84, y - .46, z + lev, x + .84, y + .46, z + lev + .03, M('basket'));
      m.box(x - .74, y - .38, z + lev + .03, x + .74, y + .38, z + lev + .07, M(lev === .68 ? 'teaTrayB' : 'teaTray'));
    }
  };
  footprints.dryingRack = () => [[-.86, -.48, .86, .48]];
  const chestAt = (m, M, x, y, z, s = 1) => {
    m.box(x - .42 * s, y - .32 * s, z, x + .42 * s, y + .32 * s, z + .56 * s, M('chestWood'));
    m.box(x - .44 * s, y - .34 * s, z + .1 * s, x + .44 * s, y + .34 * s, z + .16 * s, M('chestDark'));
    m.box(x - .44 * s, y - .34 * s, z + .4 * s, x + .44 * s, y + .34 * s, z + .46 * s, M('chestDark'));
    m.box(x - .16 * s, y + .32 * s, z + .18 * s, x + .16 * s, y + .35 * s, z + .38 * s, M('jpPaper'));
  };
  Models.teaChests = (m, M, x, y, z) => { chestAt(m, M, x - .46, y, z); chestAt(m, M, x + .46, y, z); chestAt(m, M, x, y - .02, z + .58); };
  footprints.teaChests = () => [[-.92, -.34, .92, .34]];
  // what a tea chest looks like riding on the rack
  Models.chestLoad = (m, M, x, y, z) => chestAt(m, M, x, y, z - .2, 1.1);
  Models.teaBaskets = (m, M, x, y, z) => {
    for (const [a, b] of [[-.3, 0], [.3, .08], [0, -.3]]) {
      m.tube([x + a, y + b, z], [x + a, y + b, z + .42], .16, .24, M('basket'));
      m.tube([x + a, y + b, z + .24], [x + a, y + b, z + .28], .2, .2, M('basketB'));
      m.ball([x + a, y + b, z + .44], .18, M('teaTray'), { squash: [1, 1, .4] });
    }
  };
  footprints.teaBaskets = () => [[-.5, -.5, .5, .36]];
  // Nao's cart. Under a tarp until she's got someone to sell to
  Models.iceCart = (m, M, x, y, z) => {
    m.box(x - .75, y - .42, z + .14, x + .75, y + .42, z + .58, M('jpWood'));
    m.box(x - .8, y - .46, z + .58, x + .8, y + .46, z + .64, M('jpWoodPale'));
    for (const s of [-1, 1]) m.tube([x + s * .5, y + .46, z + .14], [x + s * .5, y + .46, z + .15], .14, .14, M('jpWoodDark'));
  };
  footprints.iceCart = () => [[-.8, -.46, .8, .46]];
  Models.iceTarp = (m, M, x, y, z) => {
    m.ball([x, y, z + .66], .86, M('tarp'), { squash: [1, .56, .42], lump: .3, seed: 3 });
    m.ball([x + .2, y + .1, z + .72], .5, M('tarpB'), { squash: [1, .7, .5], lump: .4, seed: 5 });
  };
  footprints.iceTarp = () => [];
  Models.iceStall = (m, M, x, y, z) => {
    const A = M('awningBlue'), W = M('awningWhite');
    for (const a of [-.72, .72]) for (const b of [-.4, .4]) m.box(x + a - .03, y + b - .03, z + .6, x + a + .03, y + b + .03, z + 1.26, M('jpWoodDark'));
    for (let k = 0; k < 6; k++) { const a0 = -.86 + k * .287, a1 = a0 + .287; m.face([[x + a0, y - .5, z + 1.4], [x + a1, y - .5, z + 1.4], [x + a1, y + .56, z + 1.12], [x + a0, y + .56, z + 1.12]], k % 2 ? W : A, { from: [x, y, z + .8] }); }
    m.box(x - .54, y - .22, z + .64, x - .08, y + .22, z + .98, M('iceBlue'));
    m.box(x - .5, y - .18, z + .98, x - .12, y + .18, z + 1.02, M('iceWhite'));
    for (const [a, c] of [[.16, 'syrupRed'], [.34, 'gold'], [.52, 'iceBlue']]) m.tube([x + a, y + .1, z + .64], [x + a, y + .1, z + .86], .05, .03, M(c));
    Models.banner(m, M, x + 1.14, y + .3, z, { paint: 'clothWhite', band: 'clothBlue', h: 2.4, wide: .5 });
    m.ball([x + 1.39, y + .3, z + 1.52], .13, M('syrupRed'), { squash: [1, .5, 1] });
  };
  footprints.iceStall = () => [[1.08, .24, 1.2, .36]];
  // a bamboo pipe filling a stone basin. The one sound a Japanese garden is sure to have
  Models.shishiOdoshi = (m, M, x, y, z) => {
    const B = M('bambooPipe'), D = M('bambooDark');
    m.ball([x, y, z + .14], .4, M('stoneFoot'), { squash: [1.2, 1, .48], lump: .4, seed: 2 });
    m.ball([x, y, z + .28], .22, M('lakeWater'), { squash: [1.2, 1, .1] });
    m.tube([x - .46, y, z], [x - .46, y, z + .84], .05, .05, D);
    m.tube([x - .5, y, z + .76], [x + .02, y, z + .5], .045, .04, B);
    for (const s of [-1, 1]) m.tube([x + .62, y + .34 + s * .1, z], [x + .62, y + .34 + s * .1, z + .46], .03, .03, D);
    m.tube([x + .2, y + .34, z + .22], [x + 1, y + .34, z + .66], .07, .06, B);
  };
  footprints.shishiOdoshi = () => [[-.54, -.4, 1.04, .5]];
  /* ---------- Inari Hill ---------- */
  Models.inariHall = (m, M, x, y, z) => {
    const w = 8.6, d = 4.6, cy = y - d / 2, F = z + .56, h = 1.66, V = M('vermilion'), D = M('vermilionDark'), W = M('jpPlaster'), K = M('jpWoodDark');
    m.box(x - w / 2 - .7, cy - d / 2 - .5, z - .4, x + w / 2 + .7, y + .7, F - .12, M('stoneFoot'));
    m.box(x - w / 2 - .46, cy - d / 2 - .3, F - .12, x + w / 2 + .46, y + .52, F, K);
    m.box(x - w / 2, cy - d / 2, F, x + w / 2, y, F + h, W);
    for (let k = 0; k <= 6; k++) {
      const px = x - w / 2 + w * k / 6;
      m.box(px - .09, y + .36, F, px + .09, y + .52, F + h, V);
      m.box(px - .06, y - .02, F, px + .06, y + .03, F + h, V);
    }
    for (const s of [-1, 1]) for (let k = 0; k <= 3; k++) m.box(x + s * (w / 2 + .01) - .02, cy - d / 2 + d * k / 3 - .06, F, x + s * (w / 2 + .01) + .02, cy - d / 2 + d * k / 3 + .06, F + h, V);
    m.box(x - w / 2 - .1, y + .34, F + h - .18, x + w / 2 + .1, y + .56, F + h, V);
    m.box(x - w / 2 - .1, y + .36, F + h - .3, x + w / 2 + .1, y + .54, F + h - .26, M('gold'));
    m.box(x - 1.7, y, F, x + 1.7, y + .03, F + 1.26, K);
    for (let k = -7; k <= 7; k++) m.box(x + k * .23 - .012, y + .02, F + .08, x + k * .23 + .012, y + .045, F + 1.2, M('jpWoodPale'));
    for (let q = 1; q < 4; q++) m.box(x - 1.66, y + .02, F + q * .3 - .012, x + 1.66, y + .045, F + q * .3 + .012, M('jpWoodPale'));
    for (const s of [-1, 1]) shoji(m, M, x + s * 3, y + .02, F + .5, 1.2, .7, false, 'vermilionDark');
    hipGable(m, M, { x, cy: cy + .14, z: F + h, hx: w / 2 + .2, hy: d / 2 + .4, rise: 2.3, over: .56, ridge: 'x', a: 'roofGreen', b: 'roofGreenB', wall: 'vermilion' });
    for (const s of [-1, 1]) { m.tube([x + s * (w * .32), cy + .14, F + h + 2.28], [x + s * (w * .36), cy + .14, F + h + 2.76], .05, .05, M('gold')); }
    // the porch over the steps: two red posts, a rope with a bell on it, and the box for your coin
    const pz = F + h - .24;
    for (const s of [-1, 1]) { m.tube([x + s * 1.86, y + 1.56, z], [x + s * 1.86, y + 1.56, pz], .11, .1, V); m.tube([x + s * 1.86, y + 1.56, z], [x + s * 1.86, y + 1.56, z + .2], .15, .14, M('kuraBlack')); }
    gable(m, M, { x, cy: y + .96, z: pz, len: 1, span: 2.1, rise: .96, ridge: 'y', over: .3, a: 'roofGreen', b: 'roofGreenB', wall: 'vermilion' });
    m.tube([x - 1.7, y + 1.5, pz - .14], [x + 1.7, y + 1.5, pz - .14], .07, .07, M('ropeWhite'));
    m.ball([x, y + 1.5, pz - .44], .17, M('gold'));
    m.tube([x, y + 1.5, pz - .6], [x, y + 1.5, z + .44], .03, .025, M('clothRed'));
    m.box(x - .8, y + .78, F - .44, x + .8, y + 1.18, F + .02, K);
    m.box(x - .86, y + .74, F + .02, x + .86, y + 1.22, F + .06, M('jpWoodPale'));
    for (let k = 0; k < 3; k++) m.box(x - 1.5, y + .52 + k * .32, z - .1, x + 1.5, y + .52 + (k + 1) * .32, z + .42 - k * .15, M('stoneLight'));
    for (const s of [-1, 1]) m.ball([x + s * 1, y + 1.46, pz - .4], .14, M('lanternRed'), { squash: [1, 1, 1.25] });
  };
  footprints.inariHall = () => [[-5, -5.2, 5, .7], [-2, .7, -1.72, 1.7], [1.72, .7, 2, 1.7]];
  // a stone fox on its plinth, looking along x: face is 1 or -1
  Models.fox = (m, M, x, y, z, o = {}) => {
    const S = M('stoneLight'), W = M('foxStone'), N = M('foxShade'), f = o.face || 1, b = z + .5;
    m.box(x - .44, y - .36, z - .1, x + .44, y + .36, z + .14, M('stoneDark'));
    m.box(x - .36, y - .3, z + .14, x + .36, y + .3, b, S);
    m.tube([x - f * .04, y, b], [x + f * .03, y, b + .56], .23, .12, W);
    for (const s of [-1, 1]) m.tube([x + f * .17, y + s * .09, b + .3], [x + f * .2, y + s * .09, b], .05, .045, N);
    m.ball([x + f * .08, y, b + .68], .15, W, { squash: [1.1, 1, .95] });
    m.tube([x + f * .18, y, b + .66], [x + f * .38, y, b + .62], .08, .02, W);
    m.ball([x + f * .39, y, b + .62], .025, M('kuraBlack'));
    for (const s of [-1, 1]) m.tube([x + f * .05, y + s * .09, b + .78], [x + f * .03, y + s * .11, b + 1.04], .06, .004, W);
    m.tube([x - f * .2, y, b + .08], [x - f * .36, y, b + .42], .12, .08, W);
    m.tube([x - f * .36, y, b + .42], [x - f * .28, y, b + .82], .08, .004, N);
  };
  footprints.fox = () => [[-.44, -.36, .44, .36]];
  Models.foxBib = (m, M, x, y, z, o = {}) => {
    const f = o.face || 1, b = z + .5;
    m.ball([x + f * .14, y, b + .42], .17, M('clothRed'), { squash: [.7, 1.05, .9] });
    m.tube([x + f * .02, y - .13, b + .54], [x + f * .02, y + .13, b + .54], .03, .03, M('clothRed'));
  };
  footprints.foxBib = () => [];
  Models.ropeTree = (m, M, x, y, z) => {
    m.tube([x, y, z - .3], [x, y, z + 3], .5, .2, M('jpWoodDark'));
    for (const [a, b] of [[.5, .26], [-.42, -.2], [.1, -.5]]) m.tube([x, y, z], [x + a, y + b, z - .12], .22, .05, M('jpWoodDark'));
    m.tube([x, y, z + 1.14], [x, y, z + 1.3], .54, .52, M('ropeWhite'));
    for (let k = 0; k < 5; k++) { const a = .5 + k * .5; m.box(x + Math.cos(a) * .52 - .05, y + Math.sin(a) * .52 - .05, z + .8, x + Math.cos(a) * .52 + .05, y + Math.sin(a) * .52 + .05, z + 1.14, M('paperSlip')); }
    [[1.9, 1.16, 1.5], [2.8, .96, 1.34], [3.6, .7, 1.16], [4.3, .44, .96]].forEach(([up, w, tall], k) => m.tube([x, y, z + up], [x, y, z + up + tall], w, 0, M(k % 2 ? 'cedarLight' : 'cedar')));
  };
  footprints.ropeTree = () => [[-.5, -.4, .5, .4]];
  Models.fortuneStall = (m, M, x, y, z) => {
    home(m, M, { x, y, z, w: 2.6, d: 1.8, h: .86, rise: .6, ridge: 'x', roof: 'roofGreen', roofB: 'roofGreenB', wall: 'jpPlaster', post: 'vermilion', noren: 'clothRed', doorX: 0 });
    m.box(x - 1.3, y + .02, z + .4, x + 1.3, y + .34, z + .46, M('jpWoodPale'));
    for (const s of [-.8, .8]) m.tube([x + s, y + .2, z + .46], [x + s, y + .2, z + .66], .08, .08, M('stoneLight'));
  };
  footprints.fortuneStall = () => [[-1.3, -1.8, 1.3, .34]];
  // a rack of fortune slips, tied on to leave the bad luck behind. There's a lot of it
  Models.fortuneSlips = (m, M, x, y, z) => {
    for (const s of [-1, 1]) m.tube([x + s * .9, y, z], [x + s * .9, y, z + 1.1], .035, .03, M('jpWoodDark'));
    for (const lev of [.5, .8, 1.06]) {
      m.tube([x - .9, y, z + lev], [x + .9, y, z + lev], .012, .012, M('jpWoodDark'));
      for (let k = 0; k < 8; k++) m.box(x - .8 + k * .23 - .04, y - .012, z + lev - .15, x - .8 + k * .23 + .04, y + .012, z + lev, M('paperSlip'));
    }
  };
  footprints.fortuneSlips = () => [[-.94, -.06, .94, .06]];
  Models.emaRack = (m, M, x, y, z) => {
    for (const s of [-1, 1]) m.tube([x + s * 1, y, z], [x + s * 1, y, z + 1.3], .05, .04, M('jpWoodDark'));
    m.face([[x - 1.2, y - .3, z + 1.26], [x + 1.2, y - .3, z + 1.26], [x + 1.2, y, z + 1.46], [x - 1.2, y, z + 1.46]], M('roofGreen'), { from: [x, y, z] });
    m.face([[x - 1.2, y + .3, z + 1.26], [x + 1.2, y + .3, z + 1.26], [x + 1.2, y, z + 1.46], [x - 1.2, y, z + 1.46]], M('roofGreenB'), { from: [x, y, z] });
    for (const lev of [.5, .9]) {
      m.box(x - 1, y - .02, z + lev + .14, x + 1, y + .02, z + lev + .18, M('jpWoodDark'));
      for (let k = 0; k < 7; k++) m.box(x - .86 + k * .29 - .1, y - .02, z + lev - .02, x - .86 + k * .29 + .1, y + .03, z + lev + .14, M(hash2(k, lev) > .5 ? 'jpWoodPale' : 'shogiWood'));
    }
  };
  footprints.emaRack = () => [[-1.06, -.08, 1.06, .08]];
  /* ---------- Hanarejima ---------- */
  Models.pavilion = (m, M, x, y, z) => {
    const w = 4.4, d = 3.4, cy = y - d / 2, P = M('jpWoodDark');
    m.box(x - w / 2 - .14, cy - d / 2 - .14, z - .3, x + w / 2 + .14, cy + d / 2 + .14, z + .1, M('stoneFoot'));
    m.box(x - w / 2, cy - d / 2, z + .1, x + w / 2, cy + d / 2, z + .14, M('jpWoodPale'));
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.tube([x + a * w / 2, cy + b * d / 2, z + .1], [x + a * w / 2, cy + b * d / 2, z + 1.66], .08, .07, P);
    hipGable(m, M, { x, cy, z: z + 1.66, hx: w / 2, hy: d / 2, rise: 1.15, over: .42, ridge: 'x', a: 'thatch', b: 'thatchDark', wall: 'jpWoodDark', cap: 'thatchDark' });
  };
  footprints.pavilion = () => [[-2.3, -3.5, -2.1, -3.3], [2.1, -3.5, 2.3, -3.3], [-2.3, -.1, -2.1, .1], [2.1, -.1, 2.3, .1]];
  // a low table and two stools, out in the open where everyone can see
  Models.shogiBench = (m, M, x, y, z) => {
    m.box(x - .56, y - .42, z + .46, x + .56, y + .42, z + .54, M('jpWood'));
    m.tube([x, y, z], [x, y, z + .46], .09, .09, M('jpWoodDark'));
    for (const s of [-1, 1]) m.box(x + s * 1.3 - .24, y - .24, z, x + s * 1.3 + .24, y + .24, z + .3, M('jpWoodDark'));
  };
  footprints.shogiBench = () => [[-.56, -.42, .56, .42]];
  const shogi = (m, M, x, y, z, s = 1) => {
    m.box(x - .3 * s, y - .32 * s, z, x + .3 * s, y + .32 * s, z + .06, M('shogiWood'));
    for (let k = -2; k <= 2; k++) { m.box(x - .28 * s, y + k * .12 * s - .006, z + .06, x + .28 * s, y + k * .12 * s + .006, z + .065, M('jpWoodDark')); m.box(x + k * .11 * s - .006, y - .3 * s, z + .06, x + k * .11 * s + .006, y + .3 * s, z + .065, M('jpWoodDark')); }
    for (const [a, b] of [[-.16, -.22], [.05, -.22], [.2, -.1], [-.05, .1], [.16, .22], [-.18, .2]]) m.box(x + a * s - .03, y + b * s - .03, z + .06, x + a * s + .03, y + b * s + .03, z + .11, M('shogiPiece'));
  };
  // the board on Kichi's table, in front of the hall
  Models.shogiTable = (m, M, x, y, z) => {
    m.box(x - .42, y - .42, z + .44, x + .42, y + .42, z + .5, M('jpWoodDark'));
    for (const a of [-.34, .34]) for (const b of [-.34, .34]) m.box(x + a - .03, y + b - .03, z, x + a + .03, y + b + .03, z + .44, M('jpWoodDark'));
    shogi(m, M, x, y, z + .5);
  };
  footprints.shogiTable = () => [[-.44, -.44, .44, .44]];
  // two boards side by side, on the pavilion's table. They don't match
  Models.shogiBoards = (m, M, x, y, z) => {
    shogi(m, M, x - .26, y, z + .54, .72);
    shogi(m, M, x + .26, y + .02, z + .54, .72);
    m.box(x + .26 - .03, y - .1, z + .6, x + .26 + .03, y - .04, z + .65, M('syrupRed'));
  };
  footprints.shogiBoards = () => [];
  // Old Tetsu's tractor, on the Inari bridge, where it stopped three years ago. One wheel's off, and there's grass in the bonnet
  Models.brokenTractor = (m, M, x, y, z) => {
    const R = M('roofRedB'), K = M('tyre'), C = M('stone'), r = .5;
    m.box(x - .34, y - .9, z + .34, x + .34, y + .5, z + .9, R);
    m.box(x - .28, y + .1, z + .9, x + .28, y + .56, z + 1.5, M('glass'));
    m.box(x - .32, y + .08, z + 1.5, x + .32, y + .6, z + 1.56, R);
    m.tube([x, y - .55, z + .9], [x, y - .55, z + 1.5], .05, .05, K);
    for (const s of [-1, 1]) { m.tube([x + s * .38, y + .44, z + r], [x + s * .56, y + .44, z + r], r, r, K); m.tube([x + s * .38, y + .44, z + r], [x + s * .57, y + .44, z + r], r * .45, r * .45, M('gold')); }
    m.tube([x + .32, y - .74, z + .24], [x + .46, y - .74, z + .24], .24, .24, K);
    m.tube([x - .85, y - .9, z + .12], [x - .85, y - .9, z + .26], .26, .26, K);
    m.tube([x - .85, y - .9, z + .12], [x - .85, y - .9, z + .27], .11, .11, C);
    m.face([[x - .34, y - .9, z + .9], [x + .34, y - .9, z + .9], [x + .34, y - .5, z + 1.24], [x - .34, y - .5, z + 1.24]], R, { from: [x, y, z] });
    for (const [a, b, c] of [[-.2, -.7, .2], [.14, -.6, .24], [-.05, -.82, .18]]) m.ball([x + a, y + b, z + .92], c, M('bambooLeaf'), { lump: .5, seed: a * 9 });
    m.tube([x - .7, y + 1.1, z], [x - .7, y + 1.1, z + 1], .03, .03, M('jpWoodDark'));
    m.box(x - 1.1, y + 1.08, z + .74, x - .3, y + 1.12, z + 1.14, M('jpWoodPale'));
    m.box(x - 1, y + 1.12, z + .92, x - .4, y + 1.13, z + .98, M('jpWoodDark'));
  };
  footprints.brokenTractor = () => [[-.8, -2.1, .8, 2.1]];
  // the Akabashi Bridge, closed for repainting these three years: scaffolding across it, pots of the little red that was left, and a board saying so
  Models.wetPaint = (m, M, x, y, z) => {
    const P = M('jpWoodPale'), D = M('jpWoodDark'), h = 3.1, w = 1.9;
    for (const a of [-.9, .9]) for (const b of [-w, w]) m.tube([x + a, y + b, z], [x + a, y + b, z + h], .05, .05, P);
    for (const lev of [1, 2.05, h]) {
      for (const b of [-w, w]) m.tube([x - .9, y + b, z + lev], [x + .9, y + b, z + lev], .035, .035, D);
      for (const a of [-.9, .9]) m.tube([x + a, y - w, z + lev], [x + a, y + w, z + lev], .035, .035, D);
      if (lev < h) m.box(x - .8, y - w, z + lev + .04, x + .8, y + w, z + lev + .09, P);
    }
    for (const a of [-.9, .9]) m.tube([x + a, y - w, z + .1], [x + a, y + w, z + 1], .03, .03, D);
    for (const [a, b, up] of [[-.4, -1.2, 0], [.2, -.8, 0], [.5, .9, 0], [-.3, 1.3, 0], [.1, .2, 1.09], [-.5, -.5, 2.14]]) {
      m.tube([x + a, y + b, z + up], [x + a, y + b, z + up + .24], .1, .11, M('stone'));
      m.tube([x + a, y + b, z + up + .22], [x + a, y + b, z + up + .25], .09, .09, M('vermilion'));
    }
    const n = 8;
    for (let k = 0; k < n; k++) m.tube([x + 1.05, y - w + k / n * w * 2, z + .62], [x + 1.05, y - w + (k + 1) / n * w * 2, z + .62], .06, .06, M(k % 2 ? 'barrierWhite' : 'barrierRed'), { sides: 4, caps: false });
    m.box(x + 1.1, y - .7, z + .84, x + 1.14, y + .7, z + 1.4, M('jpPaper'));
    m.box(x + 1.14, y - .5, z + 1.2, x + 1.15, y + .5, z + 1.28, M('vermilion'));
    m.box(x + 1.14, y - .4, z + .98, x + 1.15, y + .4, z + 1.06, M('vermilion'));
  };
  footprints.wetPaint = () => [[-.8, -2.3, .8, 2.3]];
  // what vermilion paint looks like, riding on the rack
  Models.paintLoad = (m, M, x, y, z) => {
    for (const [a, b] of [[-.2, -.14], [.2, -.14], [0, .16]]) {
      m.tube([x + a, y + b, z - .16], [x + a, y + b, z + .14], .16, .17, M('stone'));
      m.tube([x + a, y + b, z + .12], [x + a, y + b, z + .15], .14, .14, M('vermilion'));
    }
  };
  // what stops you riding off the end of a bridge that isn't there any more. ux, uy: the way it spans
  Models.roadBarrier = (m, M, x, y, z, o = {}) => {
    const ux = o.ux === undefined ? 1 : o.ux, uy = o.uy || 0, w = o.w || 1.3, at = (q, up) => [x + ux * q, y + uy * q, z + up];
    for (const s of [-1, 1]) m.tube(at(s * w, 0), at(s * w, .92), .05, .05, M('kuraBlack'));
    const n = 7;
    for (const lev of [.72, .34]) for (let k = 0; k < n; k++) {
      const a = -w + k / n * w * 2, b = -w + (k + 1) / n * w * 2;
      m.tube(at(a, lev), at(b, lev), .07, .07, M(k % 2 ? 'barrierWhite' : 'barrierRed'), { sides: 4, caps: false });
    }
    m.ball(at(-w, .96), .07, M('lanternRed'));
    m.ball(at(w, .96), .07, M('lanternRed'));
  };
  footprints.roadBarrier = () => [];
  // a white board edged in red, on two legs, saying the road's shut: three red words. at(q, f, up): a point across the road (q), out in front
  // of the board (f) and up from the road. fx, fy: the way it faces
  const shutBoard = (m, M, at, fx, fy) => {
    const face = (q0, q1, z0, z1, mat, f) => m.face([at(q0, f, z0), at(q1, f, z0), at(q1, f, z1), at(q0, f, z1)], mat, { normal: [fx, fy, 0] });
    for (const s of [-1, 1]) m.tube(at(s * .42, -.04, 0), at(s * .42, -.04, .62), .03, .03, M('kuraBlack'));
    face(-.55, .55, .58, 1.28, M('jpPaper'), 0);
    for (const [q0, q1, z0, z1] of [[-.55, .55, 1.2, 1.28], [-.55, .55, .58, .66], [-.55, -.47, .58, 1.28], [.47, .55, .58, 1.28]]) face(q0, q1, z0, z1, M('barrierRed'), .01);
    for (const q of [-.3, 0, .3]) face(q - .09, q + .09, .76, 1.1, M('barrierRed'), .01);
  };
  // the new expressway, shut at the start of its bridge: the road crew open it when they've finished the Akabashi Bridge, and they can't finish
  // that till their red comes. Striped barriers right across all four lanes, cones in a row in front, and the board. fx, fy: the way it faces,
  // towards whoever's coming. w: how far it reaches each side of the middle
  Models.laneClosed = (m, M, x, y, z, o = {}) => {
    const fx = o.fx, fy = o.fy, ux = -fy, uy = fx, w = o.w || 2.6, at = (q, f, up) => [x + ux * q + fx * f, y + uy * q + fy * f, z + up];
    for (const s of [-1, 1]) Models.roadBarrier(m, M, x + ux * s * w / 2, y + uy * s * w / 2, z, { ux, uy, w: w / 2 - .03 });
    for (let k = 0; k < 6; k++) {
      const [cx, cy] = at(-w + .3 + k * (w * 2 - .6) / 5, .9, 0);
      m.box(cx - .15, cy - .15, z, cx + .15, cy + .15, z + .05, M('kuraBlack'));
      m.tube([cx, cy, z + .05], [cx, cy, z + .6], .13, .025, M('coneOrange'));
      m.tube([cx, cy, z + .27], [cx, cy, z + .37], .1, .082, M('barrierWhite'));
    }
    shutBoard(m, M, (q, f, up) => at(q, f + .42, up), fx, fy);
  };
  // the barrier, the cones and the board: nobody gets past, even round the ends
  footprints.laneClosed = (o = {}) => {
    const fx = o.fx, fy = o.fy, ux = -fy, uy = fx, w = o.w || 2.6, list = [];
    for (let q = -w - .3; q <= w + .31; q += .5) {
      const xs = [], ys = [];
      for (const [a, f] of [[q - .3, -.3], [q + .3, -.3], [q - .3, 1.1], [q + .3, 1.1]]) { xs.push(ux * a + fx * f); ys.push(uy * a + fy * f); }
      list.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    }
    return list;
  };
  // the same board on its own, by the road, where the expressway leaves the south road
  Models.shutSign = (m, M, x, y, z, o = {}) => shutBoard(m, M, (q, f, up) => [x - o.fy * q + o.fx * f, y + o.fx * q + o.fy * f, z + up], o.fx, o.fy);
  footprints.shutSign = () => [];
  /* ---------- Old Town and the harbour ---------- */
  Object.assign(paints, {
    inkBlue: [44, 58, 96], inkPale: [150, 164, 196], tubWood: [150, 108, 70], fishBack: [92, 130, 170], fishBelly: [226, 232, 238], ferryHull: [40, 66, 112], ferryWhite: [244, 242, 232], ferryRed: [214, 62, 50], curtainWhite: [248, 244, 234], curtainRed: [216, 56, 48],
  });
  Object.assign(MANIFEST.people, {
    kuro: { skin: [226, 190, 160], coat: [58, 66, 100], legs: [44, 50, 74], hat: 'bun', hatColor: [40, 36, 44], hands: [44, 58, 96], scale: .9 },
    akari: { skin: [240, 200, 170], coat: [226, 92, 62], legs: [84, 72, 90], hat: 'band', hatColor: [250, 240, 216], hair: [38, 30, 34], scale: .92 },
    goro: { skin: [226, 176, 136], coat: [246, 240, 228], legs: [64, 64, 80], hat: 'band', hatColor: [66, 84, 130], hair: [40, 34, 36], apron: true, scale: 1.12 },
    uo: { skin: [230, 184, 148], coat: [70, 120, 160], legs: [52, 62, 84], hat: 'scarf', hatColor: [236, 92, 70], apron: true, scale: 1.04 },
    nagi: { skin: [214, 164, 128], coat: [40, 58, 104], legs: [40, 48, 80], hat: 'cap', hatColor: [246, 244, 236], beard: [236, 234, 228] },
    // the same Captain Nagi, at Hibari Port in the first chapter (prompt 22)
    nagiPort: { skin: [214, 164, 128], coat: [40, 58, 104], legs: [40, 48, 80], hat: 'cap', hatColor: [246, 244, 236], beard: [236, 234, 228] },
    tono: { skin: [228, 190, 160], coat: [70, 74, 92], legs: [116, 116, 130], hat: 'bun', hatColor: [204, 204, 208] },
  });
  MANIFEST.people.genzo.hands = [44, 58, 96];
  // Kuro's shop: bottles in the window, brushes hanging up to dry, and an indigo cloth at the door
  Models.inkShop = (m, M, x, y, z) => {
    home(m, M, { x, y, z, w: 5, d: 3.6, h: 1.06, rise: .9, ridge: 'x', roof: 'tileSlate', roofB: 'tileSlateB', wall: 'jpPlasterDim', post: 'jpWoodDark', noren: 'inkBlue', doorX: -1.4, plain: true });
    m.box(x - .6, y + .012, z + .3, x + 2.2, y + .03, z + .92, M('glassLit'));
    m.box(x - .64, y + .012, z + .08, x + 2.24, y + .08, z + .3, M('jpWoodDark'));
    for (let k = 0; k < 7; k++) { m.tube([x - .4 + k * .4, y + .05, z + .3], [x - .4 + k * .4, y + .05, z + (k % 2 ? .54 : .62)], .05, .03, M('inkBlue')); m.ball([x - .4 + k * .4, y + .05, z + (k % 2 ? .56 : .64)], .025, M('kuraBlack')); }
    for (let k = 0; k < 8; k++) { m.tube([x - 2 + k * .56, y + .24, z + 1.14], [x - 2 + k * .56, y + .24, z + .86], .012, .012, M('jpWoodPale')); m.tube([x - 2 + k * .56, y + .24, z + .86], [x - 2 + k * .56, y + .24, z + .72], .03, .004, M('kuraBlack')); }
    m.tube([x + 2.86, y + .3, z], [x + 2.86, y + .3, z + 2], .04, .04, M('jpWoodDark'));
    m.box(x + 2.66, y + .27, z + 1.1, x + 3.06, y + .33, z + 1.9, M('inkBlue'));
    m.box(x + 2.76, y + .33, z + 1.3, x + 2.96, y + .34, z + 1.7, M('jpPaper'));
  };
  footprints.inkShop = () => [[-2.5, -3.6, 2.5, .1], [2.8, .24, 2.92, .36]];
  // Akari's workshop, with lanterns in the window whether anybody wants them or not
  Models.lanternShop = (m, M, x, y, z) => {
    home(m, M, { x, y, z, w: 5.6, d: 3.6, h: 1.1, rise: .9, ridge: 'x', roof: 'tileBlue', roofB: 'tileBlueB', wall: 'jpPlaster', post: 'jpWood', noren: 'clothRed', doorX: 1.7, plain: true });
    m.box(x - 2.5, y + .012, z + .28, x + 1.1, y + .03, z + .98, M('jpPaper'));
    for (let k = 0; k < 7; k++) m.ball([x - 2.2 + k * .52, y + .1, z + .68], .15, M(k % 3 === 1 ? 'lanternGold' : k % 3 ? 'lanternPale' : 'lanternRed'), { squash: [1, 1, 1.25] });
  };
  footprints.lanternShop = () => [[-2.8, -3.6, 2.8, .1]];
  // a rack of lanterns out in the street, drying. They glow after dark like any others
  Models.lanternRack = (m, M, x, y, z, o = {}) => {
    const w = o.w || 1.8;
    for (const s of [-1, 1]) m.tube([x + s * w, y, z], [x + s * w, y, z + 1.5], .04, .035, M('jpWoodDark'));
    for (const lev of [1.46, .92]) {
      m.tube([x - w, y, z + lev], [x + w, y, z + lev], .018, .018, M('jpWoodDark'));
      for (let k = 0; k < Math.round(w * 3); k++) m.ball([x - w + .24 + k * .34, y, z + lev - .2], .13, M(k % 3 === 1 ? 'lanternGold' : k % 3 ? 'lanternPale' : 'lanternRed'), { squash: [1, 1, 1.25] });
    }
  };
  footprints.lanternRack = o => [[-(o.w || 1.8) - .06, -.06, -(o.w || 1.8) + .06, .06], [(o.w || 1.8) - .06, -.06, (o.w || 1.8) + .06, .06]];
  // Goro's cart, with the big pot on it
  Models.noodleStall = (m, M, x, y, z) => {
    Models.stall(m, M, x, y, z, 'awningRed');
    m.tube([x - .34, y + .02, z + .64], [x - .34, y + .02, z + .96], .22, .24, M('kuraBlack'));
    m.tube([x - .34, y + .02, z + .95], [x - .34, y + .02, z + .97], .2, .2, M('jpPaper'));
    for (let k = 0; k < 3; k++) m.box(x + .1 + k * .2, y + .36, z + .84 - k * .02, x + .24 + k * .2, y + .46, z + 1.1, M(k % 2 ? 'curtainWhite' : 'inkBlue'));
    for (const a of [-.6, .6]) m.tube([x + a, y + .9, z], [x + a, y + .9, z + .32], .14, .13, M('jpWoodDark'));
  };
  footprints.noodleStall = () => [[-.8, -.46, .8, .46]];
  // Madam Uo's stall, and the tub of fish on ice in front of it
  Models.fishStall = (m, M, x, y, z) => {
    Models.stall(m, M, x, y, z, 'awningBlue');
    m.tube([x + 1.2, y + .2, z], [x + 1.2, y + .2, z + .42], .34, .38, M('tubWood'));
    m.ball([x + 1.2, y + .2, z + .42], .34, M('iceWhite'), { squash: [1, 1, .36], lump: .4, seed: 4 });
    for (const [a, b] of [[-.12, 0], [.12, .12], [.04, -.14]]) { m.ball([x + 1.2 + a, y + .2 + b, z + .54], .12, M('fishBack'), { squash: [1.5, .6, .5] }); m.ball([x + 1.2 + a, y + .2 + b, z + .51], .1, M('fishBelly'), { squash: [1.5, .6, .4] }); }
  };
  footprints.fishStall = () => [[-.8, -.46, 1.6, .6]];
  // the castle's front gate, shut by order of the Lord
  Models.castleDoors = (m, M, x, y, z, o = {}) => {
    const w = (o.wide || 7) / 2, W = M('jpWoodDark'), D = M('kuraBlack');
    for (const s of [-1, 1]) {
      m.box(x + s * .02, y - .1, z - .2, x + s * w, y + .1, z + 2.4, W);
      for (const lev of [.3, 1.1, 1.9]) m.box(x + s * .1, y + .1, z + lev, x + s * (w - .1), y + .13, z + lev + .1, D);
      m.ball([x + s * .3, y + .14, z + 1.2], .09, M('gold'));
    }
  };
  footprints.castleDoors = o => [[-(o.wide || 7) / 2, -.3, (o.wide || 7) / 2, .3]];
  // His Lordship's table, with his fish on it, and in time a chair
  Models.lordTable = (m, M, x, y, z) => {
    m.box(x - .7, y - .34, z + .5, x + .7, y + .34, z + .56, M('jpWoodDark'));
    for (const a of [-.62, .62]) for (const b of [-.28, .28]) m.box(x + a - .03, y + b - .03, z, x + a + .03, y + b + .03, z + .5, M('jpWoodDark'));
    m.tube([x, y, z + .56], [x, y, z + .59], .22, .24, M('iceWhite'));
    m.ball([x, y, z + .63], .15, M('fishBack'), { squash: [1.5, .6, .5] });
  };
  footprints.lordTable = () => [[-.7, -.34, .7, .34]];
  Models.lordChair = (m, M, x, y, z) => {
    m.box(x - .28, y - .28, z + .32, x + .28, y + .28, z + .4, M('curtainRed'));
    m.box(x - .28, y - .32, z + .32, x + .28, y - .26, z + 1.1, M('jpWoodDark'));
    for (const a of [-.24, .24]) for (const b of [-.24, .24]) m.box(x + a - .03, y + b - .03, z, x + a + .03, y + b + .03, z + .32, M('jpWoodDark'));
  };
  footprints.lordChair = () => [[-.3, -.32, .3, .3]];
  /* ---------- the festival tower, going up a bit at a time ---------- */
  Models.yaguraFrame = (m, M, x, y, z) => {
    const w = 1.7, h = 2.5, P = M('jpWoodPale'), D = M('jpWood');
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.tube([x + a * w, y + b * w, z], [x + a * w * .9, y + b * w * .9, z + h + 1.5], .1, .08, P);
    for (const lev of [.9, h]) {
      const k = lev === h ? .94 : .97;
      for (const a of [-1, 1]) { m.tube([x - w * k, y + a * w * k, z + lev], [x + w * k, y + a * w * k, z + lev], .06, .06, D); m.tube([x + a * w * k, y - w * k, z + lev], [x + a * w * k, y + w * k, z + lev], .06, .06, D); }
    }
    for (const a of [-1, 1]) { m.tube([x + a * w, y - w, z + .1], [x - a * w, y - w, z + .9], .04, .04, D); m.tube([x + a * w, y + w, z + .1], [x - a * w, y + w, z + .9], .04, .04, D); }
    for (let k = 0; k < 7; k++) m.box(x - .5, y + w + .06 - k * .1, z + .3 + k * .32, x + .5, y + w + .16 - k * .1, z + .36 + k * .32, D);
  };
  footprints.yaguraFrame = () => [[-1.8, -1.8, 1.8, 1.8]];
  Models.yaguraDeck = (m, M, x, y, z) => {
    const w = 1.76, top = 2.5;
    m.box(x - w, y - w, z + top, x + w, y + w, z + top + .1, M('jpWoodPale'));
    for (const a of [-1, 1]) {
      m.tube([x - w, y + a * w, z + top + .56], [x + w, y + a * w, z + top + .56], .04, .04, M('vermilion'));
      m.tube([x + a * w, y - w, z + top + .56], [x + a * w, y + w, z + top + .56], .04, .04, M('vermilion'));
    }
    // red and white cloth all the way round the bottom
    const n = 10;
    for (let k = 0; k < n; k++) {
      const a = -w + k / n * w * 2, b = -w + (k + 1) / n * w * 2, c = M(k % 2 ? 'curtainWhite' : 'curtainRed');
      if (k < 3 || k > 6) m.box(x + a, y + w - .03, z + .02, x + b, y + w + .03, z + top - .02, c);
      m.box(x + a, y - w - .03, z + .02, x + b, y - w + .03, z + top - .02, c);
      m.box(x - w - .03, y + a, z + .02, x - w + .03, y + b, z + top - .02, c);
      m.box(x + w - .03, y + a, z + .02, x + w + .03, y + b, z + top - .02, c);
    }
  };
  footprints.yaguraDeck = () => [];
  Models.yaguraTop = (m, M, x, y, z) => {
    const w = 1.6, top = 2.6;
    // a great drum on its stand, and lanterns all round the rail
    m.tube([x - .55, y, z + top + .62], [x + .55, y, z + top + .62], .5, .5, M('jpWood'));
    for (const s of [-1, 1]) m.tube([x + s * .56, y, z + top + .62], [x + s * .6, y, z + top + .62], .54, .54, M('curtainWhite'));
    m.box(x - .5, y - .3, z + top, x + .5, y + .3, z + top + .2, M('jpWoodDark'));
    for (let k = 0; k < 8; k++) {
      const q = -w + k / 7 * w * 2;
      for (const a of [-1, 1]) { m.ball([x + q, y + a * (w + .16), z + top + .28], .13, M(k % 2 ? 'lanternGold' : 'lanternRed'), { squash: [1, 1, 1.25] }); m.ball([x + a * (w + .16), y + q, z + top + .28], .13, M(k % 2 ? 'lanternRed' : 'lanternGold'), { squash: [1, 1, 1.25] }); }
    }
  };
  footprints.yaguraTop = () => [];
  // a line of lanterns from the top of the tower down to a pole. o.to: where the pole is
  Models.festivalLine = (m, M, x, y, z, o) => {
    const [x1, y1] = o.to, top = z + 3.9, end = z + 2.7, n = 9, at = t => [lerp(x, x1, t), lerp(y, y1, t), lerp(top, end, t) - Math.sin(t * Math.PI) * .4];
    m.tube([x1, y1, z - .1], [x1, y1, end + .1], .05, .04, M('jpWoodDark'));
    for (let k = 0; k < n; k++) {
      m.tube(at(k / n), at((k + 1) / n), .016, .016, M('jpWoodDark'));
      if (k) { const p = at(k / n); m.ball([p[0], p[1], p[2] - .16], .13, M(k % 2 ? 'lanternRed' : 'lanternGold'), { squash: [1, 1, 1.25] }); }
    }
  };
  footprints.festivalLine = o => [[o.to[0] - o.x - .08, o.to[1] - o.y - .08, o.to[0] - o.x + .08, o.to[1] - o.y + .08]];
  // a ferry port's sign (prompt 15): a grey post with a board in the ferry's blue, and a white anchor on both faces. yaw: which way it faces, a
  // board that runs along x for 0, along y for about 1.57
  Models.portSign = (m, M, x, y, z, o = {}) => {
    const along = Math.abs(Math.sin(o.yaw || 0)) > .5, W = .5, T = .05, lo = 1.15, hi = 1.85, w = M('vWhite'), r = .03;
    m.tube([x, y, z], [x, y, z + hi + .06], .045, .04, M('vGrey'));
    if (along) m.box(x - T, y - W, z + lo, x + T, y + W, z + hi, M('ferryHull')); else m.box(x - W, y - T, z + lo, x + W, y + T, z + hi, M('ferryHull'));
    // the anchor: a ring at the top, the shank, the stock across it, and the arms curving up either side at the bottom
    for (const side of [-1, 1]) {
      const P = (a, h) => (along ? [x + side * (T + .015), y + a, z + h] : [x + a, y + side * (T + .015), z + h]);
      m.ball(P(0, 1.74), .05, w);
      m.tube(P(0, 1.68), P(0, 1.3), r, r, w);
      m.tube(P(-.13, 1.6), P(.13, 1.6), r, r, w);
      for (const k of [-1, 1]) { m.tube(P(k * .2, 1.44), P(k * .11, 1.32), r, r, w); m.tube(P(k * .11, 1.32), P(0, 1.28), r, r, w); }
    }
  };
  // the ferry. A real boat, with a funnel, and room for everyone who won't sit next to each other. Since prompt 20 it's two pieces, so that you
  // on the foredeck are hidden by the cabin when it's nearer than you, and drawn over it when you're nearer: the hull with its deck, and the
  // cabin with all that stands on it, made round its own middle (FERRY_CABIN units back from the hull's), and put there when it's posed. The
  // deck is flat now (it rose to the bow, and that came out as stacked layers from the side), and the cabin's shorter, so a vehicle fits on
  // the foredeck of the smaller boat
  const FERRY_CABIN = -1;
  Models.ferryCabin = FERRY_CABIN;
  Models.ferryHull = (m, M) => {
    const from = [0, 0, .3], rim = [[4.1, 0, 1.3], [2.5, 1.34, 1.12], [-3.3, 1.34, 1.12], [-3.8, 0, 1.12], [-3.3, -1.34, 1.12], [2.5, -1.34, 1.12]], low = p => [p[0] * .86, p[1] * .7, -.3], mid = p => [p[0], p[1], p[2] - .46], next = k => rim[(k + 1) % rim.length];
    m.face(rim.map(p => [p[0], p[1], .96]), M('jpWoodPale'), { normal: [0, 0, 1] });
    // solid below the deck, so nothing shows through from inside
    m.box(-3.1, -1.12, -.2, 2.4, 1.12, .9, M('ferryWhite'));
    rim.forEach((p, k) => {
      const q = next(k);
      m.face([mid(p), mid(q), low(q), low(p)], M('ferryHull'), { from });
      m.face([p, q, mid(q), mid(p)], M('ferryWhite'), { from });
      m.tube([mid(p)[0], mid(p)[1], mid(p)[2]], [mid(q)[0], mid(q)[1], mid(q)[2]], .05, .05, M('ferryRed'), { sides: 4 });
      m.tube([p[0], p[1], p[2] + .03], [q[0], q[1], q[2] + .03], .05, .05, M('jpWoodDark'), { sides: 4 });
    });
  };
  Models.ferryTop = (m, M) => {
    const X = x => x - FERRY_CABIN;
    m.box(X(-2.6), -.96, .9, X(.6), .96, 1.96, M('ferryWhite'));
    m.box(X(-2.76), -1.1, 1.96, X(.76), 1.1, 2.06, M('ferryRed'));
    for (const y of [-.97, .97]) for (let k = 0; k < 5; k++) m.box(X(-2.4 + k * .62), y - .012, 1.36, X(-2.06 + k * .62), y + .012, 1.72, M('glass'));
    m.box(X(.61), -.6, 1.36, X(.62), .6, 1.74, M('glass'));
    m.box(X(-.4), -.6, 2.06, X(.5), .6, 2.62, M('ferryWhite'));
    m.box(X(-.5), -.7, 2.62, X(.6), .7, 2.7, M('ferryHull'));
    m.box(X(.5), -.5, 2.24, X(.51), .5, 2.52, M('glass'));
    m.tube([X(-1.6), 0, 2.06], [X(-1.6), 0, 3], .28, .24, M('ferryRed'));
    m.tube([X(-1.6), 0, 2.86], [X(-1.6), 0, 3.04], .25, .25, M('kuraBlack'));
    m.tube([X(-2.5), 0, 2.06], [X(-2.5), 0, 2.9], .03, .03, M('jpWoodDark'));
    m.ball([X(-2.5), 0, 2.92], .06, M('flagRed'));
  };
  // bales of lantern paper, riding on the rack
  Models.paperLoad = (m, M, x, y, z) => {
    m.box(x - .34, y - .24, z - .18, x + .34, y + .24, z + .2, M('curtainWhite'));
    for (const a of [-.2, .2]) m.box(x + a - .02, y - .25, z - .19, x + a + .02, y + .25, z + .21, M('jpWoodPale'));
  };
  // a page in the wind, somewhere it shouldn't be. Lines of blue-black all over it
  Models.lostPage = (m, M) => {
    m.box(-.26, -.34, 0, .26, .34, .02, M('paperSlip'));
    for (let k = 0; k < 5; k++) m.box(-.2, -.26 + k * .12, .02, .2 - (k % 2) * .1, -.23 + k * .12, .03, M('inkBlue'));
  };
  /* ---------- the isles ---------- */
  Object.assign(MANIFEST.people, {
    sato: { skin: [226, 188, 158], coat: [92, 86, 76], legs: [70, 66, 62], hat: 'cap', hatColor: [60, 56, 52], beard: [230, 228, 222] },
    momo: { skin: [238, 200, 176], coat: [226, 150, 176], legs: [120, 84, 110], hat: 'bun', hatColor: [224, 224, 228], scale: .88 },
    shio: { skin: [206, 158, 122], coat: [64, 96, 120], legs: [60, 70, 84], hat: 'band', hatColor: [240, 236, 224], beard: [214, 212, 206] },
    ebi: { skin: [212, 162, 124], coat: [190, 92, 62], legs: [64, 72, 90], hat: 'cap', hatColor: [66, 92, 130] },
    nami: { skin: [236, 196, 164], coat: [250, 214, 96], legs: [70, 120, 160], hat: 'none', hair: [40, 32, 36], scale: .7 },
    teru: { skin: [232, 192, 160], coat: [240, 232, 214], legs: [60, 72, 110], hat: 'cap', hatColor: [40, 58, 104], scale: .94 },
  });
  // Mr Sato's picnic: mats right across the bridge, sake, paper lanterns on poles, and nobody planning to move
  Models.picnicMats = (m, M, x, y, z, o = {}) => {
    const w = o.w || 1.5;
    for (let k = 0; k < 4; k++) { const a = -w + k * w / 2, b = a + w / 2; m.box(x + a, y - 1.3, z + .01, x + b - .03, y + 1.3, z + .05, M(k % 2 ? 'curtainRed' : 'curtainWhite')); }
    for (const [a, b] of [[-.8, -.6], [.5, .3], [-.2, .9], [.9, -.8]]) {
      m.box(x + a - .24, y + b - .18, z + .05, x + a + .24, y + b + .18, z + .22, M('jpWoodDark'));
      m.tube([x + a - .1, y + b, z + .22], [x + a - .1, y + b, z + .46], .06, .03, M('curtainWhite'));
      m.ball([x + a + .1, y + b, z + .26], .06, M('jpPaper'), { squash: [1, 1, .6] });
    }
    for (const a of [-w - .05, w + .05]) for (const b of [-1, 1]) { m.tube([x + a, y + b, z], [x + a, y + b, z + 1.7], .03, .03, M('jpWoodDark')); m.ball([x + a, y + b, z + 1.56], .13, M('lanternRed'), { squash: [1, 1, 1.25] }); }
  };
  footprints.picnicMats = o => [[-(o.w || 1.5) - .2, -1.4, (o.w || 1.5) + .2, 1.4]];
  // the same picnic where it should have been all along
  Models.picnicTree = (m, M, x, y, z) => { Models.picnicMats(m, M, x, y, z, { w: 2 }); };
  footprints.picnicTree = () => [];
  // Ebi's boat, where the typhoon left it: right across the Lighthouse bridge, on its side
  Models.washedBoat = (m, M, x, y, z) => {
    const lean = .28, P = (a, b, c) => [x + b, y + a, z + c + b * lean];
    const rim = [[2.4, 0, 1.2], [1, .86, 1], [-2, .8, .96], [-2.2, 0, .98], [-2, -.8, .96], [1, -.86, 1]], low = p => [p[0] * .82, p[1] * .62, .04], mid = p => [p[0], p[1], p[2] - .34];
    const centre = P(0, 0, .5);
    m.face(rim.map(p => P(p[0], p[1], p[2] - .12)), M('boatWood'), { normal: [lean, 0, 1] });
    rim.forEach((p, k) => {
      const q = rim[(k + 1) % rim.length];
      m.face([P(...mid(p)), P(...mid(q)), P(...low(q)), P(...low(p))], M('hullBlue'), { from: centre });
      m.face([P(...p), P(...q), P(...mid(q)), P(...mid(p))], M('hullWhite'), { from: centre });
    });
    const a0 = P(-.9, -.5, .84), b0 = P(.4, .5, 1.8);
    m.box(Math.min(a0[0], b0[0]), Math.min(a0[1], b0[1]), a0[2], Math.max(a0[0], b0[0]), Math.max(a0[1], b0[1]), b0[2], M('hullWhite'));
    m.tube(P(-1.5, 0, .9), P(-1.6, 0, 3), .05, .04, M('woodDark'));
    for (let k = 0; k < 4; k++) m.ball(P(-1 + k * .8, -.9, .3), .14, M('clothGreen'), { squash: [1.2, 1, .5], lump: .5, seed: k });
  };
  footprints.washedBoat = () => [[-1.3, -2.4, 1.3, 2.4]];
  // Nami's bottles, lined up on the sand, waiting to go out again
  Models.bottleRow = (m, M, x, y, z) => {
    for (let k = 0; k < 9; k++) {
      const a = x - 1.2 + k * .3, b = y + (k % 2 ? .12 : -.1);
      m.tube([a, b, z], [a, b, z + .24], .06, .05, M(k % 3 ? 'citrusLeaf' : 'iceBlue'));
      m.tube([a, b, z + .24], [a, b, z + .36], .03, .02, M(k % 3 ? 'citrusLeaf' : 'iceBlue'));
      m.box(a - .012, b - .012, z + .36, a + .012, b + .012, z + .4, M('jpWoodPale'));
    }
  };
  footprints.bottleRow = () => [];
  // the boats back in the water, or at least a rack of fish on the way to being dried
  Models.fishRack = (m, M, x, y, z) => {
    for (const s of [-1, 1]) m.tube([x + s, y, z], [x + s, y, z + 1.3], .04, .035, M('jpWoodDark'));
    m.tube([x - 1, y, z + 1.26], [x + 1, y, z + 1.26], .02, .02, M('jpWoodDark'));
    for (let k = 0; k < 7; k++) { m.ball([x - .84 + k * .28, y, z + .96], .11, M('fishBack'), { squash: [.5, .3, 1.5] }); }
  };
  footprints.fishRack = () => [[-1.05, -.05, -.95, .05], [.95, -.05, 1.05, .05]];
  /* ---------- the White Hills: a drift, a plough, a great many cats, a potato cart and a hot bath ---------- */
  Object.assign(MANIFEST.people, {
    yuki: { skin: [232, 190, 156], coat: [236, 120, 50], legs: [58, 66, 90], hat: 'cap', hatColor: [240, 196, 70], hair: [52, 40, 40] },
    okami: { skin: [238, 204, 180], coat: [120, 70, 120], legs: [90, 56, 96], hat: 'bun', hatColor: [46, 40, 48], scale: .94 },
    sumi: { skin: [230, 186, 150], coat: [190, 92, 70], legs: [80, 70, 70], hat: 'scarf', hatColor: [240, 230, 210], apron: true, scale: .9 },
    tomo: { skin: [220, 176, 144], coat: [70, 96, 130], legs: [60, 60, 76], hat: 'hood', hatColor: [96, 120, 150], beard: [220, 218, 214] },
    kaze: { skin: [224, 180, 146], coat: [96, 110, 72], legs: [70, 76, 60], hat: 'cap', hatColor: [70, 84, 54], beard: [120, 110, 100] },
    mitsu: { skin: [236, 200, 172], coat: [150, 160, 176], legs: [96, 96, 110], hat: 'bun', hatColor: [196, 196, 204], scale: .86 },
    hinata: { skin: [232, 196, 168], coat: [246, 240, 228], legs: [200, 60, 48], hat: 'bun', hatColor: [208, 208, 216], scale: .92, broom: true },
    // prompt 19: Uki the fisher, Granny Ine, Kama the bathhouse keeper, and Ume the diver
    uki: { skin: [226, 184, 150], coat: [60, 112, 120], legs: [70, 70, 82], hat: 'straw', hatColor: [226, 200, 130], scale: .9 },
    ine: { skin: [232, 192, 162], coat: [150, 118, 78], legs: [96, 84, 70], hat: 'scarf', hatColor: [236, 214, 120], apron: true, scale: .86 },
    kama: { skin: [230, 184, 150], coat: [238, 238, 232], legs: [56, 62, 92], hat: 'cap', hatColor: [44, 62, 120], beard: [200, 196, 190] },
    ume: { skin: [214, 170, 132], coat: [244, 244, 240], legs: [236, 236, 232], hat: 'scarf', hatColor: [250, 250, 250], scale: .9 },
  });
  // a winter's snow, drifted across the bridge to the White Hills. ux, uy: which way is across the road
  Models.snowDrift = (m, M, x, y, z, o = {}) => {
    const S = M('snow'), D = M('snowShade'), ux = o.ux === undefined ? 0 : o.ux, uy = o.uy === undefined ? 1 : o.uy;
    [[-2.5, .1, .8, .1], [-1.5, -.3, 1.05, .35], [-.5, .25, 1.25, .5], [.6, -.2, 1.2, .45], [1.6, .3, 1, .3], [2.6, -.1, .78, .08], [-1, .8, .7, .05], [1, -.85, .7, .05], [.1, .95, .62, 0], [-1.9, -.85, .55, 0]].forEach(([a, b, r, up], k) => {
      m.ball([x + ux * a + uy * b, y + uy * a - ux * b, z + up], r, k % 3 === 2 ? D : S, { squash: [1.15, 1, .72], lump: .22, seed: k + 3, level: 2 });
    });
    // the barrier they put up, before it got buried
    const cx = x + uy * 1.9, cy = y - ux * 1.9, end = q => [cx + ux * q, cy + uy * q, z + .7];
    for (const q of [-1.5, 1.5]) m.tube([cx + ux * q, cy + uy * q, z], end(q), .04, .04, M('jpWoodDark'));
    for (let k = 0; k < 8; k++) m.tube(end(-1.5 + k * 3 / 8), end(-1.5 + (k + 1) * 3 / 8), .05, .05, M(k % 2 ? 'barrierWhite' : 'barrierRed'), { sides: 4, caps: false });
  };
  footprints.snowDrift = () => [[-2.2, -2.2, 2.2, 2.2]];
  Models.snowHeap = (m, M, x, y, z) => {
    for (const [a, b, r] of [[-.5, 0, .5], [.3, .2, .62], [.1, -.4, .4]]) m.ball([x + a, y + b, z + r * .3], r, M('snow'), { squash: [1.2, 1, .7], lump: .2, seed: a + 5, level: 1 });
  };
  footprints.snowHeap = () => [];
  // Yuki's plough, warm, and waiting to be asked
  Models.plough = (m, M, x, y, z, o = {}) => {
    const Y = M('ploughYellow', [238, 186, 58]), D = M('ploughDark', [176, 128, 40]), K = M('tyre'), s = o.face === 1 ? 1 : -1, X = (a, b) => [Math.min(x + s * a, x + s * b), Math.max(x + s * a, x + s * b)];
    let [a0, a1] = X(-1, .5);
    m.box(a0, y - .56, z + .34, a1, y + .56, z + .84, Y);
    [a0, a1] = X(-.1, .5);
    m.box(a0, y - .5, z + .84, a1, y + .5, z + 1.42, M('glass'));
    m.box(a0 - .03, y - .54, z + 1.42, a1 + .03, y + .54, z + 1.5, Y);
    [a0, a1] = X(-1, -.2);
    m.box(a0, y - .54, z + .84, a1, y + .54, z + 1.02, D);
    m.ball([x - s * .6, y, z + 1.08], .09, M('lanternGold'));
    // the blade, a big wedge in front
    m.face([[x + s * .62, y - .9, z + .1], [x + s * 1.2, y, z + .1], [x + s * 1.2, y, z + .86], [x + s * .62, y - .9, z + .7]], M('barrierRed'), { from: [x, y, z + .4] });
    m.face([[x + s * .62, y + .9, z + .1], [x + s * 1.2, y, z + .1], [x + s * 1.2, y, z + .86], [x + s * .62, y + .9, z + .7]], M('barrierRed'), { from: [x, y, z + .4] });
    for (const a of [-.7, .3]) for (const b of [-1, 1]) m.tube([x + s * a, y + b * .5, z + .28], [x + s * a, y + b * .62, z + .28], .28, .28, K, { sides: 10 });
    for (const [a, b, r] of [[1.3, -.5, .3], [1.34, .45, .34], [1.5, 0, .22]]) m.ball([x + s * a, y + b, z + .1], r, M('snow'), { squash: [1, 1, .6], level: 1 });
  };
  footprints.plough = () => [[-1.3, -.9, 1.3, .9]];
  // a cat, sitting, and looking at you
  const catAt = (m, M, x, y, z, paint, yaw = 0, k = 1.7) => {
    const C = M(paint), c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, h) => [x + (a * c - b * s) * k, y + (a * s + b * c) * k, z + h * k];
    m.ball(P(0, 0, .13), .14 * k, C, { squash: [1.2, .9, .85] });
    m.ball(P(.15, 0, .27), .1 * k, C);
    for (const q of [-1, 1]) m.tube(P(.15, q * .06, .33), P(.15, q * .07, .43), .03 * k, .005 * k, C);
    m.tube(P(-.16, 0, .08), P(-.26, .12, .3), .025 * k, .02 * k, C);
  };
  const CATS = [['catGinger', [226, 146, 70]], ['catBlack', [50, 46, 54]], ['catWhite', [240, 236, 226]], ['catGrey', [130, 130, 140]], ['catCream', [232, 208, 164]]];
  const catPaint = (M, k) => { const [name, rgb] = CATS[k % CATS.length]; M(name, rgb); return name; };
  // and round Mitsu's feet, once there's fish
  Models.catsAbout = (m, M, x, y, z, o = {}) => {
    const n = o.few ? 3 : 11;
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.283 + .4, r = .9 + CP.hash(k, 5) * 1.1, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      catAt(m, M, px, py, CP.Land.heightAt(px * CP.U, py * CP.U), catPaint(M, k), Math.atan2(y - py, x - px));
    }
    m.tube([x - .7, y + .4, z], [x - .7, y + .4, z + .1], .2, .2, M('stone'));
    if (!o.few) for (const k of [0, 1]) m.ball([x - .7 + k * .1, y + .4, z + .12], .07, M('fishBack'), { squash: [1.4, .6, .5] });
  };
  footprints.catsAbout = () => [];
  // Sumi's sweet potatoes: a handcart, a stone oven, and a smell you can follow from Yukimura
  Models.potatoCart = (m, M, x, y, z) => {
    const W = M('jpWood'), D = M('jpWoodDark');
    m.box(x - .9, y - .42, z + .36, x + .9, y + .42, z + .5, W);
    for (const s of [-1, 1]) m.tube([x - .2, y + s * .42, z + .3], [x - .2, y + s * .5, z + .3], .3, .3, D, { sides: 10 });
    m.tube([x + .86, y - .3, z + .46], [x + 1.3, y - .3, z + .2], .025, .025, D);
    m.tube([x + .86, y + .3, z + .46], [x + 1.3, y + .3, z + .2], .025, .025, D);
    m.box(x - .7, y - .32, z + .5, x + .2, y + .32, z + 1.02, M('stone'));
    m.box(x - .55, y + .31, z + .6, x + .05, y + .34, z + .86, M('flame'));
    m.tube([x - .45, y, z + 1.02], [x - .45, y, z + 1.56], .07, .06, M('tyre'));
    m.box(x + .28, y - .32, z + .5, x + .84, y + .32, z + .72, M('basket'));
    for (const [a, b] of [[.42, -.14], [.62, .12], [.72, -.16], [.44, .16]]) m.ball([x + a, y + b, z + .74], .1, M('potatoSkin', [150, 64, 84]), { squash: [1.3, .8, .7] });
    m.tube([x + .94, y + .4, z], [x + .94, y + .4, z + 1.8], .025, .025, D);
    m.box(x + .96, y + .39, z + .86, x + 1.28, y + .41, z + 1.74, M('clothRed'));
    m.box(x + 1.02, y + .412, z + 1.02, x + 1.22, y + .42, z + 1.6, M('clothWhite'));
  };
  footprints.potatoCart = () => [[-1, -.55, 1.3, .55]];
  // where Tomo's been fishing: a hole, a stool, a rod and a bucket with nothing in it
  Models.iceHole = (m, M, x, y, z) => {
    m.tube([x + .5, y, z], [x + .5, y, z + .02], .34, .34, M('inkBlue'), { sides: 12 });
    m.tube([x - .3, y, z], [x - .3, y, z + .3], .03, .03, M('jpWoodDark'));
    m.tube([x - .3, y, z + .3], [x - .3, y, z + .34], .16, .16, M('jpWood'), { sides: 8 });
    m.tube([x - .4, y + .1, z + .6], [x + .5, y, z + 1.3], .014, .01, M('jpWoodDark'));
    m.tube([x + .5, y, z + 1.3], [x + .5, y, z + .02], .005, .005, M('ropeWhite'));
    m.tube([x + .1, y + .55, z], [x + .1, y + .55, z + .28], .14, .16, M('stone'), { sides: 8 });
  };
  footprints.iceHole = () => [];
  // the inn's hot spring, when there's somebody to light the boiler for
  Models.onsenPool = (m, M, x, y, z) => {
    m.tube([x, y, z], [x, y, z + .05], 1.45, 1.45, M('onsenWater', [126, 210, 214]), { sides: 18 });
    for (let k = 0; k < 15; k++) { const a = k / 15 * 6.283; m.ball([x + Math.cos(a) * 1.55, y + Math.sin(a) * 1.55, z + .08], .2 + CP.hash(k, 3) * .14, M(k % 3 ? 'stone' : 'stoneLight'), { squash: [1.1, 1, .7], lump: .3, seed: k }); }
  };
  footprints.onsenPool = () => [[-1.5, -1.5, 1.5, 1.5]];
  MANIFEST.people.rockcrew = { skin: [220, 176, 140], coat: [236, 130, 50], legs: [64, 70, 92], hat: 'cap', hatColor: [240, 196, 70] };
  // what the typhoon brought down at the Tobishima end of the bridge
  const boulders = (m, M, x, y, z, list) => list.forEach(([a, b, r, up], k) => m.ball([x + a, y + b, z + (up || 0)], r, M(k % 3 ? 'rock' : 'stone'), { squash: [1.1, 1, .78], lump: .3, seed: k + 2, level: 2 }));
  Models.rockfall = (m, M, x, y, z) => boulders(m, M, x, y, z, [[-.9, -1.9, .7, .2], [.2, -1.5, .9, .3], [-.6, -.5, 1.1, .4], [.7, -.3, .95, .35], [-.2, .6, 1.2, .5], [.8, 1, .85, .25], [-.8, 1.5, .8, .2], [.2, 2, .7, .1], [1.3, -1.2, .5, .1], [-1.3, .4, .55, .1], [0, -.2, .6, 1.1], [.3, .9, .5, 1]]);
  footprints.rockfall = () => [[-1.8, -2.6, 1.8, 2.6]];
  Models.rockHeap = (m, M, x, y, z) => boulders(m, M, x, y, z, [[-.5, 0, .5, .1], [.4, .1, .6, .15], [0, -.4, .45, .1], [.1, .2, .35, .55]]);
  footprints.rockHeap = () => [[-.9, -.6, .9, .6]];
  // the road crew's digger. face: which way the arm points, -1 or 1 along x
  Models.digger = (m, M, x, y, z, o = {}) => {
    const Y = M('craneYellow'), D = M('craneDark'), K = M('tyre'), s = o.face === 1 ? 1 : -1;
    for (const b of [-.62, .62]) m.box(x - 1, y + b - .18, z + .02, x + 1, y + b + .18, z + .34, K);
    m.box(x - .7, y - .5, z + .34, x + .7, y + .5, z + .5, D);
    m.box(x - .8, y - .62, z + .5, x + .6, y + .62, z + 1.08, Y);
    const c0 = s > 0 ? x - .1 : x - .5, c1 = s > 0 ? x + .5 : x + .1;
    m.box(c0, y - .5, z + 1.08, c1, y + .5, z + 1.66, M('glass'));
    m.box(c0 - .03, y - .54, z + 1.66, c1 + .03, y + .54, z + 1.72, Y);
    m.tube([x + s * .5, y + .3, z + 1], [x + s * 1.5, y + .3, z + 2.1], .09, .07, Y);
    m.tube([x + s * 1.5, y + .3, z + 2.1], [x + s * 2.2, y + .3, z + .9], .07, .05, Y);
    const b0 = Math.min(x + s * 1.95, x + s * 2.55), b1 = Math.max(x + s * 1.95, x + s * 2.55);
    m.box(b0, y + .05, z + .1, b1, y + .55, z + .75, D);
  };
  footprints.digger = () => [[-1.1, -.85, 1.1, .85]];
  // the gate to Momo's garden, locked, with the key somewhere else
  Models.gardenGate = (m, M, x, y, z, o = {}) => {
    const w = o.w || 1.3, W = M('jpWood'), D = M('jpWoodDark');
    for (const s of [-1, 1]) m.box(x + s * w - .1, y - .1, z, x + s * w + .1, y + .1, z + 2.1, D);
    m.box(x - w, y - .05, z + .1, x - .02, y + .05, z + 1.7, W);
    m.box(x + .02, y - .05, z + .1, x + w, y + .05, z + 1.7, W);
    for (const h of [.4, 1.3]) for (const s of [-1, 1]) m.box(x + (s < 0 ? -w : .02), y + .05, z + h, x + (s < 0 ? -.02 : w), y + .07, z + h + .08, D);
    m.box(x - w - .3, y - .14, z + 2.1, x + w + .3, y + .14, z + 2.2, D);
    gable(m, M, { x, cy: y, z: z + 2.2, len: w + .4, span: .5, rise: .46, ridge: 'x', a: 'tileSlate', b: 'tileSlateB' });
    m.box(x - .1, y + .06, z + .78, x + .1, y + .09, z + 1, M('gold'));
    m.box(x + .3, y + .06, z + .92, x + 1.1, y + .08, z + 1.32, M('jpPaper'));
    for (const a of [.45, .7, .95]) m.box(x + a - .08, y + .08, z + 1.08, x + a + .08, y + .085, z + 1.16, D);
    for (const [a, b] of [[-.7, -.5], [.5, -.6], [0, -.8]]) m.ball([x + a, y + b, z + 2.2], .34, M('flowerPink'), { squash: [1, 1, .8], lump: .3, seed: a + 4 });
  };
  footprints.gardenGate = o => [[-(o.w || 1.3) - .3, -.3, (o.w || 1.3) + .3, .3]];
  // the fishermen's gear, stacked on the one bridge nobody's using: crates, nets and floats
  Models.gearStack = (m, M, x, y, z) => {
    // plastic fish crates, blue and yellow, the way they come
    const crate = (a, b, h, k) => { const C = M(k % 3 === 1 ? 'fishCrateYellow' : 'fishCrateBlue', k % 3 === 1 ? [238, 192, 66] : [58, 128, 188]); m.box(x + a - .32, y + b - .26, z + h, x + a + .32, y + b + .26, z + h + .34, C); m.box(x + a - .26, y + b - .2, z + h + .3, x + a + .26, y + b + .2, z + h + .345, M('crateDark')); };
    [[-1, -.7, 0], [-.3, -.75, 0], [.45, -.7, 0], [1.1, -.65, 0], [-.7, -.7, .36], [.05, -.7, .36], [.8, -.7, .36], [-.3, -.7, .72], [.45, -.7, .72], [1, .55, 0], [.35, .6, 0], [.7, .55, .36]].forEach(([a, b, h], k) => crate(a, b, h, k));
    m.ball([x - .7, y + .5, z + .32], .52, M('clothGreen'), { squash: [1.2, 1, .7], lump: .35, seed: 3 });
    m.ball([x - .1, y - .1, z + 1.05], .4, M('clothGreen'), { squash: [1.3, 1, .6], lump: .35, seed: 6 });
    for (let k = 0; k < 7; k++) m.ball([x - 1.1 + k * .36, y + .95 - (k % 2) * .16, z + .12], .1, M(k % 2 ? 'barrierRed' : 'gold'));
    for (const q of [-1, 1]) m.tube([x + q * 1.3, y + .1, z], [x + q * 1.3, y + .1, z + 1.5], .03, .03, M('jpWoodDark'));
    m.tube([x - 1.3, y + .1, z + 1.46], [x + 1.3, y + .1, z + 1.46], .012, .012, M('jpWoodDark'));
    for (let k = 0; k < 9; k++) m.tube([x - 1.2 + k * .3, y + .1, z + 1.46], [x - 1.2 + k * .3, y + .1, z + .86], .012, .012, M('clothGreen'));
  };
  footprints.gearStack = () => [[-1.5, -1.1, 1.5, 1.1]];
  // a camera on a tripod, left out by the road where the view is good
  Models.photoPost = (m, M, x, y, z) => {
    const W = M('jpWoodDark'), top = z + 1.04;
    for (const [a, b] of [[-.24, .16], [.24, .16], [0, -.26]]) m.tube([x + a, y + b, z], [x, y, top], .024, .024, W);
    m.box(x - .22, y - .14, top, x + .22, y + .16, top + .28, M('tyre'));
    m.box(x - .16, y + .14, top + .03, x + .16, y + .3, top + .25, M('jpWood'));
    m.tube([x, y + .3, top + .14], [x, y + .36, top + .14], .08, .08, M('stone'));
    m.ball([x + .14, y - .02, top + .32], .04, M('gold'));
  };
  footprints.photoPost = () => [];
  /* ---------- the way home: lanterns along the road, a pile at every post box, the sack, and Hinata on the back ---------- */
  Models.roadLantern = (m, M, x, y, z, o = {}) => {
    m.tube([x, y, z], [x, y, z + 1.56], .03, .025, M('jpWoodDark'));
    m.tube([x - .16, y, z + 1.5], [x + .16, y, z + 1.5], .015, .015, M('jpWoodDark'));
    m.ball([x, y, z + 1.32], .16, M(o.paint || 'lanternRed'), { squash: [1, 1, 1.25] });
  };
  footprints.roadLantern = () => [];
  Models.letterPile = (m, M, x, y, z) => {
    for (let k = 0; k < 18; k++) {
      const a = (CP.hash(k, 11) - .5) * 1.2, b = (CP.hash(k, 13) - .5) * .9, h = (k % 6) * .035;
      m.box(x + a - .13, y + b - .09, z + h, x + a + .13, y + b + .09, z + h + .03, M(k % 4 === 3 ? 'jpPaper' : 'envelope'));
    }
  };
  footprints.letterPile = () => [];
  Models.mailSack = (m, M, x, y, z) => {
    const C = M('sackCloth', [206, 184, 140]);
    m.ball([x, y, z + .46], .56, C, { squash: [1, 1.05, 1.05], lump: .1, seed: 4, level: 2 });
    m.tube([x, y, z + 1], [x, y, z + 1.2], .11, .18, C);
    m.tube([x, y, z + 1], [x, y, z + 1.04], .12, .12, M('ropeWhite'));
    for (const [a, b, c] of [[-.1, .05, 1.2], [.09, -.05, 1.24], [0, .1, 1.18]]) m.box(x + a - .12, y + b - .02, z + c, x + a + .12, y + b + .02, z + c + .16, M('envelope'));
    m.box(x - .18, y + .57, z + .34, x + .18, y + .59, z + .62, M('postRed'));
  };
  // Hinata, on the rack behind you, holding on. It goes on Biscuit's own model, so it's the same way round
  Models.pillion = (m, M) => {
    const L = MANIFEST.people.hinata, coat = M('hinataCoat', L.coat), legs = M('hinataLegs', L.legs), skin = M('hinataSkin', L.skin), hair = M('hinataHat', L.hatColor);
    m.tube([-.66, 0, .8], [-.6, 0, 1.12], .14, .11, coat, { sides: 8 });
    for (const k of [-1, 1]) {
      m.tube([-.6, k * .12, 1.08], [-.3, k * .17, .92], .04, .035, coat, { sides: 5 });
      m.ball([-.28, k * .16, .92], .04, skin, { level: 0 });
      m.tube([-.64, k * .09, .78], [-.36, k * .19, .5], .06, .05, legs, { sides: 5 });
      m.box(-.4, k * .19 - .05, .36, -.22, k * .19 + .05, .44, M('tyre'));
    }
    m.ball([-.58, 0, 1.24], .11, skin, { level: 1 });
    m.ball([-.6, 0, 1.28], .11, hair, { level: 1 });
    m.ball([-.69, 0, 1.36], .05, hair, { level: 0 });
  };
  // the mill's wheel, drawn at a part of its turn: a few of these one after another make it go round. Its middle is this high up in its
  // own model, because a model's shapes all sit above its ground
  const WHEEL_MIDDLE = 1.6;
  MANIFEST.wheelMiddle = WHEEL_MIDDLE;
  const wheelSpoke = (m, M, turn) => {
    const R = 1.35, n = 12, wood = M('jpWood'), dark = M('jpWoodDark'), at = (a, r, x) => [x, Math.cos(a) * r, WHEEL_MIDDLE + Math.sin(a) * r];
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.283 + turn, b = (k + 1) / n * 6.283 + turn;
      for (const x of [-.22, .22]) m.tube(at(a, R, x), at(b, R, x), .05, .05, dark);
      m.face([at(a, R + .16, -.26), at(a, R + .16, .26), at(a, R - .3, .26), at(a, R - .3, -.26)], wood, { normal: [0, -Math.sin(a), Math.cos(a)] });
      if (k % 2 === 0) for (const x of [-.22, .22]) m.tube(at(a, .08, x), at(a, R, x), .04, .04, wood);
    }
  };
  Models.waterWheel = (m, M, turn = 0) => wheelSpoke(m, M, turn);
  const lerp = (a, b, t) => a + (b - a) * t;
}
