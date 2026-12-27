/* Everything that stands still on the land: towns, the city, the falls, bridges, set pieces, trees, fields. Buildings go into big
   meshes split into tiles, and plants are copies of a few meshes, so only what's near the camera is drawn. */
'use strict';
CP.Props = (() => {
  const U = CP.U, paints = MANIFEST.paints, Models = MANIFEST.models, { clamp, lerp, hash, fbm } = CP;
  const GLOW = new Set(['lamp', 'flame', 'flameCore', 'flameOuter', 'glassLit', 'lanternRed', 'lanternGold', 'lanternPale', 'vendLit', 'knLit', 'knCoral', 'knMint', 'knWhite']);
  // a paint by name; people bring their own colours along the first time
  const M = (name, rgb) => CP.Stack.material(name, rgb || paints[name] || [255, 0, 255], name === 'fallWater' ? 'water' : name === 'lakeWater' ? 'lake' : GLOW.has(name));
  const make = build => { const m = new CP.Mesh(); build(m); return m; };
  // vending: where every vending machine by a road or a pavement stands, [x, y, where] in units, for checking (prompt 80)
  const api = { M, make, chimneys: [], mills: [], wheels: [], mists: [], stalls: [], gates: [], places: PLAN.places, missed: [], vending: [] };
  function build() {
    const L = CP.Land, T = CP.Terrain, P = PLAN, NX = P.width, NY = P.height, TILE = 16, tiles = {};
    const H = (x, y) => L.heightAt(x * U, y * U);
    const meshFor = (x, y) => { const key = Math.floor(y / TILE) * 1000 + Math.floor(x / TILE); return tiles[key] || (tiles[key] = new CP.Mesh()); };
    // what's taken, two cells to a unit, so nothing gets built on anything else
    const TW = NX * 2, TH = NY * 2, taken = new Uint8Array(TW * TH);
    const isTaken = (x, y) => taken[clamp(Math.floor(y * 2), 0, TH - 1) * TW + clamp(Math.floor(x * 2), 0, TW - 1)] === 1;
    const take = (x0, y0, x1, y1) => {
      for (let y = Math.max(0, Math.floor(y0 * 2)); y <= Math.min(TH - 1, Math.floor(y1 * 2)); y++) for (let x = Math.max(0, Math.floor(x0 * 2)); x <= Math.min(TW - 1, Math.floor(x1 * 2)); x++) taken[y * TW + x] = 1;
    };
    // is this box clear to build on? rails: whether the railway counts, which it does unless something has to be placed the same way as before there was one
    // rails: true keeps clear of the loop line, the railway as it was when things were first laid out; 'all' of every line, which is how something
    // laid out as before finds out it would stand on a newer one, and is left out
    const free = (x0, y0, x1, y1, roadGap = 3, rails = true) => {
      if (x0 < 1 || y0 < 1 || x1 > NX - 1 || y1 > NY - 1) return false;
      for (let y = Math.floor(y0 * 2); y <= Math.floor(y1 * 2); y++) for (let x = Math.floor(x0 * 2); x <= Math.floor(x1 * 2); x++) if (taken[y * TW + x]) return false;
      for (let y = y0; y <= y1; y += .5) for (let x = x0; x <= x1; x += .5) {
        if (L.nearRoad(x * U, y * U, roadGap) || (rails && L.nearRail(x * U, y * U, roadGap + 4, rails !== 'all')) || L.shoreAt(x * U, y * U) < 12 || L.mountainAt(x * U, y * U) > .7 || L.wetAt(x * U, y * U) || L.iceAt(x * U, y * U)) return false;
      }
      return true;
    };
    const standing = (x0, y0, x1, y1) => T.addBox(x0 * U, y0 * U, (x1 - x0) * U, (y1 - y0) * U);
    // shapes that lie flat on the ground: whatever rides over them is always drawn on top
    const lying = (m, shapes) => { const from = m.ops.length; shapes(); for (let k = from; k < m.ops.length; k++) m.ops[k].flat = true; };
    // the same for a bridge's deck, which is cut into short pieces, so each can be in front of what's behind it and behind what's in front
    const decking = (m, tag, shapes) => { const from = m.ops.length; shapes(); for (let k = from; k < m.ops.length; k++) { m.ops[k].flat = m.ops[k].deck = true; m.ops[k].tag = tag; } };
    let seed = 1;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const pick = list => list[Math.floor(rnd() * list.length)];

    /* ---------- houses ---------- */
    const LS = CP.Look.LOOKS;
    const ROOFS = ['roofBrown', 'roofBrown', 'roofBlue', 'roofBlue', 'roofYellow', 'roofYellow', 'roofRed', 'roofOrange'], WALLS = ['plaster', 'plaster', 'plasterWarm', 'log'];
    function house(t, cx, cy) {
      const style = t.style, adobe = style === 'adobe', snowy = style === 'snow', w = adobe ? 1.9 + rnd() * 1 : 1.8 + rnd() * .8, d = 1.4 + rnd() * .6, x0 = cx - w / 2, y0 = cy - d / 2, x1 = cx + w / 2, y1 = cy + d / 2;
      if (!free(x0 - .4, y0 - .4, x1 + .4, y1 + .4, 2, false)) return false;
      // where it would stand on the railway, it's worked out all the same and left out, so that every house after it lands where it always has
      const ghost = !free(x0 - .4, y0 - .4, x1 + .4, y1 + .4, 2, 'all'), z = H(cx, cy), m = ghost ? new CP.Mesh() : meshFor(cx, cy);
      if (adobe) Models.block(m, M, { x: cx, y: y1, z, w, d, h: .84 + (rnd() < .3 ? .84 : 0), wall: rnd() < .5 ? 'adobe' : 'adobeDark', roof: 'adobeDark' });
      else {
        // since 0.231v, about one house in five in the farm villages is a modern one, two storeys in render with a balcony. It's worked out the
        // same either way, so nothing after it moves
        const modern = !snowy && !ghost && hash(cx * 3.1 + 7, cy * 1.7) < .2;
        const top = Models.house(modern ? new CP.Mesh() : m, M, { x: cx, y: y1, z, w, d, h: .72 + rnd() * .26, rise: .5 + rnd() * .2, ridge: rnd() < .5 ? 'x' : 'y', roof: snowy ? 'snow' : pick(ROOFS), roofB: snowy ? 'snowShade' : undefined, wall: snowy ? 'log' : pick(WALLS), doorX: (rnd() - .5) * .4 });
        if (modern) Models.modern(m, M, { x0, y0, x1, y1, face: 'S', z: H(cx, y1 - .2), floors: 2, kind: 'home', seed: hash(cx * 1.3, cy * 2.9), start: true, end: true });
        if (top && rnd() < .5) { const timer = rnd() * 3; if (!ghost && !modern) api.chimneys.push({ x: top.x * U, y: top.y * U, z: top.z, timer, after: t.wakes }); }
      }
      take(x0 - .4, y0 - .4, x1 + .4, y1 + .4);
      if (!ghost) standing(x0, y0, x1, y1);
      return true;
    }
    function shrine(x, y) {
      const z = H(x, y), m = meshFor(x, y);
      Models.chapel(m, M, x, y, z);
      standing(x - 1.7, y - 3.1, x + 1.7, y - .3);
      take(x - 1.9, y - 3.4, x + 1.9, y + 1.6);
    }
    function town(t) {
      let built = 0;
      const lines = L.roads.lines.filter(r => r.kind !== 'pier' && r.line.some(([x, y]) => Math.hypot(x / U - t.x, y / U - t.y) < t.r));
      // the heart of the town first: a well on its square, and the chapel if it's big enough
      if (t.style === 'snow') {
        for (let k = 0; k < 3; k++) {
          const a = k * 2.2 + .5, x = t.x + Math.cos(a) * 7, y = t.y + Math.sin(a) * 6;
          if (free(x - 1, y - 1.1, x + 1, y + .2, 2)) { Models.igloo(meshFor(x, y), M, x, y, H(x, y)); take(x - 1, y - 1.1, x + 1, y + .2); standing(x - .6, y - .95, x + .6, y); }
        }
      }
      for (const [dx, dy, what] of [[-3, -4.5, 'well'], [3.5, -5, 'shrine'], [-6.5, 3, 'carp']]) {
        if (what === 'shrine' && t.houses < 12) continue;
        if (what === 'carp' && (t.style === 'snow' || t.quiet)) continue;
        const x = t.x + dx, y = t.y + dy, w = what === 'shrine' ? 1.9 : .6, deep = what === 'shrine' ? 3.4 : .9;
        if (!free(x - w, y - deep, x + w, y + (what === 'shrine' ? 1.6 : .3), 2)) continue;
        if (what === 'well') { Models.well(meshFor(x, y), M, x, y, H(x, y)); standing(x - .32, y - .32, x + .32, y + .32); take(x - w, y - deep, x + w, y + .3); }
        else if (what === 'carp') { Models.carpPole(meshFor(x, y), M, x, y, H(x, y)); standing(x - .1, y - .1, x + .1, y + .1); take(x - w, y - deep, x + w, y + .3); }
        else shrine(x, y);
      }
      // then along its roads, mostly on the far side, so a building rarely stands between you and the road
      for (const road of lines) for (let n = 0; n < road.line.length && built < t.houses; n += 7) {
        const [px, py] = road.line[n], q = road.line[Math.min(road.line.length - 1, n + 1)], dx = q[0] - px, dy = q[1] - py, len = Math.hypot(dx, dy) || 1, ux = -dy / len, uy = dx / len, x = px / U, y = py / U;
        if (Math.hypot(x - t.x, y - t.y) > t.r) continue;
        const sides = uy < 0 ? [1, -1] : [-1, 1];
        for (const side of sides) {
          const off = road.half / U + 1.5 + rnd() * .9, north = uy * side < 0;
          if (!north && rnd() < .7) continue;
          if (house(t, x + ux * side * (north ? off : off + 4.5), y + uy * side * (north ? off : off + 4.5))) built++;
          if (built >= t.houses) break;
        }
      }
      for (let k = 0; k < 80 && built < t.houses; k++) {
        const a = rnd() * 6.283, d = 4 + rnd() * t.r;
        if (house(t, t.x + Math.cos(a) * d, t.y + Math.sin(a) * d)) built++;
      }
    }

    /* ---------- the city: rows of buildings, each facing south over its street ---------- */
    const CITY_WALLS = ['wallCream', 'wallCream', 'wallPeach', 'wallPeach', 'wallGold', 'wallRose', 'wallMint', 'wallBlue', 'wallBrick'], AWNINGS = ['awningRed', 'awningRed', 'awningGreen', 'awningBlue', 'awningGold'];
    const TILES = [['tileRed', 'tileRedB'], ['tileRed', 'tileRedB'], ['tileRed', 'tileRedB'], ['tileBlue', 'tileBlueB'], ['tileBlue', 'tileBlueB'], ['tileBrown', 'tileBrownB'], ['tileSlate', 'tileSlateB'], ['tileOchre', 'tileOchreB']];
    const SLATES = [['tileSlate', 'tileSlateB'], ['tileBlue', 'tileBlueB'], ['tileBlue', 'tileBlueB'], ['tileRed', 'tileRedB']];
    const extraBeds = [], cityTrees = [], onPavement = [], newTrees = [];
    // a pale stone plot under and in front of a building, stopping short of the road
    function pave(x0, y0, x1, y1) {
      const G = L.ground, c = G.CELL;
      for (let py = y0 * U; py < y1 * U; py += c) for (let px = x0 * U; px < x1 * U; px += c) {
        if (L.onRoad(px, py) || L.shoreAt(px, py) < 6) continue;
        const i = Math.floor(px / c), j = Math.floor(py / c), at = (j * G.GW + i) * 4, n = 1 + (CP.noise(px / 5, py / 5) - .5) * .1, band = (Math.floor(i / 8) + Math.floor(j / 6)) % 2 ? 198 : 186;
        G.g[at] = band * n; G.g[at + 1] = (band - 4) * n; G.g[at + 2] = (band - 12) * n;
        G.decal[j * G.GW + i] = 1;
      }
    }
    function cityBlock(cx, front, w, deep, d) {
      const x0 = cx - w / 2, x1 = cx + w / 2, y0 = front - deep;
      if (!free(x0, y0 - .3, x1, front, 3, false)) return false;
      // one that would stand on the railway is worked out all the same and left out, so that every building after it lands where it always has
      const ghost = !free(x0, y0 - .3, x1, front, 3, 'all');
      const z = H(cx, front - .3), floors = d.floors[0] + Math.floor(rnd() * (d.floors[1] - d.floors[0] + 1)), style = rnd(), gable = style < .38, tiled = style < .94, [roof, roofB] = pick(d.slate ? SLATES : TILES);
      if (oldCity) {
        // the same dice as when it was built, in the same order, so that everything after it lands where it always has
        pick(CITY_WALLS);
        if (rnd() < d.shops) pick(AWNINGS);
        if (tiled && !gable) rnd();
        take(x0, y0 - .3, x1, front);
        return true;
      }
      const smoke = Models.block(ghost ? new CP.Mesh() : meshFor(cx, front), M, { x: cx, y: front, z, w: w - .05, d: deep, h: floors * .84, wall: pick(CITY_WALLS), shop: rnd() < d.shops ? pick(AWNINGS) : null, gable, pitched: !tiled ? 0 : gable ? .8 + w * .15 : .8 + rnd() * .35, roof: tiled ? roof : 'roofFlat', roofB, dormers: !gable && w > 3.1 ? (w > 4.4 ? 2 : 1) : 0 });
      if (smoke && rnd() < .2) { const timer = rnd() * 3; if (!ghost) api.chimneys.push({ x: smoke.x * U, y: smoke.y * U, z: smoke.z, timer }); }
      if (!ghost) pave(x0 - .5, y0 - .3, x1 + .5, front + 1.25);
      take(x0, y0 - .3, x1, front);
      if (!ghost) standing(x0, y0, x1, front);
      return true;
    }
    const sizeOf = d => [lerp(d.wide[0], d.wide[1], rnd()), lerp(d.deep[0], d.deep[1], rnd())];
    function district(d) {
      const inside = (x, y) => x > d.x0 && x < d.x1 && y > d.y0 && y < d.y1;
      for (const road of L.roads.lines) {
        if ((road.kind !== 'street' && road.kind !== 'highway') || road.ring) continue;
        const off = road.half / U + 1.3;
        for (let n = 1; n < road.line.length - 1; n++) {
          const [px, py] = road.line[n], x = px / U, y = py / U;
          if (!inside(x, y)) continue;
          const tx = road.line[n + 1][0] - road.line[n - 1][0], ty = road.line[n + 1][1] - road.line[n - 1][1], len = Math.hypot(tx, ty) || 1, [w, deep] = sizeOf(d);
          if (Math.abs(ty / len) < .55) {
            if (cityBlock(x + w / 2 * Math.sign(tx), y - off, w, deep, d)) n += Math.ceil(w * U / 5) - 1;
          } else {
            // a street running north-south gets a house on each side, end on
            let placed = false;
            for (const side of [-1, 1]) if (cityBlock(x + side * (off + w / 2), y, w, deep, d)) placed = true;
            if (placed) n += Math.ceil((deep + 1.4) * U / 5);
          }
        }
      }
    }
    // the space left between the rows, built on from the south, with a little yard in front of each house and a plot here and there left as a garden
    function fillIn(d) {
      const behind = 2, yard = 1.8;
      for (let y = d.y1; y > d.y0 + 3; y -= 1) {
        let x = d.x0;
        while (x < d.x1 - 3) {
          const [w, deep] = sizeOf(d);
          // laid out as if there were no railway, so the city stays the same either side of it
          if (x + w > d.x1 || !free(x, y - deep - behind, x + w, y + yard, 3, false)) { x += .5; continue; }
          if (rnd() < d.gardens) {
            take(x, y - deep, x + w, y);
            if (free(x, y - deep, x + w, y, 3)) {
              cityTrees.push([x + w * .3, y - deep * .4]);
              if (w > 4) cityTrees.push([x + w * .75, y - deep * .7]);
              extraBeds.push([x + w * .6, y - deep * .4, Math.min(w, deep) * .4]);
            }
          } else cityBlock(x + w / 2, y, w, deep, { ...d, shops: d.shops * .35 });
          x += w + (rnd() < .5 ? .05 : .7 + rnd());
        }
      }
    }
    /* ---------- the modern city ---------- */
    // Since 0.230v the city is modern Japanese buildings, wall to wall in rows along its streets, each facing its street, with an alley now and
    // then into the yards behind, and the space between the rows built on too, in short rows facing south with a yard in front. A few of the old
    // timber shop-houses stay in Old Town. The old city is still worked out first (oldCity), and left out, so that everything after it lands
    // where it always has. This one has dice of its own, and a finer grid, four cells to a unit, so buildings can stand wall to wall
    const oldCity = true, cityLots = [], CW = NX * 4, CH = NY * 4;
    let newCity = null;
    // is this spot under one of the new buildings? Trees, rocks and the like laid out after the city leave themselves out there
    const underNew = (x, y, r = 0) => {
      if (!newCity) return false;
      for (const [a, b] of [[x, y], [x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]]) if (newCity[clamp(Math.floor(b * 4), 0, CH - 1) * CW + clamp(Math.floor(a * 4), 0, CW - 1)] === 1) return true;
      return false;
    };
    function modernCity(before) {
      let cs = 20261109;
      const r = () => { cs = (cs * 1664525 + 1013904223) >>> 0; return cs / 4294967296; }, snap = v => Math.round(v * 4) / 4;
      // the dice start afresh from where they're rolled: each row of buildings, each row between them, and each plot. So a change to one road
      // only changes the buildings along it, not every one laid out after it, as it did till prompt 19
      const reseed = (...v) => { let h = 2166136261; for (const x of v) { h ^= Math.round(x * 4) | 0; h = Math.imul(h, 16777619) >>> 0; } cs = h; r(); };
      // 1: a building. 2: ground kept open, a yard or an alley
      const mine = newCity = new Uint8Array(CW * CH), E = 1e-4;
      const each = (x0, y0, x1, y1, fn) => {
        for (let j = Math.max(0, Math.floor(y0 * 4 + E)); j < Math.min(CH, Math.ceil(y1 * 4 - E)); j++) for (let i = Math.max(0, Math.floor(x0 * 4 + E)); i < Math.min(CW, Math.ceil(x1 * 4 - E)); i++) if (fn(j * CW + i) === true) return true;
        return false;
      };
      const mark = (x0, y0, x1, y1, v = 1) => each(x0, y0, x1, y1, k => { if (v === 1 || !mine[k]) mine[k] = v; });
      // clear to build on: nothing there before the old city, nothing of the new one yet, and no road, railway, water or cliff
      const clear = (x0, y0, x1, y1) => {
        if (x0 < 1 || y0 < 1 || x1 > NX - 1 || y1 > NY - 1) return false;
        if (each(x0, y0, x1, y1, k => mine[k] > 0)) return false;
        for (let j = Math.floor(y0 * 2 + E); j < Math.ceil(y1 * 2 - E); j++) for (let i = Math.floor(x0 * 2 + E); i < Math.ceil(x1 * 2 - E); i++) if (before[j * TW + i]) return false;
        const nx = Math.max(1, Math.ceil((x1 - x0) / .45)), ny = Math.max(1, Math.ceil((y1 - y0) / .45));
        for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) {
          const px = lerp(x0 + .06, x1 - .06, a / nx) * U, py = lerp(y0 + .06, y1 - .06, b / ny) * U;
          if (L.nearRoad(px, py, 3) || L.nearRail(px, py, 7) || L.shoreAt(px, py) < 12 || L.mountainAt(px, py) > .7 || L.wetAt(px, py) || L.iceAt(px, py)) return false;
        }
        return true;
      };
      // where people stand, the post boxes, the cameras and the signposts stay clear, with room round them
      for (const p of Object.values(P.people)) mark(p.x - 1.4, p.y - 1.4, p.x + 1.4, p.y + 1.4, 2);
      for (const [x, y] of P.boxes) mark(x - 1.6, y - 1.6, x + 1.6, y + 1.6, 2);
      for (const q of P.photos) { mark(q.x - 1.6, q.y - 1.6, q.x + 1.6, q.y + 1.6, 2); if (q.look) mark(q.look[0] - 1, q.look[1] - 1, q.look[0] + 1, q.look[1] + 1, 2); }
      for (const s of P.signposts) mark(s.x - 1, s.y - 1, s.x + 1, s.y + 1, 2);
      for (const [x0, y0, x1, y1] of onPavement) mark(x0, y0, x1, y1, 2);
      // the middle of every roundabout
      for (const ring of Object.values(P.rings)) mark(ring.x - ring.r - 1.5, ring.y - ring.r - 1.5, ring.x + ring.r + 1.5, ring.y + ring.r + 1.5, 2);
      // and where a crowd stands, at the festival and the homecoming
      for (const c of P.crowds) for (const [x, y] of c.spots || []) mark(x - .8, y - .8, x + .8, y + .8, 2);
      const lots = cityLots;
      // a building's frontage, along its street: narrow ones mostly, as in any Japanese town
      const frontage = () => snap(r() < .55 ? 2.25 + r() * 1.25 : 3.5 + r() * 1.5);
      /* the rows along the streets */
      for (const d of P.districts) {
        const inside = (x, y) => x > d.x0 && x < d.x1 && y > d.y0 && y < d.y1;
        for (const road of L.roads.lines) {
          if ((road.kind !== 'street' && road.kind !== 'highway') || road.ring) continue;
          const off = road.half / U + 1.3, pts = road.line.map(([x, y]) => [x / U, y / U]), runs = [];
          // the road in runs that go mostly east-west, or mostly north-south
          let cur = null;
          for (let n = 2; n < pts.length - 2; n++) {
            const tx = pts[n + 2][0] - pts[n - 2][0], ty = pts[n + 2][1] - pts[n - 2][1], ew = Math.abs(tx) >= Math.abs(ty);
            if (!inside(pts[n][0], pts[n][1])) { cur = null; continue; }
            if (!cur || cur.ew !== ew) runs.push(cur = { ew, pts: [] });
            cur.pts.push(pts[n]);
          }
          for (const run of runs) if (run.pts.length > 6) for (const side of [-1, 1]) row(run, side, off, d);
        }
      }
      function row(run, side, off, d) {
        // A: the way the row runs, B: across it. side -1: the north or west side of the road, +1: the south or east
        const A = run.ew ? 0 : 1, B = 1 - A, ps = run.pts.slice().sort((p, q) => p[A] - q[A]), a0 = ps[0][A], a1 = ps[ps.length - 1][A];
        const face = run.ew ? (side < 0 ? 'S' : 'N') : (side < 0 ? 'E' : 'W');
        // the line of the fronts: as close to the road as the road allows anywhere along the building
        const frontAt = (s0, s1) => {
          let best = null;
          for (const p of ps) if (p[A] >= s0 - .5 && p[A] <= s1 + .5) best = best === null ? p[B] : side < 0 ? Math.min(best, p[B]) : Math.max(best, p[B]);
          return best === null ? null : side < 0 ? Math.floor((best - off) * 4) / 4 : Math.ceil((best + off) * 4) / 4;
        };
        const boxOf = (s, w, front, deep) => {
          const u0 = s, u1 = s + w, v0 = side < 0 ? front - deep : front, v1 = side < 0 ? front : front + deep;
          return run.ew ? [u0, v0, u1, v1] : [v0, u0, v1, u1];
        };
        reseed(ps[0][0], ps[0][1], side, run.ew ? 1 : 2, P.districts.indexOf(d));
        let s = snap(a0 + .3), sinceAlley = 0, alleyEvery = 5 + Math.floor(r() * 5), gap = true, last = null;
        while (s < a1 - 2) {
          let placed = null;
          const want = frontage(), deepWant = snap(lerp(d.deep[0], d.deep[1] + .6, r()));
          for (let w = want; w >= 2 && !placed; w -= .5) for (let deep = deepWant; deep >= 2.5 && !placed; deep -= .5) {
            const front = frontAt(s, s + w);
            if (front === null) break;
            const box = boxOf(s, w, front, deep);
            if (clear(...box)) placed = { box, w, deep, front };
          }
          if (!placed) { if (last && !gap) last.end = true; gap = true; s += .5; continue; }
          const [x0, y0, x1, y1] = placed.box;
          last = { x0, y0, x1, y1, face, street: true, start: gap, end: false, d };
          lots.push(last);
          mark(x0, y0, x1, y1);
          gap = false;
          s += placed.w;
          // now and then an alley between two buildings, into the yards behind
          if (++sinceAlley >= alleyEvery) {
            const w = snap(1 + r() * .5), front = frontAt(s, s + w);
            if (front !== null) mark(...boxOf(s, w, front, 6), 2);
            last.end = true;
            gap = true;
            s += w;
            sinceAlley = 0;
            alleyEvery = 5 + Math.floor(r() * 5);
          }
        }
        if (last) last.end = true;
      }
      /* the space between the rows: short rows facing south, a few buildings each, with a yard in front and an alley at each end */
      for (const d of P.districts) {
        if (!d.fill) continue;
        for (let y = snap(d.y1); y > d.y0 + 3; y -= .5) {
          reseed(y, P.districts.indexOf(d), 7);
          let x = snap(d.x0);
          while (x < d.x1 - 2) {
            const deep = snap(lerp(d.deep[0], d.deep[1], r())), ws = [], n = 2 + Math.floor(r() * 3);
            let w = 0;
            for (let k = 0; k < n; k++) { const q = snap(2.25 + r() * 1.75); ws.push(q); w += q; }
            while (ws.length && !(x + w <= d.x1 && clear(x, y - deep - .75, x + w, y + 1.5))) w -= ws.pop();
            if (!ws.length) { x += .5; continue; }
            // now and then the plot's a little garden instead, or somewhere to park
            if (r() < d.gardens * .5) { mark(x, y - deep, x + w, y + 1.5, 2); lots.push({ x0: x, y0: y - deep, x1: x + w, y1: y, garden: true, d }); x += w + .75; continue; }
            let at = x;
            ws.forEach((q, k) => { lots.push({ x0: at, y0: y - deep, x1: at + q, y1: y, face: 'S', street: false, start: k === 0, end: k === ws.length - 1, d }); at += q; });
            mark(x, y - deep, x + w, y);
            mark(x, y, x + w, y + 1.5, 2);
            x += w + snap(1 + r() * .75);
          }
        }
      }
      /* what stands on each plot */
      const along = l => (l.face === 'S' || l.face === 'N' ? l.x1 - l.x0 : l.y1 - l.y0);
      // the convenience stores first: on a corner, wide enough for the name, as near as can be to a station or a square, one or two to a district,
      // and never two close together
      const busy = [[322, 222], [324, 177], [373, 161], [373, 205], [338, 122], [404, 222]], kept = [];
      for (const d of P.districts) {
        const want = d.konbini === undefined ? 1 : d.konbini, near = l => Math.min(...busy.map(([x, y]) => Math.hypot((l.x0 + l.x1) / 2 - x, (l.y0 + l.y1) / 2 - y)));
        const spots = lots.filter(l => l.d === d && l.street && (l.start || l.end) && along(l) >= 3.75).sort((a, b) => near(a) - near(b));
        let made = 0;
        for (const l of spots) {
          if (made >= want) break;
          const cx = (l.x0 + l.x1) / 2, cy = (l.y0 + l.y1) / 2;
          if (kept.some(([x, y]) => Math.hypot(x - cx, y - cy) < 26)) continue;
          l.type = 'konbini';
          kept.push([cx, cy]);
          // a convenience store has two machines outside
          api.vending.push([cx, cy, 'store'], [cx, cy, 'store']);
          made++;
        }
      }
      for (const l of lots) {
        if (l.garden || l.type) continue;
        const d = l.d;
        reseed(l.x0, l.y0, l.x1, l.y1);
        // in Old Town, now and then one of the old timber shop-houses is still standing
        if (l.street && d.old && l.face === 'S' && r() < d.old) l.type = 'old';
        else if (l.street && along(l) >= 3.75 && r() < .2) l.type = 'apartment';
        else l.type = r() < (l.street ? d.shops : d.shops * .2) ? 'shop' : 'home';
        const t = l.type;
        l.floors = t === 'apartment' ? Math.max(4, d.floors[1] + 1) + (r() < .3 ? 1 : 0) : l.street ? Math.max(2, d.floors[0] + Math.floor(r() * (d.floors[1] - d.floors[0] + 2))) : 2 + (r() < .35 ? 1 : 0);
        if (t === 'old') l.floors = Math.min(3, l.floors);
        l.seed = hash(l.x0 * 7.13 + l.y1 * 3.1, l.y0 * 5.7 + l.x1 * 1.3);
      }
      for (const l of lots) if (l.type === 'konbini') { reseed(l.x0, l.y0, l.x1, l.y1, 3); l.floors = 1 + (r() < .7 ? 1 + Math.floor(r() * 2) : 0); l.seed = hash(l.x0 * 7.13 + l.y1 * 3.1, l.y0 * 5.7 + l.x1 * 1.3); }
      // what each shop sells: never the same as the shop next door
      const SHOPS = Models.modernShops;
      let lastShop = -1;
      for (const l of lots) {
        if (l.type !== 'shop') { if (l.start) lastShop = -1; continue; }
        reseed(l.x0, l.y0, l.x1, l.y1, 5);
        let k = Math.floor(r() * SHOPS.length);
        if (SHOPS[k].text === (SHOPS[lastShop] || {}).text) k = (k + 1 + Math.floor(r() * (SHOPS.length - 1))) % SHOPS.length;
        if (SHOPS[k].text === (SHOPS[lastShop] || {}).text) k = (k + 1) % SHOPS.length;
        l.shop = SHOPS[k];
        lastShop = k;
      }
      /* and up they go */
      const OLD_WALLS = ['wallCream', 'wallPeach', 'wallGold', 'wallRose', 'wallMint', 'wallBlue', 'wallBrick'], occluders = [];
      for (const l of lots) {
        if (l.garden) { const cx = (l.x0 + l.x1) / 2, cy = (l.y0 + l.y1) / 2; newTrees.push([cx - (l.x1 - l.x0) * .2, cy]); if (l.x1 - l.x0 > 3.5) newTrees.push([cx + (l.x1 - l.x0) * .25, cy - .4]); continue; }
        const mid = { S: [(l.x0 + l.x1) / 2, l.y1 - .3], N: [(l.x0 + l.x1) / 2, l.y0 + .3], E: [l.x1 - .3, (l.y0 + l.y1) / 2], W: [l.x0 + .3, (l.y0 + l.y1) / 2] }[l.face], z = H(mid[0], mid[1]);
        if (l.type === 'old') {
          const w = l.x1 - l.x0, cx = (l.x0 + l.x1) / 2, tiles = l.d.slate ? SLATES : TILES, [roof, roofB] = tiles[Math.floor(hash(l.seed, 2) * tiles.length)], gable = hash(l.seed, 3) < .38;
          Models.block(meshFor(cx, l.y1), M, { x: cx, y: l.y1, z, w: w - .05, d: l.y1 - l.y0, h: l.floors * .84, wall: OLD_WALLS[Math.floor(hash(l.seed, 4) * OLD_WALLS.length)], shop: hash(l.seed, 5) < l.d.shops ? AWNINGS[Math.floor(hash(l.seed, 6) * AWNINGS.length)] : null, gable, pitched: gable ? .8 + w * .15 : .9, roof, roofB, dormers: 0 });
          occluders.push([l.x0, l.y0, l.x1, l.y1, z - .6, z + l.floors * .84 + Math.min(1.2, (l.y1 - l.y0) * .27)]);
        } else {
          const made = Models.modern(meshFor((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2), M, { x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1, face: l.face, z, floors: l.floors, kind: l.type, seed: l.seed, start: l.start, end: l.end, shop: l.shop, noStair: stairOnRoad(l) });
          occluders.push([l.x0, l.y0, l.x1, l.y1, z - .6, made.top]);
        }
        standing(l.x0, l.y0, l.x1, l.y1);
        // the pavement: under it, round it a little, and out in front as far as the road
        const out = l.street ? 1.6 : 1.5, [px0, py0, px1, py1] = { S: [l.x0 - .3, l.y0 - .3, l.x1 + .3, l.y1 + out], N: [l.x0 - .3, l.y0 - out, l.x1 + .3, l.y1 + .3], E: [l.x0 - .3, l.y0 - .3, l.x1 + out, l.y1 + .3], W: [l.x0 - out, l.y0 - .3, l.x1 + .3, l.y1 + .3] }[l.face];
        pave(px0, py0, px1, py1);
      }
      api.cityLots = lots;
      // where a building's outside stair would go, beside its end wall (as in Models.modern), and whether any of it is over a road: two stood out
      // over the lane, east and west of the clock tower (0.255v)
      function stairOnRoad(l) {
        const side = l.start ? -1 : l.end ? 1 : 0;
        if (!side) return false;
        const ns = l.face === 'S' || l.face === 'N', W = ns ? l.x1 - l.x0 : l.y1 - l.y0, D = ns ? l.y1 - l.y0 : l.x1 - l.x0;
        const at = { S: (u, v) => [l.x0 + u, l.y1 - v], N: (u, v) => [l.x1 - u, l.y0 + v], E: (u, v) => [l.x1 - v, l.y1 - u], W: (u, v) => [l.x0 + v, l.y0 + u] }[l.face];
        const u0 = side < 0 ? -.85 : W + .25, u1 = side < 0 ? -.25 : W + .85, v0 = Math.max(.6, D - 2.4) - .7, v1 = D - .3;
        for (let a = 0; a <= 4; a++) for (let b = 0; b <= 6; b++) { const [x, y] = at(lerp(u0, u1, a / 4), lerp(v0, v1, b / 6)); if (L.onRoad(x * U, y * U)) return true; }
        return false;
      }
      // every building as a box, so the painter knows what hides a light behind it
      CP.Stack.occluders = occluders;
    }
    // a vending machine, facing the way it's told, as near as it can
    function vendingAt(x, y, z, fx, fy, where = 'road') {
      api.vending.push([x, y, where]);
      const sideways = Math.abs(fx) > Math.abs(fy);
      Models.vending(meshFor(x, y), M, x, y, z, sideways ? Math.sign(fx) : 0, sideways ? 0 : Math.sign(fy) || 1, hash(x, y) < .5 ? 'vendRed' : 'vendBlue');
      standing(x - .3, y - .3, x + .3, y + .3);
      onPavement.push([x - .3, y - .3, x + .3, y + .3]);
    }
    // things on the pavements: benches, tubs of flowers, cafe tables outside the shops, and a tree where the view allows
    function streetLife() {
      const CAFES = ['awningRed', 'awningBlue', 'awningGold', 'awningGreen'];
      for (const road of L.roads.lines) {
        if (road.kind !== 'street' || road.ring) continue;
        let wait = 8;
        for (let n = 2; n < road.line.length - 2; n++) {
          if (road.wet[n] || --wait > 0) continue;
          wait = 16 + Math.floor(rnd() * 22);
          const [ax, ay] = road.line[n], [bx, by] = road.line[n + 1], len = Math.hypot(bx - ax, by - ay) || 1, ux = -(by - ay) / len, uy = (bx - ax) / len, side = rnd() < .5 ? 1 : -1, reach = (road.half + 9) / U, x = ax / U + ux * side * reach, y = ay / U + uy * side * reach, roll = rnd();
          if (!free(x - .55, y - .3, x + .55, y + .3, 1)) continue;
          const z = H(x, y), m = meshFor(x, y);
          if (roll < .24) { vendingAt(x, y, z, -ux * side, -uy * side, 'street'); take(x - .6, y - .6, x + .6, y + .6); }
          else if (roll < .42) { Models.planter(m, M, x, y, z); standing(x - .26, y - .26, x + .26, y + .26); take(x - .4, y - .4, x + .4, y + .4); onPavement.push([x - .26, y - .26, x + .26, y + .26]); }
          else if (roll < .6) { Models.bench(m, M, x, y, z); standing(x - .55, y - .2, x + .55, y + .12); take(x - .6, y - .3, x + .6, y + .3); onPavement.push([x - .55, y - .2, x + .55, y + .12]); }
          else if (roll < .82 && free(x - 1.1, y - 1.2, x + 1.1, y + .3, 1)) { Models.cafe(m, M, x, y + .4, z, { paint: pick(CAFES) }); standing(x - .5, y - .6, x + .5, y + .2); take(x - 1.1, y - 1.2, x + 1.1, y + .4); onPavement.push([x - .9, y - 1, x + .9, y + .3]); }
          else if (Math.abs(uy) > .7 && uy * side > 0) { cityTrees.push([x, y]); take(x - .6, y - .6, x + .6, y + .6); }
        }
      }
    }
    // the harbour's stone edge: a wall going down into the water, a pale lip along the top, iron bollards and old tyres
    function quayWall(q) {
      const line = L.spline(q.line, 1), wall = M('wallStone'), low = M('wallStoneDark'), cap = M('wallCap');
      for (let n = 0; n < line.length - 1; n++) {
        const a = line[n], b = line[n + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        let nx = -dy / len, ny = dx / len;
        if (L.sampleOf(L.S, mx + nx * 2, my + ny * 2) > L.sampleOf(L.S, mx - nx * 2, my - ny * 2)) { nx = -nx; ny = -ny; }
        if (L.onRoad(mx * U, my * U)) continue;
        const m = meshFor(mx, my), top = Math.max(H(mx - nx * 1.6, my - ny * 1.6), .6) + .03, out = .34, ax = a[0] + nx * out, ay = a[1] + ny * out, bx = b[0] + nx * out, by = b[1] + ny * out, normal = [nx, ny, .1], inland = 1.1;
        lying(m, () => {
          m.face([[ax, ay, -.7], [bx, by, -.7], [bx, by, top], [ax, ay, top]], wall, { normal });
          m.face([[ax + nx * .02, ay + ny * .02, -.7], [bx + nx * .02, by + ny * .02, -.7], [bx + nx * .02, by + ny * .02, .24], [ax + nx * .02, ay + ny * .02, .24]], low, { normal });
          m.face([[ax, ay, top], [bx, by, top], [b[0] - nx * inland, b[1] - ny * inland, top], [a[0] - nx * inland, a[1] - ny * inland, top]], cap, { normal: [0, 0, 1] });
        });
        if (n % 5 === 0) {
          const px = mx - nx * .1, py = my - ny * .1;
          m.tube([px, py, top], [px, py, top + .3], .1, .08, M('coal'), { sides: 6 });
          m.ball([px, py, top + .32], .11, M('coal'), { level: 0 });
        }
        if (n % 7 === 3) m.tube([ax + nx * .05, ay + ny * .05, top - .5], [ax + nx * .16, ay + ny * .16, top - .5], .2, .2, M('tyre'), { sides: 8 });
      }
    }
    // the stone face of a terrace, with arches and banners, and a gap wherever a road comes through
    function retaining(wall) {
      const line = L.spline(wall.line, 1), stone = M('wallStone'), low = wall.low - .45, top = wall.top + .14, step = line.length;
      // where it stops: a road, the railway, or broad steps. A bit left between the railway and another gap, too short to look like a wall, goes too
      const gap = line.slice(1).map((b, n) => {
        const mx = (line[n][0] + b[0]) / 2, my = (line[n][1] + b[1]) / 2;
        return L.nearRail(mx * U, my * U, 22) ? 'rail' : L.nearRoad(mx * U, my * U, 22) || P.stairs.some(q => Math.abs(mx - q.x) < q.wide / 2 && my > q.north && my < q.south) ? 'road' : null;
      });
      for (let n = 0; n < gap.length; ) {
        if (gap[n]) { n++; continue; }
        let e = n;
        while (e + 1 < gap.length && !gap[e + 1]) e++;
        if (e - n < 6 && (gap[n - 1] === 'rail' || gap[e + 1] === 'rail')) for (let k = n; k <= e; k++) gap[k] = 'rail';
        n = e + 1;
      }
      for (let n = 0; n < step - 1; n++) {
        const a = line[n], b = line[n + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        let nx = -uy, ny = ux;
        // it faces outwards from the middle of the terrace, or else south
        if (wall.around ? nx * (mx - wall.around[0]) + ny * (my - wall.around[1]) < 0 : ny < 0) { nx = -nx; ny = -ny; }
        if (gap[n]) continue;
        const m = meshFor(mx, my), ax = a[0] + nx * .5, ay = a[1] + ny * .5, bx = b[0] + nx * .5, by = b[1] + ny * .5, normal = [nx, ny, .08], out = (t, f) => [ax + (bx - ax) * t + nx * f, ay + (by - ay) * t + ny * f];
        m.face([[ax, ay, low], [bx, by, low], [bx, by, top], [ax, ay, top]], stone, { normal });
        const [c0x, c0y] = out(0, .03), [c1x, c1y] = out(1, .03);
        m.face([[c0x, c0y, low], [c1x, c1y, low], [c1x, c1y, low + .75], [c0x, c0y, low + .75]], M('wallStoneDark'), { normal });
        m.tube([ax, ay, top + .08], [bx, by, top + .08], .17, .17, M('wallCap'), { sides: 4, caps: false });
        if (n % 2 === 0) m.box(ax - .14, ay - .14, top, ax + .14, ay + .14, top + .4, M('wallCap'));
        const beat = n % 12;
        // a dark arch, standing on the ground
        if (beat === 3 && wall.top - wall.low > 1.2 && !wall.plain) {
          const cx = ax + nx * .05, cy = ay + ny * .05, r = .72, base = wall.low + .02, tall = (wall.top - wall.low) * .4;
          m.face(Array.from({ length: 10 }, (_, k) => { const q = Math.PI - k / 9 * Math.PI; return [cx + ux * Math.cos(q) * r, cy + uy * Math.cos(q) * r, base + tall + Math.sin(q) * r]; }), M('archDark'), { normal });
          m.face([[cx - ux * r, cy - uy * r, base], [cx + ux * r, cy + uy * r, base], [cx + ux * r, cy + uy * r, base + tall], [cx - ux * r, cy - uy * r, base + tall]], M('archDark'), { normal });
        }
        // a red banner with a gold edge
        if (beat === 9 && !wall.plain) {
          const cx = ax + nx * .09, cy = ay + ny * .09, r = .36, t0 = wall.top - .02, t1 = t0 - Math.min(1.25, (wall.top - wall.low) * .72);
          m.face([[cx - ux * r, cy - uy * r, t1], [cx + ux * r, cy + uy * r, t1], [cx + ux * r, cy + uy * r, t0], [cx - ux * r, cy - uy * r, t0]], M('bannerRed'), { normal, sway: .012 });
          m.face([[cx - ux * r, cy - uy * r, t1], [cx + ux * r, cy + uy * r, t1], [cx, cy, t1 - .3]], M('bannerRed'), { normal, sway: .012 });
          m.face([[cx - ux * r + nx * .01, cy - uy * r + ny * .01, t0 - .18], [cx + ux * r + nx * .01, cy + uy * r + ny * .01, t0 - .18], [cx + ux * r + nx * .01, cy + uy * r + ny * .01, t0], [cx - ux * r + nx * .01, cy - uy * r + ny * .01, t0]], M('gold'), { normal });
          m.ball([cx + nx * .02, cy + ny * .02, (t0 + t1) / 2], .13, M('gold'), { level: 0 });
        }
      }
    }

    /* ---------- water that stands or falls ---------- */
    function waterfall() {
      const f = P.fall, m = meshFor(f.x, f.foot), water = M('fallWater'), rock = M('cliffRock'), rockB = M('cliffRockB'), foam = M('foam');
      take(f.x - f.width - 2, f.top - 3, f.x + f.width + 2, f.foot + 3);
      // a sheet of water draped over the rock, its edges uneven, from y0 to y1: [where it begins, ends, how far out, how far off the middle]
      const sheet = (y0, y1, wide, off, seedAt) => {
        const rows = Math.max(3, Math.ceil((y1 - y0) * 2.5)), columns = Math.max(2, Math.ceil(wide * 1.6));
        for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
          const ya = lerp(y0, y1, r / rows), yb = lerp(y0, y1, (r + 1) / rows), edge = (y, side) => wide * (1 + (CP.noise(y * 1.1 + seedAt, side * 3 + seedAt) - .5) * .34) * side;
          const across = (y, t) => { const left = edge(y, -1), right = edge(y, 1); return f.x + off + lerp(left, right, t); };
          // lit by how steep it really is there, so the rows don't flick between flat and steep and come out as stripes (prompt 19)
          const pt = (y, t) => { const x = across(y, t); return [x, y, Math.max(H(x, y), -.02) + .07]; }, steep = clamp((H(f.x + off, ya) - H(f.x + off, yb)) / ((yb - ya) || 1), 0, 1.2), n = Math.hypot(steep, 1);
          m.face([pt(ya, c / columns), pt(ya, (c + 1) / columns), pt(yb, (c + 1) / columns), pt(yb, c / columns)], water, { normal: [0, steep / n, 1 / n] });
        }
      };
      lying(m, () => {
        sheet(f.top - 1.5, f.ledge + .2, f.width * .86, 0, 1);
        sheet(f.ledge, f.ledgeEnd + .15, f.width * .95, 0, 2);
        // below the ledge it splits round the rock into one broad fall and two thin ones
        sheet(f.ledgeEnd, f.foot + .3, f.width * .58, -.5, 3);
        sheet(f.ledgeEnd, f.foot + .3, .55, -f.width * .86, 4);
        sheet(f.ledgeEnd, f.foot + .3, .42, f.width * .84, 5);
        // long streaks of white, broken here and there, so it reads as water falling
        for (let k = 0; k < 26; k++) {
          const off = (hash(k, 61) - .5) * f.width * 1.5, start = lerp(f.top - .6, f.ledgeEnd - 1, hash(k, 62)), len = 1.4 + hash(k, 63) * 3.4, thin = .07 + hash(k, 64) * .1;
          for (let q = 0; q < 5; q++) {
            const ya = start + len * q / 5, yb = start + len * (q + 1) / 5, x = f.x + off, za = Math.max(H(x, ya), -.02) + .1, zb = Math.max(H(x, yb), -.02) + .1;
            if (yb > f.foot) break;
            m.face([[x - thin, ya, za], [x + thin, ya, za], [x + thin, yb, zb], [x - thin, yb, zb]], M('foam'), { normal: [0, .7, .7] });
          }
        }
      });
      // rocks in the water and round its edges, and froth where it lands
      for (let k = 0; k < 26; k++) {
        const side = k % 2 ? 1 : -1, y = lerp(f.top - 1, f.foot + 3.5, k / 26), bx = f.x + side * (f.width + .1 + rnd() * 1.1);
        m.ball([bx, y, Math.max(H(bx, y), 0) + .05], .3 + rnd() * .5, k % 3 ? rock : rockB, { level: 1, lump: .9, seed: k, squash: [1.1, .9, .7] });
      }
      for (const [dx, y] of [[-3.4, f.ledge + .9], [2.8, f.ledge + 1.6], [.6, f.ledgeEnd - .1], [-4.4, f.top + .1], [3.4, f.top + .1]]) m.ball([f.x + dx, y, H(f.x + dx, y) + .1], .34 + rnd() * .22, rockB, { level: 1, lump: .9, seed: dx, squash: [1.2, 1, .6] });
      for (let k = 0; k < 60; k++) {
        const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = f.x - .5 + Math.cos(a) * r * (f.width * .8), y = f.foot + .7 + Math.sin(a) * r * 1.3;
        m.ball([x, y, .01], .1 + rnd() * .16, foam, { level: 0, lump: .6, seed: k, squash: [1.4, 1, .22] });
      }
      for (let k = 0; k < 16; k++) {
        const x = f.x + (rnd() - .5) * f.width * 1.7, y = f.ledge + .2 + rnd() * .5;
        m.ball([x, y, H(x, y) + .08], .08 + rnd() * .1, foam, { level: 0, lump: .6, seed: k + 80, squash: [1.4, 1, .22] });
      }
      api.mists.push({ x: f.x * U, y: (f.foot + .6) * U, z: .05, wide: f.width * U * .9 }, { x: f.x * U, y: (f.ledge + .6) * U, z: f.ledgeZ, wide: f.width * U * .8 });
      // the wheel's little race, down to the river
      const w = api.wheels[0];
      if (w) {
        const g = M('fallWater'), wm = meshFor(w.x / U, w.y / U), ax = w.x / U, ay = w.y / U - .2, bx = ax + 2.6, by = ay + 5;
        for (let k = 0; k < 6; k++) {
          const t0 = k / 6, t1 = (k + 1) / 6, x0 = lerp(ax, bx, t0), y0b = lerp(ay, by, t0), x1 = lerp(ax, bx, t1), y1b = lerp(ay, by, t1), z0 = H(x0, y0b) + .06, z1 = H(x1, y1b) + .06;
          wm.face([[x0 - .4, y0b, z0], [x0 + .4, y0b, z0], [x1 + .4, y1b, z1], [x1 - .4, y1b, z1]], g, { normal: [0, 0, 1] });
        }
      }
    }
    /* ---------- bridges and piers ---------- */
    /* A modern road bridge: the road itself, carried over the water on a concrete deck with its surface and markings, a concrete wall along each
       edge with a steel rail on top, and round concrete piers in pairs down into the water. Every road bridge is one of these, except the ones
       the plan names: the red stone Akabashi Bridge, the wooden ones out to Kojima, and the old Hanare bridge, which Ren builds again from a
       cedar. And the harbour's piers, which are wooden */
    function concrete(road, from, to, bridgeNo, meshAt) {
      // the road on top is painted just as it is on the land, markings and all, so it's one smooth road over the bridge. Its paint carries the
      // road's number, so the painter knows which road it is
      const no = L.roads.lines.indexOf(road), top = CP.Stack.material('deckRoad' + no, [no & 255, no >> 8 & 255, 0], 'road');
      const half = (road.half + 2) / U, slab = M('bridgeConcreteDark'), wall = M('bridgeConcrete'), steel = M('bridgeSteel'), wallIn = .14, wallUp = .3;
      // a lift bridge's middle span is built here like the rest, but into a mesh of its own: while it's down it's the bridge's own deck, and
      // while it's moving, the lift puts it out of sight and shows a model of it that moves (src/world/ferry.js). No piers under it
      const lift = L.roads.lifts.find(q => q.road === road && q.nA >= from && q.nB <= to) || null;
      if (lift && !lift.mesh) lift.mesh = new CP.Mesh();
      for (let n = from; n < to; n++) {
        const [ax, ay] = road.line[n], [bx, by] = road.line[n + 1], len = Math.hypot(bx - ax, by - ay) || 1, ux = -(by - ay) / len, uy = (bx - ax) / len, za = road.zs[n] + .03, zb = road.zs[n + 1] + .03, a = [ax / U, ay / U], b = [bx / U, by / U], mesh = lift && n >= lift.nA && n < lift.nB ? lift.mesh : meshAt(a[0], a[1]);
        const piece = bridgeNo * 100000 + 25000 + (n >> 2), at = (o, z, p) => [p[0] + ux * o, p[1] + uy * o, z];
        decking(mesh, piece, () => {
          // each stretch reaches a little into the next, so where the deck bends over the top of an arch there's never a gap between them
          const e = .075, dx = (bx - ax) / len * e, dy = (by - ay) / len * e, dz = (zb - za) / len * U * e, a2 = [a[0] - dx, a[1] - dy], b2 = [b[0] + dx, b[1] + dy];
          mesh.face([at(-half, za - dz, a2), at(half, za - dz, a2), at(half, zb + dz, b2), at(-half, zb + dz, b2)], top, { normal: [0, 0, 1] });
          // the middle of this piece of deck, and how far out it reaches, so that a train or a boat passing under can be told from one beside it
          mesh.ops[mesh.ops.length - 1].spine = [a[0], a[1], b[0], b[1], half + .4];
        });
        for (const side of [-1, 1]) {
          const o = side * half, i = side * (half - wallIn);
          // the slab's thick edge
          decking(mesh, piece, () => mesh.face([at(o, za - .55, a), at(o, zb - .55, b), at(o, zb, b), at(o, za, a)], slab, { normal: [ux * side, uy * side, 0] }));
          // the wall and its rail are each their own object, a stretch at a time, so whoever's on the bridge is in front of the far one and
          // behind the near one
          const railFrom = mesh.ops.length, tag = bridgeNo * 100000 + (side > 0 ? 50000 : 0) + (n >> 3) + 1;
          mesh.face([at(i, za, a), at(i, zb, b), at(i, zb + wallUp, b), at(i, za + wallUp, a)], wall, { normal: [-ux * side, -uy * side, 0] });
          mesh.face([at(o, za, a), at(o, zb, b), at(o, zb + wallUp, b), at(o, za + wallUp, a)], wall, { normal: [ux * side, uy * side, 0] });
          mesh.face([at(i, za + wallUp, a), at(i, zb + wallUp, b), at(o, zb + wallUp, b), at(o, za + wallUp, a)], wall, { normal: [0, 0, 1] });
          const r = side * (half - wallIn / 2);
          mesh.tube(at(r, za + wallUp + .2, a), at(r, zb + wallUp + .2, b), .03, .03, steel, { sides: 4, caps: false });
          if (n % 3 === 0) mesh.tube(at(r, za + wallUp, a), at(r, za + wallUp + .2, a), .025, .025, steel, { sides: 4, caps: false });
          for (let k = railFrom; k < mesh.ops.length; k++) mesh.ops[k].tag = tag;
        }
        // a pair of round piers with a beam across under the deck, every few units out in the water, and on the land under a high bridge
        const wet = L.shoreAt(ax, ay) < 8;
        if ((n - from) % 18 === 9 && (wet || road.high) && !L.nearRail(ax, ay, (half + 1.2) * U) && !(lift && n > lift.nA - 8 && n < lift.nB + 8)) {
          const foot = wet ? -.8 : L.groundAt(a[0], a[1]) - .1;
          decking(mesh, piece, () => {
            for (const s of [-1, 1]) mesh.tube(at(s * (half - .8), foot, a), at(s * (half - .8), za - .6, a), .24, .24, slab, { sides: 6 });
            mesh.tube(at(-(half - .3), za - .66, a), at(half - .3, za - .66, a), .14, .14, slab, { sides: 4 });
          });
        }
      }
    }
    // one stretch of a bridge, from point `from` of its road to point `to`. meshAt: where each piece goes
    function span(road, from, to, bridgeNo, meshAt, flatten) {
      if (road.kind !== 'pier' && !road.bridge && !flatten && !road.closedKey) return concrete(road, from, to, bridgeNo, meshAt);
      const flagged = flatten || decking, half = (road.half + 2) / U, pier = road.kind === 'pier', stone = road.bridge === 'stone', red = stone, cedar = !!flatten, deck = M(stone ? 'stoneDeck' : cedar ? 'cedarDeck' : 'plank'), deckB = M(stone ? 'stone' : cedar ? 'cedarDeckB' : 'wood'), rail = M(red ? 'vermilion' : 'woodDark'), under = M(stone ? 'wallStone' : 'woodDark');
      for (let n = from; n < to; n++) {
          const [ax, ay] = road.line[n], [bx, by] = road.line[n + 1], len = Math.hypot(bx - ax, by - ay) || 1, ux = -(by - ay) / len, uy = (bx - ax) / len, za = road.zs[n] + .03, zb = road.zs[n + 1] + .03, a = [ax / U, ay / U], b = [bx / U, by / U], mesh = meshAt(a[0], a[1]);
          const piece = bridgeNo * 100000 + 25000 + (n >> 2);
          flagged(mesh, piece, () => mesh.face([[a[0] + ux * half, a[1] + uy * half, za], [a[0] - ux * half, a[1] - uy * half, za], [b[0] - ux * half, b[1] - uy * half, zb], [b[0] + ux * half, b[1] + uy * half, zb]], n % 3 ? deck : deckB, { normal: [0, 0, 1] }));
          for (const side of [-1, 1]) {
            const r = half + .04, px = a[0] + ux * side * r, py = a[1] + uy * side * r, qx = b[0] + ux * side * r, qy = b[1] + uy * side * r;
            // the deck's thick edge
            flagged(mesh, piece, () => mesh.face([[px, py, za - (stone ? .7 : .24)], [qx, qy, zb - (stone ? .7 : .24)], [qx, qy, zb], [px, py, za]], under, { normal: [ux * side, uy * side, 0] }));
            // each stretch of railing is its own object, so Biscuit rides in front of the far rail and behind the near one
            const railFrom = mesh.ops.length, tag = bridgeNo * 100000 + (side > 0 ? 50000 : 0) + (n >> 3) + 1;
            if (pier) {
              if (n % 10 === 0) mesh.tube([px, py, -.7], [px, py, za + .44], .09, .08, rail, { sides: 5 });
              for (let k = railFrom; k < mesh.ops.length; k++) mesh.ops[k].tag = tag;
              continue;
            }
            if (n % 2 === 0) mesh.tube([px, py, za + (stone ? .22 : .34)], [qx, qy, zb + (stone ? .22 : .34)], stone ? .12 : .05, stone ? .12 : .05, rail, { sides: 4, caps: false });
            if (n % 4 === 0) mesh.tube([px, py, za], [px, py, za + (stone ? .3 : .4)], stone ? .1 : .06, stone ? .1 : .06, rail, { sides: 4, caps: false });
            if (red && n % 16 === 0) mesh.ball([px, py, za + (stone ? .46 : .5)], stone ? .13 : .08, M('gold'));
            for (let k = railFrom; k < mesh.ops.length; k++) mesh.ops[k].tag = tag;
            // legs down into the water: timber on most, broad stone piers on the big bridge
            if (L.shoreAt(ax, ay) < 8) {
              flagged(mesh, piece, () => {
                if (stone && n % 24 === 0) mesh.box(px - .4, py - .4, -.8, px + .4, py + .4, za - .1, under);
                else if (!stone && n % 10 === 0) mesh.tube([px, py, -.7], [px, py, za], .1, .08, red ? under : rail, { sides: 5 });
              });
            }
          }
      }
    }
    function bridges() {
      let bridgeNo = 0;
      for (const { road, from, to } of L.roads.bridges) {
        bridgeNo++;
        // the bridge that fell: just its two ends for now, and what's left of its legs out in the water
        if (road.closedKey) {
          const stub = Math.round(road.stub * U / 5), gapFrom = from + stub, gapTo = to - stub;
          span(road, from, gapFrom, bridgeNo, meshFor);
          span(road, gapTo, to, bridgeNo, meshFor);
          road.gap = { from: gapFrom, to: gapTo, no: bridgeNo };
          for (let n = gapFrom + 7; n < gapTo - 4; n += 11) {
            const [ax, ay] = road.line[n], x = ax / U, y = ay / U, lean = (hash(n, 3) - .5) * .5, m = meshFor(x, y);
            for (const s of [-1, 1]) if (hash(n, s + 5) > .25) m.tube([x + s * 1.08, y, -.7], [x + s * 1.08 + lean, y + lean * .4, .2 + hash(n, s + 8) * .5], .1, .07, M('woodDark'), { sides: 5 });
          }
          continue;
        }
        span(road, from, to, bridgeNo, meshFor);
      }
    }
    // the part that's missing, ready to be put up. Only its pieces, and they can be asked for once
    api.mended = () => {
      const road = L.roads.lines.find(r => r.closedKey), m = new CP.Mesh(), { from, to, no } = road.gap;
      span(road, from, to, no, () => m, (mesh, tag, shapes) => { const first = mesh.ops.length; shapes(); for (let k = first; k < mesh.ops.length; k++) { mesh.ops[k].flat = mesh.ops[k].deck = true; mesh.ops[k].tag = tag; } });
      return m.ops;
    };

    /* ---------- fields and pens ---------- */
    // a field by the road. Rice stands low in its water and can be ridden through, with a bank of earth round it. Tea grows in round hedges that follow the hill
    function field(x0, y0, w, h, crop, across) {
      const x1 = x0 + w, y1 = y0 + h;
      if (!free(x0 - .4, y0 - .4, x1 + .4, y1 + .4, 3, false)) return false;
      // one that would be on the railway counts as made, so the next ones land where they always have, but it isn't there. This has to be
      // asked before the field takes its ground, or the field finds itself in the way
      const ghost = !free(x0 - .4, y0 - .4, x1 + .4, y1 + .4, 3, 'all');
      take(x0 - .4, y0 - .4, x1 + .4, y1 + .4);
      if (ghost) return true;
      const G = L.ground, gold = CP.Look.at(x0 + w / 2, y0 + h / 2) === LS.autumn, tones = { wheat: gold ? [[226, 182, 72], [190, 150, 60]] : [[108, 186, 86], [90, 170, 120]], greens: [[122, 184, 72], [86, 148, 64]], soil: [[138, 90, 54], [108, 70, 44]], tea: [[62, 142, 80], [50, 120, 70]] }[crop], mark = { wheat: 2, greens: 3, soil: 4, tea: 6 }[crop];
      for (let b = y0 * U; b < y1 * U; b += G.CELL) for (let a = x0 * U; a < x1 * U; a += G.CELL) {
        const i = Math.floor(a / G.CELL), j = Math.floor(b / G.CELL), at = (j * G.GW + i) * 4, c = tones[Math.floor((across ? a : b) / 10) & 1], n = 1 + (CP.noise(a / 7, b / 7) - .5) * .18, edge = crop === 'wheat' && (a < x0 * U + 7 || a >= x1 * U - 7 || b < y0 * U + 7 || b >= y1 * U - 7);
        G.g[at] = clamp(c[0] * n, 0, 255); G.g[at + 1] = clamp(c[1] * n, 0, 255); G.g[at + 2] = clamp(c[2] * n, 0, 255);
        G.decal[j * G.GW + i] = edge ? 7 : mark;
      }
      for (let b = y0 * U; b < y1 * U; b += 4) for (let a = x0 * U; a < x1 * U; a += 4) G.setFlow(a, b, across ? 0 : 1, across ? 1 : 0);
      const m = meshFor(x0 + w / 2, y0 + h / 2), span = across ? w : h, long = across ? h : w, gap = crop === 'tea' ? .98 : .625;
      if (crop === 'soil') return true;
      const paint = M(crop === 'wheat' ? (gold ? 'riceGold' : 'riceGreen') : crop === 'tea' ? 'teaLeaf' : 'greens'), tall = crop === 'wheat' ? (gold ? .34 : .26) : .16, edgeOff = crop === 'wheat' ? .6 : .2;
      for (let k = crop === 'tea' ? .6 : .9; k < span - (crop === 'tea' ? .4 : .8); k += gap) {
        const pieces = Math.max(1, Math.round(long / 2.4));
        for (let q = 0; q < pieces; q++) {
          const t0 = edgeOff + (long - edgeOff * 2) * q / pieces, t1 = edgeOff + (long - edgeOff * 2) * (q + 1) / pieces, a = across ? [x0 + k, y0 + t0] : [x0 + t0, y0 + k], b = across ? [x0 + k, y0 + t1] : [x0 + t1, y0 + k], za = H(a[0], a[1]), zb = H(b[0], b[1]);
          if (crop === 'tea') {
            // round bushes side by side, so the row has a soft lumpy top
            const bushes = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .62));
            for (let e = 0; e < bushes; e++) {
              const t = (e + .5) / bushes, bx = lerp(a[0], b[0], t), by = lerp(a[1], b[1], t);
              m.ball([bx, by, lerp(za, zb, t) + .2], .4 + hash(bx, by) * .06, M(hash(by, bx) > .78 ? 'bambooLeaf' : hash(by, bx) > .34 ? 'teaLeaf' : 'citrusDeep'), { squash: [1, 1, .82] });
            }
          } else {
            const sx = across ? .17 : 0, sy = across ? 0 : .17;
            lying(m, () => { for (const side of [-1, 1]) m.face([[a[0] + sx * side, a[1] + sy * side, za], [b[0] + sx * side, b[1] + sy * side, zb], [b[0], b[1], zb + tall], [a[0], a[1], za + tall]], paint, { normal: CP.Mesh.unit([sx * 3 * side, sy * 3 * side, 1]) }); });
          }
        }
      }
      if (crop === 'tea') standing(x0 + .1, y0 + .1, x1 - .1, y1 - .1);
      return true;
    }
    // a fenced pen. The gate in the south side is left open, so you can ride in among the sheep
    function pen(x0, y0, w, h) {
      const x1 = x0 + w, y1 = y0 + h, mid = (x0 + x1) / 2, m = meshFor(x0, y0), wood = M('wood'), POST = M('woodDark'), z = H(mid, (y0 + y1) / 2);
      const run = (ax, ay, bx, by) => {
        const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(len / 1.4));
        for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), y = lerp(ay, by, k / n); m.box(x - .05, y - .05, H(x, y) - .2, x + .05, y + .05, H(x, y) + .56, POST); }
        for (const f of [.24, .46]) for (let k = 0; k < n; k++) { const xa = lerp(ax, bx, k / n), ya = lerp(ay, by, k / n), xb = lerp(ax, bx, (k + 1) / n), yb = lerp(ay, by, (k + 1) / n); m.tube([xa, ya, H(xa, ya) + f], [xb, yb, H(xb, yb) + f], .03, .03, wood, { sides: 3, caps: false }); }
        standing(Math.min(ax, bx) - .1, Math.min(ay, by) - .1, Math.max(ax, bx) + .1, Math.max(ay, by) + .1);
      };
      run(x0, y0, x1, y0); run(x0, y0, x0, y1); run(x1, y0, x1, y1); run(x0, y1, mid - 1.1, y1); run(mid + 1.1, y1, x1, y1);
      take(x0 - .2, y0 - .2, x1 + .2, y1 + .2);
      return z;
    }
    // long rows of tea following a hill round, which is how you know you're in the Tea Hills. They stop for the lanes and whatever stands on the hill
    function teaSlope(q) {
      const G = L.ground, c = G.CELL, near = Math.min(q.rx, q.ry), gap = 1.34 / near;
      for (let py = (q.y - q.ry) * U; py < (q.y + q.ry) * U; py += c) for (let px = (q.x - q.rx) * U; px < (q.x + q.rx) * U; px += c) {
        const d = Math.hypot((px / U - q.x) / q.rx, (py / U - q.y) / q.ry);
        if (d > 1 || d < q.from - .04 || L.onRoad(px, py) || isTaken(px / U, py / U) || (q.clear && px / U > q.clear[0] && py / U > q.clear[1] && px / U < q.clear[2] && py / U < q.clear[3])) continue;
        G.decal[Math.floor(py / c) * G.GW + Math.floor(px / c)] = 6;
      }
      for (let f = q.from; f < 1; f += gap) {
        const around = 6.283 * Math.hypot(q.rx, q.ry) * f / Math.SQRT2, count = Math.round(around / .66);
        for (let k = 0; k < count; k++) {
          const a = k / count * 6.283 + f * 9, wob = 1 + (CP.noise(Math.cos(a) * 3 + q.x, Math.sin(a) * 3 + f * 5) - .5) * .04, x = q.x + Math.cos(a) * q.rx * f * wob, y = q.y + Math.sin(a) * q.ry * f * wob;
          if (L.nearRoad(x * U, y * U, 13) || isTaken(x, y) || L.shoreAt(x * U, y * U) < 12 || (q.clear && x > q.clear[0] && y > q.clear[1] && x < q.clear[2] && y < q.clear[3])) continue;
          meshFor(x, y).ball([x, y, H(x, y) + .2], .42 + hash(x, y) * .06, M(hash(y, x) > .8 ? 'bambooLeaf' : hash(y, x) > .32 ? 'teaLeaf' : 'citrusDeep'), { squash: [1, 1, .82] });
          if (k % 2 === 0) standing(x - .42, y - .42, x + .42, y + .42);
        }
      }
      for (let py = q.y - q.ry; py < q.y + q.ry; py += .5) for (let px = q.x - q.rx; px < q.x + q.rx; px += .5) {
        if (Math.hypot((px - q.x) / q.rx, (py - q.y) / q.ry) <= 1.02) take(px, py, px, py);
      }
    }
    /* ---------- one torii for each island, across a road ---------- */
    function gates() {
      for (const g of P.gates) {
        let road = null, at = 0, bd = 1e12;
        for (const r of L.roads.lines) {
          if (r.kind === 'pier' || r.kind === 'expressway' || r.ring) continue;
          for (let n = 0; n < r.line.length - 1; n++) { const d = Math.hypot(r.line[n][0] / U - g.x, r.line[n][1] / U - g.y); if (d < bd) { bd = d; road = r; at = n; } }
        }
        const [ax, ay] = road.line[at], [bx, by] = road.line[at + 1], len = Math.hypot(bx - ax, by - ay) || 1, ux = -(by - ay) / len, uy = (bx - ax) / len, x = ax / U, y = ay / U, wide = (road.half + 7) * 2 / U, h = Math.max(3, wide * .9);
        Models.torii(meshFor(x, y), M, x, y, H(x, y), { w: wide, h, ux, uy });
        for (const s of [-1, 1]) { const px = x + ux * s * wide / 2, py = y + uy * s * wide / 2; standing(px - .14, py - .14, px + .14, py + .14); take(px - .6, py - .6, px + .6, py + .6); }
        api.gates.push({ id: g.id, x: ax, y: ay, z: H(x, y), ux, uy, half: wide / 2 * U, h });
      }
    }
    /* ---------- what stands along a road in Japan: poles and their wires, vending machines, mirrors on the bends, lanterns over the street ---------- */
    const poles = [];
    function roadside() {
      for (const road of L.roads.lines) {
        // no poles along the expressway: it's on piers most of the way
        if (road.kind === 'pier' || road.kind === 'expressway' || road.ring) continue;
        const line = road.line, gap = road.kind === 'street' ? 26 : 30, side = hash(line[0][0], line[0][1]) < .5 ? 1 : -1;
        let last = null, wait = 8, rest = 20, count = 0, cross = 12;
        for (let n = 8; n < line.length - 8; n++) {
          const [ax, ay] = line[n], [bx, by] = line[n + 1], len = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / len, ny = (bx - ax) / len;
          // none where the railway crosses, and the wires stop either side of it
          if (P.noPoles.some(([x0, y0, x1, y1]) => ax / U > x0 && ax / U < x1 && ay / U > y0 && ay / U < y1) || L.nearRail(ax, ay, road.half + 36, true)) { last = null; continue; }
          // a round mirror on the outside of a sharp bend
          if (--rest < 0 && road.kind !== 'highway' && !road.wet[n]) {
            const [px, py] = line[n - 8], [qx, qy] = line[n + 8], t0 = Math.atan2(ay - py, ax - px), t1 = Math.atan2(qy - ay, qx - ax), bend = Math.atan2(Math.sin(t1 - t0), Math.cos(t1 - t0));
            if (Math.abs(bend) > .42) {
              const out = bend > 0 ? -1 : 1, x = (ax + nx * out * (road.half + 7)) / U, y = (ay + ny * out * (road.half + 7)) / U;
              if (free(x - .2, y - .2, x + .2, y + .2, 2)) { Models.roadMirror(meshFor(x, y), M, x, y, H(x, y)); standing(x - .1, y - .1, x + .1, y + .1); take(x - .3, y - .3, x + .3, y + .3); rest = 50; }
            }
          }
          // paper lanterns on a rope over the streets of the rainy town
          if (road.kind === 'street' && --cross < 0 && !road.wet[n] && CP.Look.at(ax / U, ay / U) === LS.lantern) {
            cross = 34;
            const reach = (road.half + 12) / U, x0 = ax / U + nx * reach, y0 = ay / U + ny * reach, x1 = ax / U - nx * reach, y1 = ay / U - ny * reach;
            if (free(x0 - .15, y0 - .15, x0 + .15, y0 + .15, 2) && free(x1 - .15, y1 - .15, x1 + .15, y1 + .15, 2)) {
              const m = meshFor(ax / U, ay / U), z = H(ax / U, ay / U), top = z + 2.9, pole = M('jpWoodDark');
              for (const [x, y] of [[x0, y0], [x1, y1]]) { m.tube([x, y, H(x, y)], [x, y, top + .06], .05, .04, pole); standing(x - .08, y - .08, x + .08, y + .08); take(x - .3, y - .3, x + .3, y + .3); }
              for (let k = 0; k < 7; k++) {
                const a = k / 6, b = (k + 1) / 6, sag = t => top - Math.sin(t * Math.PI) * .34, px = lerp(x0, x1, a), py = lerp(y0, y1, a);
                if (k < 6) m.tube([px, py, sag(a)], [lerp(x0, x1, b), lerp(y0, y1, b), sag(b)], .018, .018, pole);
                if (k > 0 && k < 6) m.ball([px, py, sag(a) - .17], .14, M(k % 2 ? 'lanternRed' : 'lanternGold'), { squash: [1, 1, 1.25] });
              }
            }
          }
          // the poles, and now and then a vending machine at the foot of one
          if (--wait > 0) continue;
          if (road.wet[n]) { last = null; continue; }
          const reach = road.half + 8, x = (ax + nx * side * reach) / U, y = (ay + ny * side * reach) / U;
          if (!free(x - .2, y - .2, x + .2, y + .2, 2)) { if (last && n - last.n > gap * 1.8) last = null; continue; }
          wait = gap;
          count++;
          // the poles are spaced as they were before the yellow line came, and where one would stand by it, it's left out, and the wires
          // stop either side
          if (L.nearRail(ax, ay, road.half + 36) && !L.nearRail(ax, ay, road.half + 36, true)) { last = null; continue; }
          // and none right beside a torii, where it crowded the gate: it's left out the same way, so the others stay where they were
          // (0.254v: the red torii on the islet)
          if (P.gates.some(g => Math.hypot(g.x - x, g.y - y) < 3.7)) { last = null; continue; }
          // nor inside a building of the city, which went up round the poles: five stood inside one, and one came up through a roof in Old
          // Town (0.255v)
          if (cityLots.some(l => x > l.x0 - .15 && x < l.x1 + .15 && y > l.y0 - .15 && y < l.y1 + .15)) { last = null; continue; }
          const z = H(x, y), turn = Math.round(Math.atan2(ny, nx) / (Math.PI / 4)) * Math.PI / 4, cx = Math.cos(turn), cy = Math.sin(turn), pole = { x, y, z, yaw: turn };
          poles.push(pole);
          standing(x - .1, y - .1, x + .1, y + .1);
          take(x - .3, y - .3, x + .3, y + .3);
          if (last) for (const [off, up] of [[.4, 2.84], [-.4, 2.84], [0, 2.5]]) CP.Stack.addWire(last.x + last.cx * off, last.y + last.cy * off, last.z + up, x + cx * off, y + cy * off, z + up);
          last = { x, y, z, cx, cy, n };
          // (this one never finds room, as the pole has taken it: the machines out of town are in PLAN.vending, put up last, prompt 80)
          if (road.kind !== 'street' && count % 7 === 3) {
            const vx = x + ny * side * .7, vy = y - nx * side * .7;
            if (free(vx - .4, vy - .4, vx + .4, vy + .4, 2)) { vendingAt(vx, vy, H(vx, vy), -nx * side, -ny * side); take(vx - .5, vy - .5, vx + .5, vy + .5); }
          }
        }
      }
    }
    /* ---------- set pieces from the plan ---------- */
    function piece([kind, x, y, options = {}]) {
      const z = H(x, y), m = meshFor(x, y);
      if (kind === 'chapel') { shrine(x, y); return; }
      if (kind === 'stall') Models.stall(m, M, x, y, z, options.paint);
      else if (kind === 'lighthouse') Models.lighthouse(m, M, x, y, z);
      else if (kind === 'fountain') Models.fountain(m, M, x, y, z);
      else if (kind === 'clockTower') Models.clockTower(m, M, x, y, z);
      else if (kind === 'well') Models.well(m, M, x, y, z);
      else if (kind === 'hay') Models.hay(m, M, x, y, z);
      else {
        const from = m.ops.length, top = Models[kind](m, M, x, y, kind === 'dock' ? P.lake.z : z, options);
        if (kind === 'stairs' || kind === 'dock') for (let k = from; k < m.ops.length; k++) m.ops[k].flat = true;
        if (top) api.chimneys.push({ x: top.x * U, y: top.y * U, z: top.z, timer: rnd() * 3, after: options.after });
      }
      if (kind === 'watermill') api.wheels.push({ x: (x + 2.2) * U, y: (y + .06) * U, z: z + .9 });
      if (kind === 'stall' || kind === 'kiosk') api.stalls.push({ x, y: kind === 'kiosk' ? y + .3 : y + 1 });
      for (const [a, b, c, d] of MANIFEST.footprints[kind] ? MANIFEST.footprints[kind](options) : []) {
        standing(x + a, y + b, x + c, y + d);
        // and nothing grows right in front of it, where it'd hide it
        if (kind !== 'hedge') take(x + a - .4, y + b - .4, x + c + .4, y + d + 2.2);
      }
      if (kind === 'stairs') take(x - options.wide / 2 - .6, options.north - 1, x + options.wide / 2 + .6, y + 2);
    }
    // pieces first, so towns and rows of buildings fit around them. Paving stays clear of trees and stones
    for (const [x0, y0, x1, y1] of P.clearings) take(x0, y0, x1, y1);
    // a road's slope through a terrace (road: true) has no steps on it
    for (const q of P.stairs) if (!q.road) piece(['stairs', q.x, q.south, q]);
    for (const p of P.pieces) piece(p);
    for (const [x, y] of P.boxes) piece(['postboxJp', x, y]);
    for (const s of P.signposts) piece(['signpost', s.x, s.y, { boards: Math.min(3, s.ways.length) }]);
    gates();
    take(P.start.x - 2.5, P.start.y - 2.5, P.start.x + 2.5, P.start.y + 2.5);
    for (const q of P.quays) quayWall(q);
    const pavedCells = [];
    for (const shape of P.paved) L.eachInside(L.loop(shape), 2, TW, TH, k => pavedCells.push(k));
    waterfall();
    bridges();
    for (const w of P.walls) retaining(w);
    for (const [x, y] of P.windmills) {
      if (!free(x - 1.4, y - 1.6, x + 1.4, y + .6, 2)) { api.missed.push(['windmill', x, y]); continue; }
      const top = Models.windmill(meshFor(x, y), M, x, y, H(x, y));
      api.mills.push(top);
      take(x - 1.4, y - 1.6, x + 1.4, y + .6);
      standing(x - .75, y - .75, x + .75, y + .75);
    }
    for (const [x, y, w, h] of P.pens) pen(x, y, w, h);
    for (const q of P.teaSlopes) teaSlope(q);
    for (const [x, y, w, h, crop, across] of P.fields) if (!field(x, y, w, h, crop, across)) api.missed.push(['field', x, y]);
    // the old timber city is worked out as it always was, then left out (oldCity), so everything after it lands where it always has. The new
    // one is laid out on the ground as it was before the old one took any, keeping off what's along the streets
    const groundBefore = taken.slice();
    for (const d of P.districts) district(d);
    streetLife();
    for (const d of P.districts) if (d.fill) fillIn(d);
    modernCity(groundBefore);
    // the towns stay exactly where they are, whatever gets built in the city before them
    seed = 285417423;
    for (const t of P.towns) town(t);
    const CROPS = ['wheat', 'wheat', 'wheat', 'greens', 'soil'];
    // from the third stretch of farmland on, each is laid out on its own, so that a change in one can't move the fields in another. The first two are
    // as they've always been: the railway, which came later, only reaches the third
    P.farmland.forEach((area, n) => { area.n = n; });
    for (const area of P.farmland) for (let k = 0, made = (area.n >= 2 ? (seed = 90731 + Math.round(area.x0 * 131 + area.y0 * 977)) : 0, 0); k < 90 && made < area.count; k++) {
      const w = 5 + rnd() * 7, h = 4 + rnd() * 5, x = lerp(area.x0, area.x1 - w, rnd()), y = lerp(area.y0, area.y1 - h, rnd());
      if (field(Math.round(x), Math.round(y), Math.round(w), Math.round(h), pick(area.crops || CROPS), rnd() < .5)) made++;
    }
    roadside();
    // the vending machines out of town, last, so that nothing else moves (prompt 80). Each stands on the nearest free ground to its spot
    // that's beside a road, facing the road, and clear of the trees put in by hand. Two never stand within 6 units of each other
    {
      const near = (x, y, list, r) => list.some(([a, b]) => Math.hypot(a - x, b - y) < r);
      const trees = [...P.planted.map(([, x, y]) => [x, y]), ...P.blossoms.map(([x, y]) => [x, y]), ...cityTrees];
      const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [tx, ty] of P.vending) {
        if (near(tx, ty, api.vending, 6)) continue;
        let put = false;
        for (let r = 0; r <= 10 && !put; r += .5) for (let a = 0; a < (r ? 24 : 1) && !put; a++) {
          const x = tx + Math.cos(a * Math.PI / 12) * r, y = ty + Math.sin(a * Math.PI / 12) * r;
          if (!free(x - .4, y - .4, x + .4, y + .4, 2) || near(x, y, trees, 1.6)) continue;
          let best = null;
          for (const [fx, fy] of ways) for (let d = .6; d <= 3; d += .2) if (L.onRoad((x + fx * d) * U, (y + fy * d) * U)) { if (!best || d < best.d) best = { fx, fy, d }; break; }
          if (!best) continue;
          vendingAt(x, y, H(x, y), best.fx, best.fy, 'plan');
          take(x - .6, y - .6, x + .6, y + .6);
          put = true;
        }
        if (!put) api.missed.push(['vending', tx, ty]);
      }
    }
    for (const k of pavedCells) taken[k] = 1;
    for (const ring of Object.values(P.rings)) take(ring.x - ring.r, ring.y - ring.r, ring.x + ring.r, ring.y + ring.r);
    // the beds on the ground, before the painter is handed its maps
    const beds = [...P.beds, ...extraBeds];
    for (const [x, y, r] of beds) {
      L.ground.stamp(x * U, y * U, r * U, [92, 148, 70], .3);
      const G = L.ground, c = G.CELL, R = r * U;
      for (let py = y * U - R; py < y * U + R; py += c) for (let px = x * U - R; px < x * U + R; px += c) if (Math.hypot(px - x * U, py - y * U) < R && px >= 0 && py >= 0 && !L.onRoad(px, py)) G.decal[Math.floor(py / c) * G.GW + Math.floor(px / c)] = 5;
    }
    // Lantern Square: the city's tower, where the fountain was up to 0.270v (prompt 80). Only its legs stand in the way, so you can ride under it,
    // and its plinth lies flat
    {
      const c = P.rings.C1, m = meshFor(c.x, c.y), from = m.ops.length, h = 2.05;
      Models.cityTower(m, M, c.x, c.y, H(c.x, c.y));
      m.ops[from].flat = m.ops[from + 1].flat = true;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = c.x + sx * (h - .1), ly = c.y + sy * (h - .1); standing(lx - .28, ly - .28, lx + .28, ly + .28); }
    }
    /* ---------- hand every shape to the engine, which sorts them into objects ---------- */
    CP.Stack.addStatic(Object.values(tiles).flatMap(tile => tile.ops));
    /* ---------- plants and rocks ---------- */
    const plants = [];
    const plant = (kind, x, y, solid = true, size = 0) => {
      plants.push({ kind, x, y, n: plants.length, size });
      if (solid) { const big = kind !== 'smallOak' && kind !== 'citrus' && kind !== 'bamboo', w = big ? 5 : 3.4, h = big ? 3.4 : 2.6; T.addBox(x * U - w / 2, y * U - h / 2, w, h); }
    };
    // which tree grows here depends on the season here. forest: deep in the woods, where cedars stand. Bamboo keeps to its own groves
    const treeFor = (x, y, forest) => {
      const look = CP.Look.at(x, y), r = hash(x * 1.3 + 2, y * 1.7), grove = fbm(x / 8 + 30, y / 8 + 12, 2);
      if (look === LS.winter) return 'snowPine';
      if (grove > .66 && look !== LS.spring) return 'bamboo';
      if (look === LS.autumn) return forest ? (r < .34 ? 'cedar' : r < .72 ? 'mapleRed' : 'mapleGold') : (r < .5 ? 'mapleRed' : r < .85 ? 'mapleGold' : 'oak');
      if (look === LS.spring) return r < .58 ? 'blossom' : r < .8 ? 'oak' : 'blackPine';
      if (look === LS.lantern) return r < .62 ? 'cedar' : r < .86 ? 'smallOak' : 'blossom';
      return forest ? (r < .5 ? 'cedar' : r < .78 ? 'blackPine' : 'oak') : (r < .46 ? 'citrus' : r < .78 ? 'blackPine' : 'smallOak');
    };
    for (const [x, y] of cityTrees) { if (underNew(x, y, .5)) plants.push({ gone: true, n: plants.length }); else plant(CP.Look.at(x, y) === LS.lantern ? (hash(x, y) < .4 ? 'bamboo' : 'blossom') : treeFor(x, y, false), x, y); }
    // trees put in by hand: one that would stand on the railway is left out. It keeps its number, and the ground it would have had stays clear, so
    // nothing else moves or changes
    const leaveOut = () => plants.push({ gone: true, n: plants.length });
    // the expressway came after everything else, so trees are laid out as if it weren't there, and the ones that would be on it are left out
    const onExpressway = (px, py, r) => L.nearRoad(px, py, r) && !L.nearRoad(px, py, r, true);
    // and the same for the newer railway lines
    const onNewRail = (px, py, r) => L.nearRail(px, py, r) && !L.nearRail(px, py, r, true);
    // and nothing grows on a shortcut's track (0.281v): left out the same way, so the rest keep their numbers and stay as they were
    const onCut = (px, py, r) => L.nearShortcut(px, py, r);
    for (const [kind, x, y] of P.planted) { if (L.nearRail(x * U, y * U, 6) || onExpressway(x * U, y * U, 16) || underNew(x, y, .5) || onCut(x * U, y * U, 12)) leaveOut(); else plant(kind, x, y); take(x - 1, y - 1, x + 1, y + 1); }
    for (const [x, y, size] of P.blossoms) { if (L.nearRail(x * U, y * U, size * 12) || onExpressway(x * U, y * U, size * 12) || underNew(x, y, size * .6) || onCut(x * U, y * U, 12)) leaveOut(); else plant('blossom', x, y, true, size); take(x - size * 2.4, y - size * 2, x + size * 2.4, y + size * 3); }
    for (let gy = 2; gy < NY - 2; gy += 2.1) for (let gx = 2; gx < NX - 2; gx += 2.1) {
      const x = gx + (hash(gx, gy) - .5) * 2, y = gy + (hash(gy, gx + 7) - .5) * 2, px = x * U, py = y * U;
      const s = L.shoreAt(px, py);
      // a tree keeps far enough from the railway that its crown doesn't hang over the track
      if (s < 14 || L.nearRoad(px, py, 7, true) || L.nearRail(px, py, 15, true) || isTaken(x, y) || L.wetAt(px, py) || L.iceAt(px, py)) continue;
      const put = onExpressway(px, py, 9) || onNewRail(px, py, 15) || underNew(x, y, .6) || onCut(px, py, 12) ? leaveOut : plant;
      const land = L.landAt(x, y);
      if (!land || land.biome === 'rock') continue;
      // the woods round the foot of Fuji thin out as it climbs, and stop
      const onFuji = P.fuji ? Math.hypot(x - P.fuji.x, y - P.fuji.y) / P.fuji.r : 9;
      if (onFuji < 1.1) {
        if (onFuji > .6 && hash(x * 2.3, y * 1.9) < CP.smooth(clamp((onFuji - .6) / .36, 0, 1)) * .9) put('snowPine', x, y, onFuji > .9);
        continue;
      }
      const slope = Math.abs(H(x + .6, y) - H(x - .6, y)) + Math.abs(H(x, y + .6) - H(x, y - .6));
      if (slope > 1.1) continue;
      const fw = L.sampleOf(L.FOR, x, y), sw = L.snowAt(px, py), mt = L.mountainAt(px, py), clump = fbm(x / 13 + 9, y / 13 + 3), roll = hash(x * 3.1, y * 2.3);
      if (mt > 2.6) continue;
      if (sw > .5) { if (clump > .42 && roll < .62) put('snowPine', x, y, mt < 1); continue; }
      if (fw > .3 || mt > .3) {
        if (clump > .34 + (1 - fw) * .12 && roll < .9) put(treeFor(x, y, true), x, y, mt < 1);
        else if (roll > .86) put('bush', x, y, false);
        continue;
      }
      if (L.sampleOf(L.SANDY, x, y) > .5 && roll < .1) { put('blackPine', x, y); continue; }
      if (clump > .57 && roll < .7) put(treeFor(x, y, false), x, y);
      else if (roll < .012) put(treeFor(x, y, false), x, y);
      else if (roll < .11) put('bush', x, y, false);
    }
    // the new city's own trees, in its little gardens, after all the others so that nothing else changes
    for (const [x, y] of newTrees) if (!underNew(x, y, .4)) plant(CP.Look.at(x, y) === LS.lantern ? (hash(x, y) < .4 ? 'bamboo' : 'blossom') : treeFor(x, y, false), x, y);
    const SIZES = { snowPine: [.86, .3], cedar: [1.05, .4], oak: [.9, .24], smallOak: [.8, .2], blackPine: [.9, .24], citrus: [.85, .2], bamboo: [.9, .3], mapleRed: [.85, .26], mapleGold: [.85, .26], blossom: [.9, .2], bush: [.7, .5], shrub: [.5, .4] };
    const meshes = {
      snowPine: make(m => Models.pine(m, M, true)), cedar: make(m => Models.cedar(m, M)), oak: make(m => Models.oak(m, M, false)), smallOak: make(m => Models.oak(m, M, true)),
      blackPine: make(m => Models.blackPine(m, M)), citrus: make(m => Models.citrus(m, M)), bamboo: make(m => Models.bamboo(m, M)), mapleRed: make(m => Models.maple(m, M)), mapleGold: make(m => Models.maple(m, M, 'mapleGold', 'mapleOrange')), blossom: make(m => Models.oak(m, M, false, 'blossom', 'blossomDeep')), bush: make(m => Models.bush(m, M)), shrub: make(m => Models.bush(m, M, 'shrub', 'shrubDark')),
    };
    // copies in columns, so what's far off to the side isn't drawn at all
    const COLUMN = 48, groups = {};
    for (const p of plants) { if (p.gone) continue; const key = p.kind + '|' + Math.floor(p.x / COLUMN); (groups[key] = groups[key] || []).push(p); }
    for (const [key, list] of Object.entries(groups)) {
      const [kind, col] = key.split('|'), set = CP.Stack.copies(list.length), [size, vary] = SIZES[kind];
      for (const p of list) set.put(set.count++, p.x, p.y, H(p.x, p.y), hash(p.n, 3) * 6.283, p.size || size + hash(p.n, 12) * vary, hash(p.n, 4) * 6.283, (hash(p.n, 5) - .5) * .24);
      set.settle();
      CP.Stack.item({ mesh: meshes[kind], set, across: [col * COLUMN - 6, (+col + 1) * COLUMN + 6] });
    }
    api.treeCount = plants.filter(p => !p.gone).length;
    // lamps along the city's streets
    {
      const spots = [];
      for (const road of L.roads.lines) {
        if (road.kind !== 'street' || road.ring) continue;
        for (let n = 8; n < road.line.length - 1; n += 22) {
          const [ax, ay] = road.line[n], [bx, by] = road.line[n + 1], len = Math.hypot(bx - ax, by - ay) || 1, ux = -(by - ay) / len, uy = (bx - ax) / len, side = n % 44 < 22 ? 1 : -1, x = (ax + ux * side * (road.half + 5)) / U, y = (ay + uy * side * (road.half + 5)) / U;
          if (!isTaken(x, y) && !L.onRoad(x * U, y * U) && !L.nearRail(x * U, y * U, 6) && !road.wet[n]) spots.push([x, y]);
        }
      }
      const set = CP.Stack.copies(spots.length), mesh = make(m => Models.streetLamp(m, M));
      for (const [x, y] of spots) set.put(set.count++, x, y, H(x, y));
      set.settle();
      CP.Stack.item({ mesh, set });
    }
    {
      const set = CP.Stack.copies(poles.length), mesh = make(m => Models.pole(m, M, 0, 0, 0));
      for (const p of poles) set.put(set.count++, p.x, p.y, p.z, p.yaw);
      set.settle();
      CP.Stack.item({ mesh, set });
    }
    // small stones on the grass. The big boulders that stood along the sea cliffs are gone (0.258v): on a cliff they clipped through the
    // rock or hung over the sea as the camera turned, even laid flat at the foot (0.257v)
    // the rocks are laid out as if the expressway weren't there, the same as the trees, and the ones that would be on it are left out, so the
    // rest stay where they were
    const open = (x, y) => !isTaken(x, y) && !underNew(x, y, .3) && !L.nearRoad(x * U, y * U, 3, true) && !L.nearRail(x * U, y * U, 8, true) && L.shoreAt(x * U, y * U) > 8 && L.mountainAt(x * U, y * U) < .5 && !L.wetAt(x * U, y * U) && !L.iceAt(x * U, y * U);
    const rockSet = CP.Stack.copies(450), ROCK_SPOTS = [23686, 1219];
    // how big a rock can be here and still keep off the road: it comes out to `reach` map pixels for each step of its size, and it shrinks to fit
    const fitRock = (x, y, size, reach, least) => {
      for (let s = size; s >= least; s *= .72) if (L.clearOfRoad(x * U, y * U, s * reach + 6, true)) return s;
      return 0;
    };
    const offExpressway = (x, y, size, reach) => L.clearOfRoad(x * U, y * U, size * reach + 6) && !onNewRail(x * U, y * U, size * reach + 8);
    // each spot is tried on its own, from a list of the spots the rocks have always been tried at, so a change in one place can't move a rock in
    // another: the list stops where 1,000 boulders and 450 stones had been placed before the expressway and the yellow line came
    for (let n = 0; n <= ROCK_SPOTS[1]; n++) {
      const x = 4 + hash(n, 41) * (NX - 8), y = 4 + hash(n, 42) * (NY - 8);
      if (!open(x, y)) continue;
      const size = fitRock(x, y, .6 + hash(n, 24) * 1.2, 5, .6);
      if (!size) continue;
      if (offExpressway(x, y, size, 5) && !L.nearShortcut(x * U, y * U, size * 5 + 6) && rockSet.count < 450) rockSet.put(rockSet.count++, x, y, H(x, y), hash(n, 23) * 6.283, size, 0, (hash(n, 25) - .5) * .3);
    }
    rockSet.settle();
    CP.Stack.item({ mesh: make(m => Models.rock(m, M)), set: rockSet });
    // the flowers in the beds, then wild ones scattered over the green land. The wild ones are tried at a list of spots, which stops where each
    // colour reached 1,100 before the yellow line came, so a change in one place can't move a flower in another. Any by the yellow line, or on
    // the expressway, are left out
    const FLOWER_SPOTS = [10183, 10223, 9638, 9248];
    ['flowerWhite', 'flowerGold', 'flowerPink', 'flowerLilac'].forEach((name, k) => {
      const set = CP.Stack.copies(1100), mesh = make(m => Models.flower(m, M, name)), here = (x, y) => !onNewRail(x * U, y * U, 6) && !onExpressway(x * U, y * U, 2) && !L.nearShortcut(x * U, y * U, 3);
      for (const [bx, by, r] of beds) for (let q = 0; q < r * 5; q++) {
        const a = hash(q, k + bx) * 6.283, d = Math.sqrt(hash(q + 3, k + by)) * r * .9, x = bx + Math.cos(a) * d, y = by + Math.sin(a) * d;
        // and none in the fountain's water (0.255v)
        if (!L.onRoad(x * U, y * U, true) && !L.nearRail(x * U, y * U, 4, true) && here(x, y) && Math.hypot(x - P.rings.C1.x, y - P.rings.C1.y) > 2.3) set.put(set.count++, x, y, H(x, y), 0, 1 + hash(q, 33) * .5, hash(q, 34) * 6, 0);
      }
      for (let n = 0; n <= FLOWER_SPOTS[k] && set.count < 1100; n++) {
        const x = 6 + hash(n + k * 7, 31) * (NX - 12), y = 6 + hash(n, 32 + k) * (NY - 12), land = L.landAt(x, y);
        if (land && land.biome === 'green' && !land.stone && open(x, y) && fbm(x / 7 + k * 9, y / 7 - k * 4, 2) > .6 && here(x, y)) set.put(set.count++, x, y, H(x, y), 0, 1.1 + hash(n, 33) * .8, hash(n, 34) * 6, 0);
      }
      set.settle();
      CP.Stack.item({ mesh, set, casts: false });
    });
    // a short stake with a red rag at each end of a shortcut (0.281v), to one side of the track. Not solid, and made after everything else
    {
      const cuts = P.shortcuts || [], set = CP.Stack.copies(cuts.length * 2), mesh = make(m => {
        m.box(-.05, -.05, 0, .05, .05, .62, M('cutStake', [150, 112, 72]));
        m.box(-.02, .05, .4, .02, .3, .56, M('cutRag', [216, 67, 44]));
      });
      for (const cut of cuts) for (const [a, b] of [[cut.pts[0], cut.pts[1]], [cut.pts[cut.pts.length - 1], cut.pts[cut.pts.length - 2]]]) {
        // a little way in from the end, and off to the right of the way in
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, x = a[0] + dx / len * 1.6 - dy / len * 1, y = a[1] + dy / len * 1.6 + dx / len * 1;
        if (!L.onRoad(x * U, y * U) && !L.nearRail(x * U, y * U, 8)) set.put(set.count++, x, y, H(x, y), Math.atan2(dy, dx), 1, 0, 0);
      }
      set.settle();
      CP.Stack.item({ mesh, set });
    }
  }
  api.build = build;
  return api;
})();
