/* What each part of the island looks like: its season, its light, its weather, and the colour of every pixel of its ground. */
'use strict';
CP.Look = (() => {
  const U = CP.U, { clamp, lerp, hash } = CP, TAU = Math.PI * 2;
  const pack = (r, g, b, a = 255) => (a << 24 | clamp(b | 0, 0, 255) << 16 | clamp(g | 0, 0, 255) << 8 | clamp(r | 0, 0, 255)) >>> 0;
  const col = s => pack(parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16));
  const cols = list => list.map(col);
  const scale = (c, k) => pack((c & 255) * k, (c >> 8 & 255) * k, (c >> 16 & 255) * k);
  const grain = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

  /* ---------- the seasons ---------- */
  const LOOKS = {
    summer: { sun: [.74, .62, .42], sky: [.62, .68, .82], dir: [.5, .55, .68], tint: [.6, .67, .86], reach: .85, grass: ['#a2cf5c', '#92c452', '#b2d666', '#c6dc74'], forest: ['#6fa84e', '#649c48', '#7cb456', '#58903f'], sand: ['#fff0c8', '#fbe6b4', '#f6dca2'], rock: ['#a89274', '#94805f', '#baa488'], road: ['#6c6e7a', '#74767f', '#666874'], lane: ['#e6d6b2', '#dccca6', '#efdfbf'], verge: ['#d9d2c2', '#cfc8b8'], line: '#fbf7ea', specks: ['#ffffff', '#ffe14d', '#ff7a8a'], sea: ['#d8f6ee', '#a6ece2', '#74dee0', '#4cc8de', '#38b2da'] },
    autumn: { sun: [.98, .68, .36], sky: [.6, .58, .68], dir: [-.62, .44, .46], tint: [.6, .52, .64], reach: .72, grass: ['#98a43e', '#abae46', '#bfb84e', '#d0c058'], forest: ['#7c7c36', '#8a8038', '#6e7232', '#96883e'], sand: ['#efdcae', '#e6d09c', '#dcc48c'], rock: ['#94806c', '#7e6c5a', '#a8927c'], road: ['#6a6668', '#726e6c', '#64605f'], lane: ['#c9a674', '#bf9a68', '#d3b27e'], verge: ['#c8b890', '#bcac84'], line: '#f6eeda', specks: ['#d9542e', '#e8832e', '#f0b13c', '#c23f2a'], sea: ['#cfeee2', '#9adfd4', '#6ccfd2', '#4ab8cc', '#38a4c6'] },
    winter: { sun: [.5, .48, .54], sky: [.74, .78, .92], dir: [.42, .5, .76], tint: [.72, .78, .94], reach: .55, grass: ['#dfe9f8', '#e9f0fb', '#f2f6fd', '#fbfcff'], forest: ['#d6e2f4', '#dfe9f8', '#cbd9ee', '#e6eefa'], sand: ['#eef2f8', '#e4eaf4', '#dae2f0'], rock: ['#8c92a8', '#7a8098', '#9ea4b8'], road: ['#98a4ba', '#8e9ab2', '#a2aec2'], lane: ['#aeb9cc', '#a4afc4', '#b8c3d4'], verge: ['#d4dcec', '#c8d2e6'], line: '#f6f9ff', specks: ['#ffffff'], sea: ['#e8f2f8', '#b4d8e6', '#86c2d8', '#5ca8cc', '#4494c0'], shadeInk: '#2a3a6a' },
    lantern: { sun: [.68, .62, .5], sky: [.64, .68, .82], dir: [.45, .5, .72], tint: [.62, .66, .84], reach: .8, grass: ['#86c46e', '#78b866', '#94cf78', '#a4d884'], forest: ['#4e9666', '#468c5e', '#58a06e', '#3f8256'], sand: ['#f2e8c8', '#ece0b8', '#e4d6a8'], rock: ['#9a98a0', '#888690', '#acaab2'], road: ['#686c7c', '#707484', '#626676'], lane: ['#d8d0b8', '#cec6ae', '#e2dac4'], verge: ['#d2cec4', '#c8c4ba'], line: '#f8f5ea', specks: ['#6f9dff', '#b088ff', '#ffb0c8', '#ffffff'], sea: ['#d8f6ee', '#a6ece2', '#74dee0', '#4cc8de', '#38b2da'] },
    spring: { sun: [.72, .66, .5], sky: [.66, .68, .8], dir: [.45, .5, .72], tint: [.66, .66, .84], reach: .8, grass: ['#a6d468', '#96ca5e', '#b6dc72', '#c8e484'], forest: ['#7cb45a', '#70a850', '#88c066', '#649c48'], sand: ['#fff0d0', '#fbe8bc', '#f6deaa'], rock: ['#a4968c', '#908278', '#b8a8a0'], road: ['#70727e', '#787a84', '#6a6c78'], lane: ['#ecdcb8', '#e2d2ac', '#f4e4c4'], verge: ['#ddd6c6', '#d3ccbc'], line: '#fbf7ea', specks: ['#ffd0dc', '#ffffff', '#ff9cc0'], sea: ['#d8f6ee', '#a6ece2', '#74dee0', '#4cc8de', '#38b2da'] },
  };
  const list = Object.values(LOOKS);
  list.forEach((L, n) => {
    L.index = n;
    const l = Math.hypot(...L.dir);
    L.dir = L.dir.map(v => v / l);
    L.sx = -L.dir[0] / L.dir[2] * L.reach;
    L.sy = -L.dir[1] / L.dir[2] * L.reach;
    for (const key of ['grass', 'forest', 'sand', 'rock', 'road', 'lane', 'verge', 'specks', 'sea']) L[key] = cols(L[key]);
    L.lineC = col(L.line);
  });
  const baseSeason = (x, y) => {
    if (Math.hypot(x - 416, y - 112) < 48 || Math.hypot(x - 228, y - 182) < 28 || Math.hypot(x - 172, y - 145) < 42) return LOOKS.spring;
    if (x > 285 && y < 88) return LOOKS.winter;
    if (x > 284 && y < 205) return LOOKS.lantern;
    if (x < 146 || (x < 205 && y >= 95)) return LOOKS.autumn;
    return LOOKS.summer;
  };
  let GX = 0, GY = 0, seasons = null;
  function setupSeasons() {
    GX = PLAN.width * 2 + 2; GY = PLAN.height * 2 + 2;
    seasons = new Uint8Array(GX * GY);
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const x = i / 2, y = j / 2;
      seasons[j * GX + i] = baseSeason(x + (CP.fbm(x / 9, y / 9, 2) - .5) * 26, y + (CP.fbm(x / 9 + 40, y / 9, 2) - .5) * 26).index;
    }
  }
  const at = (x, y) => list[seasons[clamp(Math.round(y * 2), 0, GY - 1) * GX + clamp(Math.round(x * 2), 0, GX - 1)]];
  const lookAtPixel = (x, y) => at(x / U, y / U);

  /* ---------- a big soft noise, read fast ---------- */
  const PATCH = new Float32Array(65536);
  {
    const P = 256, n = (x, y, f) => CP.noise(x / f, y / f);
    for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) {
      // four blended corners, so it repeats without a seam
      const a = i / P, b = j / P, v = (x, y) => n(x, y, 32) * .6 + n(x + 90, y + 40, 12) * .3 + n(x + 7, y + 11, 5) * .1;
      PATCH[j * P + i] = (v(i, j) * (1 - a) * (1 - b) + v(i - P, j) * a * (1 - b) + v(i, j - P) * (1 - a) * b + v(i - P, j - P) * a * b);
    }
  }

  /* ---------- the roads near each tile ---------- */
  let tileRoads = null, tileCross = null, tileRings = null, TW = 0;
  function setupRoads() {
    const L = CP.Land, TS = 64;
    TW = Math.ceil(PLAN.width * U / TS) + 1;
    tileRoads = new Map(); tileCross = new Map(); tileRings = new Map();
    for (const road of L.roads.lines) {
      const line = road.line;
      road.run = new Float32Array(line.length);
      for (let n = 1; n < line.length; n++) road.run[n] = road.run[n - 1] + Math.hypot(line[n][0] - line[n - 1][0], line[n][1] - line[n - 1][1]);
      const reach = road.half + (road.kind === 'street' ? 18 : 8);
      for (let n = 0; n < line.length - 1; n++) {
        const [ax, ay] = line[n], [bx, by] = line[n + 1], x0 = Math.floor((Math.min(ax, bx) - reach - 2) / TS), x1 = Math.floor((Math.max(ax, bx) + reach + 2) / TS), y0 = Math.floor((Math.min(ay, by) - reach - 2) / TS), y1 = Math.floor((Math.max(ay, by) + reach + 2) / TS);
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
          const key = j * TW + i;
          if (!tileRoads.has(key)) tileRoads.set(key, []);
          tileRoads.get(key).push(road, n);
        }
      }
      for (const q of road.ends || []) {
        const [x, y] = line[q], r = road.half + 18;
        for (let j = Math.floor((y - r) / TS); j <= Math.floor((y + r) / TS); j++) for (let i = Math.floor((x - r) / TS); i <= Math.floor((x + r) / TS); i++) {
          const key = j * TW + i;
          if (!tileRings.has(key)) tileRings.set(key, []);
          tileRings.get(key).push({ end: true, x, y, r: road.half + 17, road });
        }
      }
    }
    for (const c of L.roads.crossings) {
      const r = c.half + 10;
      for (let j = Math.floor((c.y - r) / TS); j <= Math.floor((c.y + r) / TS); j++) for (let i = Math.floor((c.x - r) / TS); i <= Math.floor((c.x + r) / TS); i++) {
        const key = j * TW + i;
        if (!tileCross.has(key)) tileCross.set(key, []);
        const len = Math.hypot(c.dx, c.dy) || 1;
        tileCross.get(key).push({ x: c.x, y: c.y, ax: c.dx / len, ay: c.dy / len, half: c.half });
      }
    }
    for (const ring of Object.values(PLAN.rings)) {
      const half = L.roads.half[ring.kind || 'highway'], x = ring.x * U, y = ring.y * U, r = ring.r * U - half;
      for (let j = Math.floor((y - r) / TS); j <= Math.floor((y + r) / TS); j++) for (let i = Math.floor((x - r) / TS); i <= Math.floor((x + r) / TS); i++) {
        const key = j * TW + i;
        if (!tileRings.has(key)) tileRings.set(key, []);
        tileRings.get(key).push({ x, y, r });
      }
    }
  }
  const EMPTY = { segs: [], cross: [], rings: [] };
  function roadsFor(i, j) {
    const key = j * TW + i, segs = tileRoads.get(key), cross = tileCross.get(key), rings = tileRings.get(key);
    if (!segs && !cross && !rings) return EMPTY;
    return { segs: segs || [], cross: cross || [], rings: rings || [] };
  }
  function openSea(x, y, size) { const L = CP.Land; return L.sampleOf(L.S, (x + size / 2) / U, (y + size / 2) / U) < -7.5; }

  /* ---------- the colour of the ground ---------- */
  const COLS = { fujiSnow: col('#ffffff'), fujiSnowDim: col('#dfe8f8'), fujiSnowDeep: col('#b7c6ea'), fujiA: col('#7c88ba'), fujiB: col('#7280b2'), iceA: col('#b9e3f4'), iceB: col('#a6d8ef'), iceC: col('#cfeefa'), iceLine: col('#f0fbff'), iceRim: col('#e6f2fb'), stubbleA: col('#b89a46'), stubbleB: col('#a8893c'), waterA: col('#5aa89a'), waterB: col('#4e9c94'), waterHi: col('#a8dcd0'), teaA: col('#4c6a40'), teaB: col('#587648'), pierA: col('#b8834c'), pierB: col('#a87644'), rowA: col('#5fae5a'), rowB: col('#4e9a50'), soilA: col('#6a4a34'), soilB: col('#80583c'), soilC: col('#8a6244') };
  let H = null, S = null, MT = null, FOR = null, WET = null, SANDY = null, DECAL = null, GWD = 0, CELL = 1, VX = 0, VY = 0, FUJI = null, ICE = null;
  function setup() {
    const L = CP.Land;
    H = L.H; S = L.S; MT = L.MT; FOR = L.FOR; WET = L.WET; SANDY = L.SANDY; VX = L.VX; VY = L.VY; FUJI = PLAN.fuji; ICE = PLAN.ice;
    DECAL = L.ground.decal; GWD = L.ground.GW; CELL = L.ground.CELL;
    setupRoads();
  }
  function pixel(x, y, roads, o) {
    o.gentle = false;
    ground(x, y, roads, o);
    if (o.gentle) o.side = scale(o.top, .94);
  }
  function ground(x, y, roads, o) {
    const gx = clamp(x / 8, 0, VX - 1.001), gy = clamp(y / 8, 0, VY - 1.001), i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, k = j * VX + i;
    const a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, e = fx * fy;
    const s = S[k] * a + S[k + 1] * b + S[k + VX] * c + S[k + VX + 1] * e;
    const h0 = H[k] * a + H[k + 1] * b + H[k + VX] * c + H[k + VX + 1] * e;
    const near = (fy < .5 ? j : j + 1) * VX + (fx < .5 ? i : i + 1), g0 = grain(x, y);
    const look = list[seasons[clamp(((gy + (g0 - .5) * 2.4) | 0), 0, GY - 1) * GX + clamp(((gx + (grain(y, x) - .5) * 2.4) | 0), 0, GX - 1)]];
    const patch = PATCH[((y >> 1) & 255) * 256 + ((x >> 1) & 255)];
    o.wet = 0;
    // which road is here, if any
    let rd = null, rn = 0, rt = 0, dd = 1e9;
    const segs = roads.segs;
    for (let q = 0; q < segs.length; q += 2) {
      const road = segs[q], n = segs[q + 1], A = road.line[n], B = road.line[n + 1], ex = B[0] - A[0], ey = B[1] - A[1], px = x - A[0], py = y - A[1], t = clamp((px * ex + py * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = px - ex * t, dy = py - ey * t, d = Math.sqrt(dx * dx + dy * dy) - road.half;
      if (d < dd) { dd = d; rd = road; rn = n; rt = t; }
    }
    const wetRoad = rd && rd.wet[rn];
    // still water up on the land
    if (WET[near]) {
      if (!(rd && dd < 0 && !wetRoad)) {
        o.z = Math.round((H[near] + .6) * U / 2) * 2;
        // under a bridge's deck the water stays below it. Where the banks are level with the water, as at the bridge over the top of the falls
        // and the spring's pond bridge, it came up through the deck's ends, which were then left out as under the ground (0.255v)
        if (rd && dd < 0) { const zr = (rd.zs[rn] + ((rd.zs[rn + 1] ?? rd.zs[rn]) - rd.zs[rn]) * rt) * U; if (o.z > zr - 4) o.z = Math.max(2, Math.floor((zr - 4) / 2) * 2); }
        const r = Math.sin(y * .22 + x * .05 + patch * 12);
        o.top = look.sea[r > .96 ? 1 : r > .72 && g0 > .5 ? 2 : patch > .52 ? 2 : 3];
        o.side = look.rock[0];
        o.wet = look === LOOKS.winter ? 0 : 255;
        return;
      }
    }
    // the sea
    if (s <= 0 && !(rd && dd < 0 && !wetRoad)) {
      o.z = 0;
      const depth = -s * U, sea = look.sea;
      o.top = depth < 2.4 ? (g0 > .25 ? sea[0] : sea[1]) : depth < 9 ? sea[1] : depth < 20 ? sea[2] : depth < 38 ? sea[3] : depth < 64 ? sea[4] : 0;
      o.side = sea[1];
      if (o.top && (Math.sin(y * .22 + x * .05 + patch * 14) > .93)) o.top = sea[Math.max(0, depth < 9 ? 0 : depth < 20 ? 1 : depth < 38 ? 2 : 3)];
      return;
    }
    // how the sun falls on the slope
    let dzx = (H[k + 1] - H[k]) * 2, dzy = (H[k + VX] - H[k]) * 2;
    // on snow the slope's light is blended between cells: worked out once a cell, it showed as half-unit squares on smooth snow wherever the
    // ground slopes, round Fuji station for one (0.255v). Elsewhere the grass hides it, and it's left as it was
    if (look === LOOKS.winter && i + 2 < VX && j + 2 < VY) {
      const gx2 = k2 => (H[k2 + 1] - H[k2]) * 2, gy2 = k2 => (H[k2 + VX] - H[k2]) * 2;
      dzx = gx2(k) * a + gx2(k + 1) * b + gx2(k + VX) * c + gx2(k + VX + 1) * e;
      dzy = gy2(k) * a + gy2(k + 1) * b + gy2(k + VX) * c + gy2(k + VX + 1) * e;
    }
    const l = Math.sqrt(dzx * dzx + dzy * dzy + 1);
    o.gentle = l < 1.9;
    const ndl = (-dzx * look.dir[0] - dzy * look.dir[1] + look.dir[2]) / l, light = Math.round(clamp((.72 + .78 * ndl) / (.72 + .78 * look.dir[2]), .6, 1.28) * 14) / 14;
    const z = Math.max(2, Math.round(h0 * U / 2) * 2), mt = MT[k] * a + MT[k + 1] * b + MT[k + VX] * c + MT[k + VX + 1] * e;
    const pick = patch * 7 - 2 + (g0 - .5) * 1.1, tone = clamp(pick | 0, 0, 3), rockC = look.rock[g0 > .8 ? 2 : g0 > .3 ? 0 : 1];
    let top;
    o.z = z;
    o.side = scale(rockC, Math.min(1, light) * (((z >> 2) & 1) ? .92 : 1));
    /* ---------- roads ---------- */
    if (rd && !wetRoad && dd < 0) {
      if (look !== LOOKS.winter) o.wet = patch > .6 ? 255 : 205;
      o.top = scale(roadTop(x, y, rd, rn, rt, dd, look, g0, roads.cross), light);
      return;
    }
    if (roads.rings.length) {
      for (const q of roads.rings) {
        const d = Math.hypot(x - q.x, y - q.y);
        if (q.end) {
          if (d < q.r) { o.top = scale(look.lane[g0 > .5 ? 0 : 1], light); return; }
        } else if (d < q.r) {
          o.top = scale(d > q.r - 2.4 ? look.verge[0] : look.grass[tone], light);
          return;
        }
      }
    }
    // the edge of the road
    if (rd && !wetRoad && dd < 14 && rd.kind === 'street') {
      const ox = x & 7, oy = y & 7;
      top = dd < 1.4 ? look.verge[0] : ox === 0 || oy === 0 ? scale(look.verge[1], .88) : look.verge[(hash(x >> 3, y >> 3) * 2) | 0];
      if (look !== LOOKS.winter) o.wet = 90;
      o.top = scale(top, light);
      return;
    }
    if (rd && !wetRoad && dd < 3 && (rd.kind === 'highway' || rd.kind === 'expressway')) { o.top = scale(look.verge[g0 > .5 ? 0 : 1], light); return; }
    /* ---------- marks made by the plan and by buildings ---------- */
    const mark = DECAL[((y / CELL) | 0) * GWD + ((x / CELL) | 0)];
    if (mark) {
      if (mark === 1) {
        const ox = x & 7, oy = y & 7;
        top = ox === 0 || oy === 0 ? scale(look.verge[1], .86) : look.verge[(hash(x >> 3, y >> 3) * 2) | 0];
        if (look !== LOOKS.winter) o.wet = 90;
      } else if (mark === 2) top = look.index === LOOKS.autumn.index ? (g0 > .55 ? COLS.stubbleA : COLS.stubbleB) : g0 > .9 ? COLS.waterHi : patch > .5 ? COLS.waterA : COLS.waterB;
      else if (mark === 3) top = (y >> 3) % 2 ? COLS.rowA : COLS.rowB;
      else if (mark === 4) top = (x >> 2) % 3 === 0 ? COLS.soilA : g0 > .5 ? COLS.soilB : COLS.soilC;
      else if (mark === 5) top = g0 > .72 ? look.specks[(g0 * 977 | 0) % look.specks.length] : look.forest[tone];
      else if (mark === 6) top = g0 > .5 ? COLS.teaA : COLS.teaB;
      else if (mark === 7) top = look.lane[g0 > .5 ? 0 : 1];
      // a shortcut's worn track (0.281v): the lane's earth for the season, with the grass coming through in patches
      else if (mark === 8) top = g0 > .74 ? look.grass[tone] : look.lane[g0 > .4 ? 0 : 1];
      else top = look.grass[tone];
      o.top = scale(top, light);
      return;
    }
    /* ---------- the frozen lake: pale, with white cracks and a snowy edge ---------- */
    const onIce = Math.hypot((x / U - ICE.x) / ICE.rx, (y / U - ICE.y) / ICE.ry) + (patch - .5) * .1;
    if (onIce < 1) {
      top = onIce > .92 ? COLS.iceRim : Math.abs(CP.noise(x / 24, y / 24) - .5) < .012 ? COLS.iceLine : g0 > .995 ? COLS.iceLine : patch > .56 ? COLS.iceC : patch > .45 ? COLS.iceA : COLS.iceB;
      o.top = top;
      o.side = scale(top, .92);
      return;
    }
    /* ---------- nature ---------- */
    if (FUJI) {
      const fx2 = x / U - FUJI.x, fy2 = y / U - FUJI.y, away = Math.sqrt(fx2 * fx2 + fy2 * fy2) / FUJI.r;
      if (away < 1) {
        // long ridges run down it, lit from the sun's side, and the snow comes further down the gullies than it does down the ridges
        const ang = Math.atan2(fy2, fx2), up = (h0 - FUJI.base) / FUJI.tall, sun = Math.cos(ang) * look.dir[0] + Math.sin(ang) * look.dir[1], ridge = Math.sin(ang * 31 + Math.sin(ang * 7) * 2.4) * .55 + Math.sin(ang * 67 + 1) * .3 + (patch - .5) * .7, shade = clamp(.94 + sun * .42 + ridge * .08, .58, 1.2) + (g0 - .5) * .06;
        if (up + ridge * .13 > .26) top = shade > .96 ? COLS.fujiSnow : shade > .76 ? COLS.fujiSnowDim : COLS.fujiSnowDeep;
        else if (away > .8 && g0 < (away - .8) / .2) top = look.grass[tone];
        else top = scale(g0 > .5 ? COLS.fujiA : COLS.fujiB, shade);
        o.top = top;
        o.side = scale(top, .97);
        o.gentle = false;
        return;
      }
    }
    const sandy = SANDY[near];
    if (mt > .9 + (patch - .5) * .5 || (CP.Land.landAt(x / U, y / U) || {}).biome === 'rock') top = rockC;
    else if (s < .3 + patch * .55 + sandy * 2.6) top = look.sand[g0 > .7 ? 0 : g0 > .3 ? 1 : 2];
    else {
      const forest = FOR[near] > .4;
      top = forest ? look.forest[tone] : look.grass[tone];
      if (g0 > .9955) top = look.specks[(g0 * 99991 | 0) % look.specks.length];
      else if (g0 > .985 && look.index === LOOKS.autumn.index && forest) top = look.specks[(g0 * 9973 | 0) % look.specks.length];
    }
    if (dd < 2 && rd && !wetRoad) top = scale(top, .9);
    o.top = scale(top, light);
  }
  // the colour of road rd at pixel (x, y), before the light. dd: how far in from its edge (below 0 is on it). rn, rt: the point along it
  function roadTop(x, y, rd, rn, rt, dd, look, g0, cross) {
    const s0 = rd.run[rn] + rt * (rd.run[rn + 1] - rd.run[rn]), inner = dd + rd.half, kind = rd.kind;
    let top;
    if (kind === 'pier') top = g0 > .5 ? COLS.pierA : COLS.pierB;
    else if (kind === 'lane') {
      top = look.lane[g0 > .86 ? 2 : g0 > .4 ? 0 : 1];
      if (s0 % 24 < 10 && inner < 1.6) top = scale(look.lane[2], 1.05);
    } else {
      top = look.road[g0 > .82 ? 2 : g0 > .4 ? 0 : 1];
      // two lanes each way: a solid double line down the middle, and dashes between the lanes. Otherwise a dashed line down the middle
      if (rd.lanes > 1) {
        if (Math.abs(inner - 2.1) < .75) top = look.lineC;
        if (Math.abs(inner - rd.half / 2) < .9 && s0 % 34 < 17) top = look.lineC;
      } else if (!rd.ring && inner < 1.8 && s0 % 34 < 17) top = look.lineC;
      if ((kind === 'highway' || kind === 'expressway' || rd.ring) && dd > -3.4 && dd < -1.8) top = look.lineC;
      if (dd > -1.2) top = scale(top, .84);
    }
    for (const q of cross) {
      const px = x - q.x, py = y - q.y, along = px * q.ax + py * q.ay, across = -px * q.ay + py * q.ax;
      if (Math.abs(along) < 5.4 && Math.abs(across) < q.half - 2 && ((across + q.half + 100) % 6.4) < 3.2) top = look.lineC;
    }
    return top;
  }
  // the top of a road bridge's deck, at pixel (x, y): road number `no` just as it is on the land, its colour and markings worked out for this
  // very spot, so it's the same road all the way over, with no seam between the pieces of deck or where it leaves the land. Lit as a level
  // road is, all the way over: lit by its slope, an arched deck would be lighter on one side of the top than the other
  function deckPixel(x, y, no) {
    const road = CP.Land.roads.lines[no], segs = roadsFor(Math.floor(x / 64), Math.floor(y / 64)).segs;
    let rn = -1, rt = 0, dd = 1e9;
    for (let q = 0; q < segs.length; q += 2) {
      if (segs[q] !== road) continue;
      const n = segs[q + 1], A = road.line[n], B = road.line[n + 1], ex = B[0] - A[0], ey = B[1] - A[1], px = x - A[0], py = y - A[1], t = clamp((px * ex + py * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = px - ex * t, dy = py - ey * t, d = Math.sqrt(dx * dx + dy * dy) - road.half;
      if (d < dd) { dd = d; rn = n; rt = t; }
    }
    const gx = clamp(x / 8, 0, VX - 1.001), gy = clamp(y / 8, 0, VY - 1.001), g0 = grain(x, y);
    const look = list[seasons[clamp(((gy + (g0 - .5) * 2.4) | 0), 0, GY - 1) * GX + clamp(((gx + (grain(y, x) - .5) * 2.4) | 0), 0, GX - 1)]];
    return rn < 0 ? look.road[0] : roadTop(x, y, road, rn, rt, Math.min(dd, -.01), look, g0, EMPTY.cross);
  }

  /* ---------- the sea under everything ---------- */
  let waves = null;
  function makeWaves(g) {
    const P = 128, c = document.createElement('canvas');
    c.width = c.height = P;
    const x = c.getContext('2d');
    x.fillStyle = 'rgba(255,255,255,.14)';
    for (let n = 0; n < 34; n++) {
      const px = hash(n, 1) * P, py = hash(n, 2) * P, w = 4 + hash(n, 3) * 10;
      x.fillRect(px | 0, py | 0, w | 0, 1);
      if (px + w > P) x.fillRect(px - P | 0, py | 0, w | 0, 1);
    }
    waves = g.createPattern(c, 'repeat');
  }
  function drawSea(g, cs, sn, ox, oy, cx, cy, R, time) {
    if (!waves) makeWaves(g);
    g.fillStyle = '#2a9ad2';
    g.fillRect(0, 0, 2000, 2000);
    const T = CP.Stack.TILT;
    for (let n = 0; n < 2; n++) {
      const dx = time * (n ? 4 : -3) + Math.sin(time * .3 + n) * 6, dy = time * (n ? 1.6 : 2.2);
      g.setTransform(cs, sn * T, -sn, cs * T, ox, oy);
      g.translate(-cx + dx, -cy + dy);
      g.fillStyle = waves;
      g.fillRect(cx - dx - R * 1.2, cy - dy - R * 1.2, R * 2.4, R * 2.4);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    // bits of sun on the water
    g.fillStyle = '#ffffff';
    const px0 = Math.floor(cx / 24), py0 = Math.floor(cy / 24), span = Math.ceil(R / 24);
    for (let j = py0 - span; j <= py0 + span; j++) for (let i = px0 - span; i <= px0 + span; i++) {
      if (hash(i, j) > .22) continue;
      if (Math.sin(time * 3 + hash(j, i) * TAU) < .9) continue;
      const wx = i * 24 + hash(i, j + 3) * 24 - cx, wy = j * 24 + hash(i + 3, j) * 24 - cy;
      g.fillRect(Math.round(ox + wx * cs - wy * sn), Math.round(oy + (wx * sn + wy * cs) * T), 2, 1);
    }
  }

  /* ---------- weather, and the light where you are ---------- */
  const now = { ambient: [255, 255, 255], lights: 0, sun: 1, rain: 0, snow: 0, leaves: 0, petals: 0 };
  // the light is the same all over the island. What falls out of the sky depends on where you are: the white hills always have snow, and it's
  // only in the rest of it that the rain comes down
  function update(dt, x, y) {
    const L = lookAtPixel(x, y), k = 1 - Math.exp(-dt * 1.6), Sky = CP.Sky, wet = Sky.wet();
    now.ambient = Sky.ambient();
    now.lights = Sky.lights();
    now.sun = Sky.sun();
    now.rain += ((L === LOOKS.winter ? 0 : wet) - now.rain) * k;
    now.snow += ((L === LOOKS.winter ? 1 : 0) - now.snow) * k;
    now.leaves += ((L === LOOKS.autumn ? 1 - wet : 0) - now.leaves) * k;
    now.petals += ((L === LOOKS.spring ? 1 - wet : 0) - now.petals) * k;
  }
  const drift = Array.from({ length: 300 }, (_, n) => ({ x: hash(n, 1) * 640, y: hash(n, 2) * 640, k: .5 + hash(n, 3), sway: hash(n, 4) * 9, c: n % 5 }));
  const LEAF = ['#d9542e', '#e8832e', '#f0b13c', '#c23f2a', '#f7cf5a'], PETAL = ['#ffd6e4', '#ffc2d6', '#ffe6ee', '#ffb0cc', '#fff0f4'];
  let lastX = 0, lastY = 0, clock = 0;
  const wrapP = (v, m) => ((v % m) + m) % m;
  function weather(g, W, H, cs, sn, ox, oy, cx, cy, time) {
    clock = time;
    const dx = cx - lastX, dy = cy - lastY, T = CP.Stack.TILT;
    lastX = cx; lastY = cy;
    const mx = dx * cs - dy * sn, my = (dx * sn + dy * cs) * T, step = Math.abs(mx) + Math.abs(my) > 60 ? 0 : 1;
    for (const f of drift) { f.x -= mx * f.k * .7 * step; f.y -= my * f.k * .7 * step; }
    const leaves = now.leaves, petals = now.petals;
    if (leaves > .03 || petals > .03) {
      const bits = leaves > petals ? LEAF : PETAL, amount = Math.max(leaves, petals), count = drift.length * .4 * amount;
      for (let n = 0; n < count; n++) {
        const f = drift[n];
        f.y += f.k * .42;
        f.x += .28 + Math.sin(time * 1.6 + f.sway) * .4;
        g.fillStyle = bits[f.c];
        g.fillRect(Math.round(wrapP(f.x, W + 20) - 10), Math.round(wrapP(f.y, H + 20) - 10), f.k > 1.1 ? 2 : 1, 1 + (Math.floor(time * 3 + f.sway) & 1));
      }
    }
  }
  function afterLight(g, W, H) {
    const snow = now.snow, rain = now.rain;
    if (snow > .03) {
      g.fillStyle = '#ffffff';
      const count = drift.length * snow;
      for (let n = 0; n < count; n++) {
        const f = drift[n];
        f.y += f.k * .55;
        f.x += Math.sin(clock + f.sway) * .15 * f.k + .12;
        const q = f.k > 1.2 ? 2 : 1;
        g.globalAlpha = f.k > 1.1 ? 1 : .75;
        g.fillRect(Math.round(wrapP(f.x, W + 20) - 10), Math.round(wrapP(f.y, H + 20) - 10), q, q);
      }
      g.globalAlpha = 1;
    }
    if (rain > .03) {
      g.fillStyle = `rgba(176,206,250,${.5 * rain})`;
      const count = drift.length * rain;
      for (let n = 0; n < count; n++) {
        const f = drift[n];
        f.y += f.k * 7;
        f.x -= f.k * 2.2;
        const rx = Math.round(wrapP(f.x, W + 20) - 10), ry = Math.round(wrapP(f.y, H + 20) - 10);
        g.fillRect(rx, ry, 1, 2);
        g.fillRect(rx + 1, ry - 3, 1, 3);
        if (f.k > 1.1) g.fillRect(rx + 2, ry - 6, 1, 3);
      }
    }
  }
  /* ---------- a band of cloud round the middle of Fuji, so there's always some of it you can't see ---------- */
  const CLOUDS = 16, puffs = [];
  // round heaped tops, a flat bottom, and a shaded underside, so they show up against the snow as well as the rock
  function makePuff(seed) {
    const w = 74 + Math.floor(hash(seed, 1) * 58), h = 34 + Math.floor(hash(seed, 2) * 12), c = document.createElement('canvas'), x = c.getContext('2d'), floor = h * .8, count = 5 + Math.floor(hash(seed, 3) * 3);
    c.width = w;
    c.height = h;
    const im = x.createImageData(w, h), lumps = Array.from({ length: count }, (_, n) => {
      const along = (n + .5) / count, tall = Math.sin(along * Math.PI), r = h * (.2 + tall * .24 + hash(seed, n + 9) * .05);
      return { x: r + 1 + along * (w - r * 2 - 2), y: floor - r * .7, r };
    });
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let inside = false, shade = 0;
      for (const q of lumps) {
        const d = Math.hypot(i - q.x, j - q.y);
        if (d < q.r) { inside = true; shade = Math.max(shade, 1 - ((q.y - j) / q.r * .7 + .6)); }
      }
      if (!inside || j > floor + Math.sin(i * .3 + seed) * .8) continue;
      const low = j > floor - 3 || shade > .55, mid = shade > .24, at = (j * w + i) * 4;
      im.data[at] = low ? 176 : mid ? 216 : 255; im.data[at + 1] = low ? 192 : mid ? 226 : 255; im.data[at + 2] = low ? 232 : mid ? 246 : 255; im.data[at + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  function clouds(g, W, H, time) {
    const S = CP.Stack, V = S.view, m = CP.world.moped;
    if (Math.hypot(V.cx / U - FUJI.x, V.cy / U - FUJI.y) > FUJI.r + 30) return;
    if (!puffs.length) for (let k = 0; k < CLOUDS; k++) puffs.push(makePuff(k + 1));
    const me = S.spot(m.x, m.y, m.mat[2]);
    for (let k = 0; k < CLOUDS; k++) {
      // they drift slowly round the mountain, some higher up than others
      const near = .46 + hash(k, 21) * .2, a = k / CLOUDS * TAU + time * .007, im = puffs[k], at = S.spot((FUJI.x + Math.cos(a) * near * FUJI.r) * U, (FUJI.y + Math.sin(a) * near * FUJI.r) * U, FUJI.base + FUJI.tall * Math.pow(1 - near, 1.6) + 1.2);
      if (at.x < -im.width || at.x > W + im.width || at.y < -im.height || at.y > H + im.height) continue;
      // and thin out in front of Biscuit, which is the one thing they mustn't hide
      g.globalAlpha = clamp((Math.hypot(at.x - me.x, at.y - me.y) - 24) / 90, .12, .94);
      g.drawImage(im, Math.round(at.x - im.width / 2), Math.round(at.y - im.height / 2));
    }
    g.globalAlpha = 1;
  }
  const glows = new Map();
  function glowOf(c) {
    const key = (c[0] >> 5) + (c[1] >> 5) * 8 + (c[2] >> 5) * 64;
    let q = glows.get(key);
    if (!q) {
      const top = Math.max(c[0], c[1], c[2]) || 1, r = c[0] / top, g = c[1] / top, b = c[2] / top, snap = v => Math.round(v / 20) * 20;
      q = { hot: [snap(255 * r + 30), snap(245 * g + 30), snap(230 * b + 40)].map(v => Math.min(255, v)), pool: [snap(255 * r), snap(214 * g), snap(170 * b)] };
      glows.set(key, q);
    }
    return q;
  }
  return { clouds, LOOKS, list, at, lookAtPixel, setup, setupSeasons, pixel, deckPixel, roadsFor, openSea, drawSea, weather, afterLight, update, now, glowOf, grain, bayer: (x, y) => BAYER[(y & 3) * 4 + (x & 3)] };
})();
