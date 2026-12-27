/* The place changing: what each finished job puts up on the map, and takes down. It's real geometry, lit and shadowed like everything
   else. On a saved game it all goes up at once before anyone sees it; during play it stacks itself up in front of you. The lists are
   in assets/plan.js, under `before` and `after`, by job. */
'use strict';
CP.Changes = (() => {
  const U = CP.U, standing = new Map(), trees = [], logs = [], bars = [], lit = new Set(), PAPER = ['lanternRed', 'lanternGold', 'lanternPale'];
  // what Genzo's shed has on show: { tag, thing }. unveiled: the sheet's come off, and Biscuit's waiting to be handed over
  let shown = null, unveiled = false;
  const H = (x, y) => CP.Land.heightAt(x * U, y * U);
  // a vehicle rack (0.283v): four posts, a red roof, a rail to lean things on and a small sign. Not solid: you ride up beside it
  MANIFEST.models.vehicleRack = (m, M, x, y, z) => {
    const wood = M('rackWood', [150, 112, 72]), dark = M('rackDark', [104, 76, 52]), roof = M('rackRoof', [200, 64, 48]), sign = M('rackSign', [250, 244, 232]);
    for (const [a, b] of [[-.85, -.45], [.85, -.45], [-.85, .45], [.85, .45]]) m.box(x + a - .05, y + b - .05, z, x + a + .05, y + b + .05, z + 1.05, wood);
    m.box(x - 1, y - .6, z + 1.05, x + 1, y + .6, z + 1.13, dark);
    m.box(x - .95, y - .55, z + 1.13, x + .95, y + .55, z + 1.22, roof);
    m.box(x - .8, y - .04, z + .42, x + .8, y + .04, z + .5, dark);
    m.box(x - .22, y + .56, z + .62, x + .22, y + .6, z + .92, sign);
    m.box(x - .12, y + .6, z + .7, x + .12, y + .62, z + .84, roof);
  };
  const racks = new Map();
  const raiseRack = (id, grow) => { const r = (PLAN.racks || []).find(q => q.id === id); if (r && !racks.has(id)) racks.set(id, raise(['vehicleRack', r.x, r.y], grow)); };
  // something a job puts up that would stand on the railway is left out. The lists were written before the railway, and nothing else checks them
  const onRails = ([kind, x, y]) => {
    const hit = kind !== 'smoke' && CP.Land.nearRail(x * U, y * U, 2);
    if (hit) console.info('Left out, on the railway:', kind, x, y);
    return hit;
  };
  // puts up one thing, and says what went up
  function raise(entry, grow) {
    const [kind, x, y, options = {}] = entry, S = CP.Stack, T = CP.Terrain, z = H(x, y);
    if (kind === 'smoke') {
      const chimney = { x: x * U, y: y * U, z: z + options.up, timer: 0 };
      CP.Props.chimneys.push(chimney);
      return { chimney };
    }
    const m = new CP.Mesh(), o = { ...options, x, y };
    MANIFEST.models[kind](m, CP.Props.M, x, y, z, o);
    const made = S.place(m.ops, grow), boxes = [], foot = MANIFEST.footprints[kind];
    if (foot) for (const [a, b, c, d] of foot(o)) boxes.push(T.addBox((x + a) * U, (y + b) * U, (c - a) * U, (d - b) * U));
    // something across a road: the traffic queues behind it. closes: the stretches of road nobody can ride while it's there
    const wall = options.wall ? { x: x * U, y: y * U } : null;
    if (wall) CP.world.traffic.walls.push(wall);
    if (options.closes) for (const key of options.closes) CP.Land.closeRoad(key);
    return { made, boxes, wall, closes: options.closes };
  }
  function lower(thing, slow) {
    if (thing.chimney) { const k = CP.Props.chimneys.indexOf(thing.chimney); if (k >= 0) CP.Props.chimneys.splice(k, 1); return; }
    CP.Stack.unplace(thing.made, slow);
    for (const b of thing.boxes) CP.Terrain.removeBox(b);
    if (thing.wall) { const walls = CP.world.traffic.walls, k = walls.indexOf(thing.wall); if (k >= 0) walls.splice(k, 1); }
    if (thing.closes) for (const key of thing.closes) CP.Land.openRoad(key);
  }
  // lanterns beside the road, along a trail: one to a patch of ground, on whichever side has room. most: how many to stop at. grow: you can watch it go up
  function lanterns(line, from, to, most, grow) {
    const { xs, ys, nx, ny, n } = line, T = CP.Terrain, patch = 96;
    let made = 0;
    for (let k = Math.max(0, from); k < Math.min(n, to) && made < most; k++) {
      const ix = Math.round(xs[k] / patch), iy = Math.round(ys[k] / patch), key = ix * 1000 + iy;
      if (lit.has(key)) continue;
      lit.add(key);
      const first = (ix + iy) % 2 ? 1 : -1;
      for (const side of [first, -first]) {
        const x = xs[k] + nx[k] * side * 34, y = ys[k] + ny[k] * side * 34;
        if (T.blockedBox(x, y) || CP.Land.onRoad(x, y)) continue;
        raise(['roadLantern', x / U, y / U, { paint: PAPER[Math.abs(ix + iy * 2) % 3] }], grow);
        made++;
        break;
      }
    }
  }
  const api = {
    // the ones just ahead of Biscuit, one at a time, so that it's never a lot of work at once
    lanternsAhead(line, at) { lanterns(line, at + 10, at + 80, 1, true); },
    // the whole road home, from the shrine, for a game that's been saved after it
    homeRoad() {
      const P = PLAN.people, line = CP.world.guide.trace(CP.Route.way(P.hinata.x * U, (P.hinata.y + 3) * U, 106.2 * U, 208 * U));
      lanterns(line, 0, line.n, 1e9, false);
    },
    // everything as it should be for what's been done so far. Called once, before the first picture
    setUp() {
      const P = PLAN;
      for (const [id, list] of Object.entries(P.before)) if (!CP.Post.did(id)) standing.set(id, list.map(e => raise(e, false)));
      for (const [id, list] of Object.entries(P.after)) if (CP.Post.did(id)) for (const e of list) if (!onRails(e)) raise(e, false);
      const mended = CP.Land.roads.lines.find(r => r.closedKey), done = CP.Post.did(mended.until);
      if (!CP.Post.state.roads) api.fellTrees();
      // once the bridge is mended, the cedars have gone into it
      else if (!done) for (const f of P.fallen) logs.push(raise(['logStack', f.logs[0], f.logs[1]], false));
      if (done) api.mendBridge(false);
      else api.barBridge();
      if (CP.Post.did('z1') || CP.Post.carrying('z1')) api.homeRoad();
      api.shed();
      CP.bus.on('post', () => api.shed());
      // the racks that have been built are there from the start, and a new one goes up as it's bought
      for (const r of PLAN.racks || []) if (CP.Post.hasUpgrade(r.id)) raiseRack(r.id, false);
      CP.bus.on('upgrade', id => raiseRack(id, true));
    },
    /* ---------- Genzo's shed: what's on show ---------- */
    // the red post scooter until it's yours, the sheet until Biscuit's yours, and Biscuit in her paint whenever you're not riding her. The shed goes
    // up with them, as one thing, so it's put up again whenever that changes. Cheap to call often: it only does anything when something's changed
    shed() {
      const P = CP.Post, st = P.state, A = PLAN.shedShow.at;
      const want = { postscoot: !P.owns('postscoot'), sheet: !P.owns('biscuit') && !unveiled, biscuit: (P.owns('biscuit') ? st.vehicle !== 'biscuit' : unveiled) ? st.moped : null };
      const tag = JSON.stringify(want);
      if (shown && shown.tag === tag) return;
      if (shown) lower(shown.thing, false);
      shown = { tag, thing: raise(['shedWithShow', A[0], A[1], want], false) };
    },
    // the sheet comes off, and there she is
    unveil() {
      const S = PLAN.shedShow, U = CP.U;
      unveiled = true;
      api.shed();
      for (const [a, b] of [[0, 0], [-.5, .4], [.5, -.4]]) CP.world.life.burst((S.sheet[0] + a) * U, (S.sheet[1] + b) * U);
    },
    // a job's done: down with what was in the way, and up with what's new, close together so it reads as one thing happening
    apply(id) {
      const gone = standing.get(id);
      if (gone) { for (const t of gone) lower(t, true); standing.delete(id); }
      const list = PLAN.after[id];
      if (list) for (const e of list) if (!onRails(e)) raise(e, true);
    },
    /* ---------- the fallen cedars ---------- */
    fellTrees() {
      for (const f of PLAN.fallen) {
        const z = H(f.x, f.y), m = new CP.Mesh(), S = CP.Stack, T = CP.Terrain;
        MANIFEST.models.fallenCedar(m, CP.Props.M, f.x, f.y, z, f);
        const halfAcross = 2.1, boxes = [T.addBox((f.x - .5) * U, (f.y - halfAcross) * U, 1 * U, halfAcross * 2 * U)], wall = { x: f.x * U, y: f.y * U };
        trees.push({ f, made: S.place(m.ops, false), boxes, wall });
        CP.world.traffic.walls.push(wall);
      }
    },
    // Ren and his saw. The tree comes down slice by slice, and the logs stack themselves by the road
    clearTrees() {
      for (const t of trees) {
        CP.Stack.unplace(t.made, true);
        for (const b of t.boxes) CP.Terrain.removeBox(b);
        const walls = CP.world.traffic.walls, k = walls.indexOf(t.wall);
        if (k >= 0) walls.splice(k, 1);
        logs.push(raise(['logStack', t.f.logs[0], t.f.logs[1]], true));
      }
      trees.length = 0;
    },
    /* ---------- the old bridge: a barrier on what's left of each end, until it's mended ---------- */
    barBridge() {
      const road = CP.Land.roads.lines.find(r => r.closedKey), { from, to } = road.gap;
      for (const n of [from, to]) {
        const [ax, ay] = road.line[n], [bx, by] = road.line[n + 1], len = Math.hypot(bx - ax, by - ay) || 1, ux = -(by - ay) / len, uy = (bx - ax) / len, m = new CP.Mesh(), x = ax / U, y = ay / U, h = road.half / U + .2;
        MANIFEST.models.roadBarrier(m, CP.Props.M, x, y, road.zs[n], { ux, uy, w: h });
        // across the road, however it runs, and a little past it on each side
        const box = CP.Terrain.addBox(ax - Math.abs(ux) * (road.half + 3) - 3, ay - Math.abs(uy) * (road.half + 3) - 3, Math.abs(ux) * (road.half + 3) * 2 + 6, Math.abs(uy) * (road.half + 3) * 2 + 6);
        bars.push({ made: CP.Stack.place(m.ops, false), boxes: [box] });
      }
    },
    // Ren's saw, Aya's counting, and three cedars. The new deck stacks itself up, and the road's open
    mendBridge(grow) {
      const road = CP.Land.roads.lines.find(r => r.closedKey);
      for (const t of bars) lower(t, grow);
      bars.length = 0;
      for (const t of logs) lower(t, grow);
      logs.length = 0;
      CP.Stack.place(CP.Props.mended(), grow);
      CP.Land.openRoad(road.closedKey);
    },
  };
  return api;
})();
