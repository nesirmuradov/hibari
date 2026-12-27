/* Times every vehicle on the same two rides, the way a careful player drives with the keys: steering for a point a little way along the road,
   and easing off before a bend it couldn't take any quicker (prompt 18). The countryside loop runs from Hibari up the west, over to the Tea
   Hills and back by Inari Hill; the city loop goes round Old Town, the castle, the harbour and the market. The traffic is put out of the way,
   so every vehicle has the same clear road, and each starts from a standstill. Engine upgrades are off unless asked for.
   Load it in a tab of its own, at 127.0.0.1 so the save at localhost isn't touched (it changes what you own and ride), on a save with every
   road open:
     (0, eval)(await (await fetch('tools/vehicle-bench.js')).text());
     window.__job = Bench.all();          // a few real minutes; then
     Bench.table()                        // one line a vehicle: seconds, average and top speed in units a second, bumps
   See design/vehicle-speeds.md */
'use strict';
window.Bench = {
  // the named road points each ride passes through, in order (CP.Land.roads.node)
  courses: {
    country: ['R1n', 'm2', 'e2', 'e4', 'dbe', 'dr11', 'hb2', 'ru3', 'rbe', 'R1e'],
    city: ['cW', 'b1', 'C1w', 'b2', 'hS', 'in2', 'a3', 'h2', 'h3', 'C2w', 'mk1', 'q1'],
  },
  results: {},
  // every vehicle in ids round one course. Gives { length in units, out: { id: { t, avg, top, stuck, bumps, done } } }
  async ride(ids, names, { engine = 0, cap = 400 } = {}) {
    const world = CP.world, post = CP.Post, m = world.moped, R = CP.Route, U = CP.U, N = CP.Land.roads.node, wps = names.map(k => N[k]);
    // the way round, as one line of map pixels, and how far along it each point is
    let route = [];
    for (let k = 1; k < wps.length; k++) { const seg = R.way(wps[k - 1][0] * U, wps[k - 1][1] * U, wps[k][0] * U, wps[k][1] * U); route = route.concat(k > 1 ? seg.slice(1) : seg); }
    const cum = [0];
    for (let i = 1; i < route.length; i++) cum.push(cum[i - 1] + Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]));
    const total = cum[cum.length - 1];
    const indexAt = d => { let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] < d) lo = mid; else hi = mid; } return hi; };
    const angle = d => { const i = indexAt(Math.min(total, d)), j = indexAt(Math.min(total, d + 16)); return Math.atan2(route[j][1] - route[i][1], route[j][0] - route[i][0]); };
    // the keys, as the game reads them: x steers, y below 0 goes, above 0 brakes
    const realAxis = CP.Input.axis, realTraffic = world.traffic.update;
    let keys = { x: 0, y: 0 };
    CP.Input.axis = () => keys;
    world.traffic.update = () => {};
    for (const c of world.traffic.cars) { c.x = -99999; c.y = -99999; }
    post.state.vehicles = CONTENT.garage.vehicles.map(v => v.id);
    post.state.engine = engine;
    post.state.bag = [];
    const out = {};
    try {
      for (const id of ids) {
        if (!post.ride(id)) { out[id] = null; continue; }
        world.teleport(route[0][0], route[0][1]);
        const h = Math.atan2(route[6][1] - route[0][1], route[6][0] - route[0][0]);
        for (let i = 0; i < 5; i++) { m.heading = h; m.vx = m.vy = 0; CP.step(1 / 30); }
        m.heading = h; m.vx = m.vy = 0;
        const F = m.F, realBump = m.bump.bind(m);
        let t = 0, idx = 0, top = 0, stuck = 0, bumps = 0, last = { x: m.x, y: m.y, t: 0 }, unstick = 0;
        m.bump = s => { bumps++; realBump(s); };
        while (t < cap) {
          if (CP.Input.inModal()) CP.Input.press('Escape');
          // how far along the way it's got: the nearest point a little ahead, or anywhere if it's lost
          let best = idx, bd = Infinity;
          for (let i = idx; i < Math.min(route.length, idx + 80); i++) { const d = Math.hypot(route[i][0] - m.x, route[i][1] - m.y); if (d < bd) { bd = d; best = i; } }
          if (bd > 90) for (let i = 0; i < route.length; i++) { const d = Math.hypot(route[i][0] - m.x, route[i][1] - m.y); if (d < bd) { bd = d; best = i; } }
          idx = best;
          const here = cum[idx];
          if (total - here < 40) break;
          // steer for a point further on the quicker it goes, and ease off for the sharpest bend coming that it couldn't take at this speed
          const along = m.vx * Math.cos(m.heading) + m.vy * Math.sin(m.heading), aim = route[indexAt(Math.min(total, here + 40 + Math.max(0, along) * .25))];
          const want = Math.atan2(aim[1] - m.y, aim[0] - m.x), off = Math.atan2(Math.sin(want - m.heading), Math.cos(want - m.heading));
          let allow = Infinity;
          for (let d = 0; d < 200; d += 16) {
            const a0 = angle(here + d), a1 = angle(here + d + 24), bend = Math.abs(Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0))) / 24;
            if (bend > 1e-4) { const v = Math.max(40, F.turn * .8 / bend); allow = Math.min(allow, Math.sqrt(v * v + 2 * 220 * d)); }
          }
          const y = along < -5 ? -1 : along > allow + 10 ? 1 : along > allow ? 0 : Math.abs(off) > 1.4 ? -.4 : -1;
          keys = { x: CP.clamp(off * 3, -1, 1), y };
          // stuck against something: back off a moment, steering the other way
          if (t > unstick && t - last.t > 3) {
            if (Math.hypot(m.x - last.x, m.y - last.y) < 12) { stuck++; unstick = t + .9; }
            last = { x: m.x, y: m.y, t };
          }
          if (t < unstick) keys = { x: -CP.clamp(off * 3, -1, 1), y: .9 };
          CP.step(1 / 30);
          t += 1 / 30;
          top = Math.max(top, m.speed());
          if (Math.round(t * 30) % 90 === 0) await new Promise(done => setTimeout(done, 0));
        }
        m.bump = realBump;
        out[id] = { t: +t.toFixed(1), avg: +(total / U / t).toFixed(2), top: +(top / U).toFixed(2), stuck, bumps, done: t < cap };
      }
    } finally {
      CP.Input.axis = realAxis;
      world.traffic.update = realTraffic;
    }
    return { length: Math.round(total / U), out };
  },
  // every vehicle round every course
  async all({ engine = 0, ids = CONTENT.garage.vehicles.map(v => v.id) } = {}) {
    for (const name of Object.keys(this.courses)) this.results[name] = await this.ride(ids, this.courses[name], { engine });
    return this.results;
  },
  table() {
    const names = Object.keys(this.results), ids = Object.keys(this.results[names[0]] ? this.results[names[0]].out : {});
    return ids.map(id => `${id.padEnd(12)}` + names.map(n => { const r = this.results[n].out[id]; return r ? ` ${n} ${String(r.t).padStart(6)}s avg ${r.avg.toFixed(1).padStart(5)} top ${r.top.toFixed(1).padStart(5)} bumps ${String(r.bumps).padStart(3)}${r.done ? '' : ' (gave up)'}` : ` ${n} -`; }).join(' |')).join('\n');
  },
};
