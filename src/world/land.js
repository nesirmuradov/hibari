/* The land: its islands, cliffs and terraces, its roads and what colour it is everywhere, all worked out at the start from
   assets/plan.js. Internally it thinks in world units; the rest of the game asks in map pixels, like content.js. */
'use strict';
CP.Land = (() => {
  const P = PLAN, NX = P.width, NY = P.height, U = CP.U, G = 2, VX = NX * G + 1, VY = NY * G + 1, CX = NX + 1, CY = NY + 1, { clamp, lerp, smooth, noise, fbm } = CP;
  const cells = VX * VY, H = new Float32Array(cells), S = new Float32Array(cells), MT = new Float32Array(cells), DECK = new Float32Array(cells).fill(-9);
  const DES = new Float32Array(cells), SNO = new Float32Array(cells), FOR = new Float32Array(cells), SANDY = new Float32Array(cells), WET = new Uint8Array(cells), LABEL = new Uint8Array(CX * CY);
  const sampleOf = (A, x, y) => {
    const gx = clamp(x * G, 0, VX - 1.001), gy = clamp(y * G, 0, VY - 1.001), i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, k = j * VX + i;
    return lerp(lerp(A[k], A[k + 1], fx), lerp(A[k + VX], A[k + VX + 1], fx), fy);
  };
  /* ---------- lines and shapes ---------- */
  function spline(points, step, closed = false) {
    const out = [];
    for (let k = 0; k < points.length - 1; k++) {
      const p0 = points[k - 1] || (closed ? points[points.length - 2] : points[k]), p1 = points[k], p2 = points[k + 1], p3 = points[k + 2] || (closed ? points[1] : p2);
      const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t, at = a => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    out.push(points[points.length - 1].slice());
    return out;
  }
  const loop = points => spline([...points, points[0]], 3, true);
  function distToLine(line, x, y) {
    let best = 1e12;
    for (let k = 0; k < line.length - 1; k++) {
      const a = line[k], b = line[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), ex = a[0] + dx * t - x, ey = a[1] + dy * t - y, d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // every grid point inside a closed shape, one row at a time. `per` is how many points to a unit
  function eachInside(poly, per, w, h, visit) {
    const xs = [];
    for (let j = 0; j < h; j++) {
      const y = j / per;
      xs.length = 0;
      for (let k = 0, n = poly.length - 1; k < poly.length; n = k++) {
        const a = poly[k], b = poly[n];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil(xs[q] * per)); i <= Math.min(w - 1, Math.floor(xs[q + 1] * per)); i++) visit(j * w + i);
    }
  }
  // how far every cell is from the nearest set cell of a mask, in cells (a distance transform: two sweeps, each in straight lines)
  function distanceFrom(mask, w, h) {
    const n = Math.max(w, h), out = new Float64Array(w * h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), FAR = 1e10;
    for (let k = 0; k < out.length; k++) out[k] = mask[k] ? 0 : FAR;
    const sweep = (start, stride, count) => {
      for (let q = 0; q < count; q++) f[q] = out[start + q * stride];
      let top = 0;
      v[0] = 0; z[0] = -FAR; z[1] = FAR;
      for (let q = 1; q < count; q++) {
        let s = ((f[q] + q * q) - (f[v[top]] + v[top] * v[top])) / (2 * q - 2 * v[top]);
        while (s <= z[top]) { top--; s = ((f[q] + q * q) - (f[v[top]] + v[top] * v[top])) / (2 * q - 2 * v[top]); }
        top++;
        v[top] = q; z[top] = s; z[top + 1] = FAR;
      }
      top = 0;
      for (let q = 0; q < count; q++) { while (z[top + 1] < q) top++; const e = q - v[top]; d[q] = e * e + f[v[top]]; }
      for (let q = 0; q < count; q++) out[start + q * stride] = d[q];
    };
    for (let x = 0; x < w; x++) sweep(x, w, h);
    for (let y = 0; y < h; y++) sweep(y * w, 1, w);
    return Float32Array.from(out, Math.sqrt);
  }
  // above zero inside the mask, below zero outside it, in cells
  function signedFrom(mask, w, h) {
    const outside = distanceFrom(mask, w, h), inside = distanceFrom(Uint8Array.from(mask, m => (m ? 0 : 1)), w, h);
    return outside.map((d, k) => (d > 0 ? .5 - d : inside[k] - .5));
  }
  const readCoarse = (A, x, y) => {
    const gx = clamp(x, 0, NX - .001), gy = clamp(y, 0, NY - .001), i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, k = j * CX + i;
    return lerp(lerp(A[k], A[k + 1], fx), lerp(A[k + CX], A[k + CX + 1], fx), fy);
  };
  // a costly fact worked out once per unit, then read back smoothly. `within` is the box [x0, y0, x1, y1] it matters in
  function coarse(fn, within, outside = 0) {
    const A = new Float32Array(CX * CY).fill(outside), [x0, y0, x1, y1] = within || [0, 0, NX, NY];
    for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(NY, Math.ceil(y1)); j++) for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(NX, Math.ceil(x1)); i++) A[j * CX + i] = fn(i, j);
    // its grid goes with it, for keeping
    const read = (x, y) => readCoarse(A, x, y);
    read.grid = A;
    return read;
  }
  const boxOf = (line, pad) => {
    const xs = line.map(p => p[0]), ys = line.map(p => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  const landAt = (x, y) => P.lands[LABEL[clamp(Math.round(y), 0, NY) * CX + clamp(Math.round(x), 0, NX)] - 1];
  // how far a place is from the harbour's stone edge
  let quayAt = () => 99;

  /* ---------- the road network ---------- */
  const roads = { segs: {}, lines: [], gone: [], oneWay: new Set(), closed: new Set(), crossings: [], bridges: [], half: { highway: 24, street: 21, lane: 16, pier: 14, expressway: 46 } };
  // HIGH_RAMP: how far, in units, a high road bridge takes to climb from its bank to its full height. HIGH_APPROACH: how far inland it starts
  const GW = NX * 6, GH = NY * 6, CELL = U / 6, PIER_Z = 1.18, HIGH_RAMP = 38, HIGH_APPROACH = 9;
  /* Where there's road, as bits: 1 for a road, 2 for the expressway, and 4 for a road that's gone, the old pier where the expressway comes in.
     The expressway came last, so the trees and rocks are laid out as the map was before it (old), with the pier and without it, and the ones
     that would be on it are left out. So none of the others moves */
  const roadMask = new Uint8Array(GW * GH);
  // where the ground's paved (prompt 20): it rides like a road, though nothing laid out round the roads takes any notice of it
  const pavedMask = new Uint8Array(GW * GH);
  const onPaving = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i >= 0 && j >= 0 && i < GW && j < GH && pavedMask[j * GW + i] === 1; };
  const onRoad = (x, y, old = false) => {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
    return i >= 0 && j >= 0 && i < GW && j < GH && (roadMask[j * GW + i] & (old ? 5 : 3)) > 0;
  };
  const nearRoad = (x, y, r, old = false) => onRoad(x, y, old) || onRoad(x - r, y, old) || onRoad(x + r, y, old) || onRoad(x, y - r, old) || onRoad(x, y + r, old);
  // a shortcut's worn track (0.281v): bit 8, which onRoad doesn't look at
  const onShortcut = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i >= 0 && j >= 0 && i < GW && j < GH && (roadMask[j * GW + i] & 8) > 0; };
  const nearShortcut = (x, y, r) => onShortcut(x, y) || onShortcut(x - r, y) || onShortcut(x + r, y) || onShortcut(x, y - r) || onShortcut(x, y + r);
  // is a whole round patch clear of every road? For things as wide as a big rock, where four points to either side won't do
  const clearOfRoad = (x, y, r, old = false) => {
    if (onRoad(x, y, old)) return false;
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28319; if (onRoad(x + Math.cos(a) * r, y + Math.sin(a) * r, old) || onRoad(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, old)) return false; }
    return true;
  };
  /* ---------- the railway ---------- */
  // its lines, its bridges, the roads it crosses, and its stations. A line is a single track, with a passing loop at each station: there the
  // track splits in two round an island platform, so that trains going opposite ways can pass, and a paved way leads from the end of the
  // platform, over one of the two tracks, to the nearest road. A line can close into a loop. half: half the width of the track bed, in map
  // pixels. spread: how far each track of a passing loop is from the middle of the line there. ramp: how long it takes to split, and to join
  // again. The rest of the island keeps off all of it: `keepOff` holds how far each half unit of the map is from the railway's edge, in map
  // pixels, up to `FAR`
  // clear: how high a viaduct's rails stand over a road that passes under it, in units: room for a bus, and for the girders
  const rails = { lines: [], bridges: [], road: [], half: 11, platformHalf: 13, platformLong: 84, wayHalf: 12, spread: 24, ramp: 80, clear: 2.6 };
  // keepOff: how far each half unit is from any railway. keepOld: the same for the loop line alone, the map as it was before the yellow line came,
  // so that what's round the yellow line is laid out as it always was, and only what's on it is left out
  const FAR = 64, KG = 2, KW = NX * KG, KH = NY * KG, keepOff = new Float32Array(KW * KH).fill(FAR), keepOld = new Float32Array(KW * KH).fill(FAR);
  let keepInto = [keepOff, keepOld];
  const nearRail = (x, y, r = 0, old = false) => {
    const i = Math.floor(x / U * KG), j = Math.floor(y / U * KG);
    return i >= 0 && j >= 0 && i < KW && j < KH && (old ? keepOld : keepOff)[j * KW + i] < r + U / KG * .71;
  };
  // the distance from each half unit nearby to a stretch of line with this half-width
  const keepOffLine = (pts, half) => {
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1], [bx, by] = pts[k], x0 = Math.min(ax, bx) - half - FAR, x1 = Math.max(ax, bx) + half + FAR, y0 = Math.min(ay, by) - half - FAR, y1 = Math.max(ay, by) + half + FAR;
      const dx = bx - ax, dy = by - ay, ll = dx * dx + dy * dy || 1;
      for (let j = Math.max(0, Math.floor(y0 / U * KG)); j <= Math.min(KH - 1, Math.floor(y1 / U * KG)); j++) for (let i = Math.max(0, Math.floor(x0 / U * KG)); i <= Math.min(KW - 1, Math.floor(x1 / U * KG)); i++) {
        const px = (i + .5) / KG * U, py = (j + .5) / KG * U, t = clamp(((px - ax) * dx + (py - ay) * dy) / ll, 0, 1), d = Math.hypot(px - ax - dx * t, py - ay - dy * t) - half, at = j * KW + i;
        for (const grid of keepInto) if (d < grid[at]) grid[at] = Math.max(0, d);
      }
    }
  };
  // where a line crosses another: the point, and how far along each it is
  const crossingOf = (a, b, c, d) => {
    const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0];
    if (Math.abs(den) < 1e-9) return null;
    const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: a[0] + r[0] * t, y: a[1] + r[1] * t, t, u } : null;
  };
  // every road a line of points crosses: where, how far along the line, and which way the road runs there
  const roadsCrossed = (line, closed) => {
    const out = [], n = line.length, at = [0];
    for (let k = 1; k < n; k++) at.push(at[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
    /* The line in runs of 32 pieces, each with the box it fits in, a pixel to spare all round. A piece of road is only tried against the runs
       whose box it reaches. Every pair that could cross is still tried, and in the same order as trying them all, so what comes out is the
       same. Trying every piece of every road against every piece of every line was a fifth of the whole time the game takes to load (0.252v) */
    const last = closed ? n : n - 1, RUN = 32, boxes = [];
    for (let k0 = 1; k0 <= last; k0 += RUN) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let k = k0 - 1, e = Math.min(last, k0 + RUN - 1); k <= e; k++) { const p = line[k % n]; x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
      boxes.push([x0 - 1, y0 - 1, x1 + 1, y1 + 1]);
    }
    for (const road of roads.lines) {
      if (road.kind === 'pier') continue;
      for (let m = 1; m < road.line.length; m++) {
        const c0 = road.line[m - 1], c1 = road.line[m], rx0 = Math.min(c0[0], c1[0]), rx1 = Math.max(c0[0], c1[0]), ry0 = Math.min(c0[1], c1[1]), ry1 = Math.max(c0[1], c1[1]);
        for (let run = 0; run < boxes.length; run++) {
          const box = boxes[run];
          if (rx1 < box[0] || rx0 > box[2] || ry1 < box[1] || ry0 > box[3]) continue;
          for (let k = run * RUN + 1, e = Math.min(last, (run + 1) * RUN); k <= e; k++) {
            const a = line[k - 1], b = line[k % n], c = crossingOf(a, b, c0, c1);
            if (!c) continue;
            const qx = c1[0] - c0[0], qy = c1[1] - c0[1], ql = Math.hypot(qx, qy) || 1;
            out.push({ x: c.x, y: c.y, n: k, s: at[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]) * c.t, road, m, rx: qx / ql, ry: qy / ql, roadAngle: Math.atan2(qy, qx), railAngle: Math.atan2(b[1] - a[1], b[0] - a[0]), half: road.half });
          }
        }
      }
    }
    return out.sort((p, q) => p.s - q.s);
  };
  // how far a track is out from the middle of the line, s map pixels along it: nothing, except in a passing loop. track 0 or 1
  const railOffset = (rail, s, track) => {
    for (const z of rail.zones) {
      if (s <= z.s0 || s >= z.s1) continue;
      const f = s < z.s0 + rails.ramp ? smooth((s - z.s0) / rails.ramp) : s > z.s1 - rails.ramp ? smooth((z.s1 - s) / rails.ramp) : 1;
      return (track ? -1 : 1) * rails.spread * f;
    }
    return 0;
  };
  // a point s map pixels along the middle of a line: where it is, how high, which way the line runs, and which way is sideways. A loop goes
  // round and round
  const railAt = (rail, s) => {
    const at = rail.at, n = rail.line.length;
    s = rail.loop ? ((s % rail.length) + rail.length) % rail.length : Math.max(0, Math.min(rail.length, s));
    let lo = 0, hi = n - 1;
    if (s >= at[n - 1]) { lo = n - 1; hi = rail.loop ? 0 : n - 1; } else while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (at[mid] <= s) lo = mid; else hi = mid; }
    const a = rail.line[lo], b = rail.line[hi], span = hi === lo ? 1 : (hi === 0 ? rail.length - at[lo] : at[hi] - at[lo]), f = Math.min(1, (s - at[lo]) / (span || 1)), za = rail.zs ? rail.zs[lo] : 0, zb = rail.zs ? rail.zs[hi] : 0;
    const dx = hi === lo ? b[0] - rail.line[Math.max(0, lo - 1)][0] : b[0] - a[0], dy = hi === lo ? b[1] - rail.line[Math.max(0, lo - 1)][1] : b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, z: za + (zb - za) * f, ux: dx / d, uy: dy / d, nx: -dy / d, ny: dx / d, yaw: Math.atan2(dy, dx), n: lo };
  };
  // the same on one of the tracks: out to the side in a passing loop, and turned a little where it splits and joins
  const trackAt = (rail, s, track) => {
    if (rail.loop) s = ((s % rail.length) + rail.length) % rail.length;
    const p = railAt(rail, s), o = railOffset(rail, s, track), o2 = railOffset(rail, s + 4, track);
    p.x += p.nx * o; p.y += p.ny * o;
    p.yaw += Math.atan2(o2 - o, 4);
    p.off = o;
    return p;
  };
  // a track as a line of points, from s0 to s1, every `step` map pixels
  const trackLine = (rail, s0, s1, track, step = 5) => {
    const out = [];
    for (let s = s0; s < s1; s += step) { const p = trackAt(rail, s, track); out.push([p.x, p.y]); }
    const p = trackAt(rail, s1, track);
    out.push([p.x, p.y]);
    return out;
  };
  function traceRails() {
    for (const R of P.rails || []) {
      const shape = c => (R.loop ? spline([...c, c[0]], 5, true) : spline(c, 5));
      // the stretches up on a viaduct, from the point of the line nearest one end to the point nearest the other, as [s0, s1] along it
      // ships: where a boat passes under it, [x, y, z], with the rails at least z high there (prompt 17: the ferry)
      const raisedOf = (line, at) => (R.viaducts || []).map(v => {
        const nearest = p => { let best = 0, bd = Infinity; line.forEach(([x, y], k) => { const d = Math.hypot(x / U - p[0], y / U - p[1]); if (d < bd) { bd = d; best = k; } }); return at[best]; };
        const span = [v.from, v.to].map(nearest).sort((a, b) => a - b);
        span.ships = (v.ships || []).map(([x, y, z]) => [nearest([x, y]), z]);
        return span;
      });
      // the line goes where the plan says, smoothly. It isn't bent to meet roads square: it crosses each one at whatever angle it meets it, so
      // the plan puts it where that's near enough square
      // a line that joins another starts, or ends, exactly on it: at the point of that line nearest where the plan says
      const join = j => {
        if (!j) return null;
        const parent = rails.lines.find(q => q.id === j.line);
        let best = 0, bd = Infinity;
        parent.line.forEach(([x, y], k) => { const d = Math.hypot(x / U - j.at[0], y / U - j.at[1]); if (d < bd) { bd = d; best = k; } });
        const p = railAt(parent, parent.at[best]);
        return { parent, s: parent.at[best], x: p.x, y: p.y, until: j.until || null };
      };
      const start = join(R.start), end = join(R.end), ctrl = R.points.map(p => [p[0] * U, p[1] * U]);
      if (start) ctrl.unshift([start.x, start.y]);
      if (end) ctrl.push([end.x, end.y]);
      const line = shape(ctrl);
      if (R.loop) line.pop();
      // only the loop line counts for laying out what was there before the railway's newer lines
      keepInto = R.id === 'loop' ? [keepOff, keepOld] : [keepOff];
      const n = line.length, at = [0];
      for (let k = 1; k < n; k++) at.push(at[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
      const length = R.loop ? at[n - 1] + Math.hypot(line[0][0] - line[n - 1][0], line[0][1] - line[n - 1][1]) : at[n - 1];
      // the roads it crosses on the level, and the ones that pass under a viaduct
      // and the high road bridges it passes under, which aren't crossings at all
      const raised = raisedOf(line, at), crossed = roadsCrossed(line, R.loop).filter(c => !c.road.high), over = c => raised.some(([a, b]) => c.s > a && c.s < b);
      const rail = { id: R.id, colour: R.colour, loop: !!R.loop, line, at, length, half: rails.half, stations: [], crossings: crossed.filter(c => !over(c)), under: crossed.filter(over), raised, walks: [], zones: [], shut: R.shut || [], start, end, trains: R.trains || 0, ships: (R.viaducts || []).flatMap(v => (v.ships || []).map(([x, y]) => [x * U, y * U])) };
      // each station: an island platform between the two tracks of a passing loop, and a way from one end of it, over a track, to a road
      const PL = rails.platformLong, H2 = rails.platformHalf, SP = rails.spread;
      for (const st of R.stations) {
        let k0 = 0, best = Infinity;
        line.forEach(([x, y], k) => { const d = Math.hypot(x / U - st.at[0], y / U - st.at[1]); if (d < best) { best = d; k0 = k; } });
        // a halt has one track and a platform beside it: no passing loop. Its zone is only the platform's length, and nothing spreads apart
        const s = at[k0], p = railAt(rail, s), halt = !!st.halt, zone = halt ? { s0: s - PL, s1: s + PL, s, halt } : { s0: s - PL - rails.ramp - 6, s1: s + PL + rails.ramp + 6, s };
        if (!halt) rail.zones.push(zone);
        const near = rail.crossings.find(c => Math.abs(c.s - s) < (halt ? PL + 3 * U : PL + rails.ramp + 3 * U));
        if (near) console.warn('A level crossing is too near the station', st.id, Math.round(near.x / U), Math.round(near.y / U));
        // the way out: across from the end of the platform, over the track on that side, and on to the closest road. Whichever end and side is
        // nearest. From a halt it goes straight off the platform's outer edge, which is on whichever side has the nearest road
        const SIDE = rails.half + H2 + 1;
        let way = null, cost = Infinity;
        // the plan can say which end, and which side, when the nearest road isn't the best way to go
        for (const e of st.way ? [st.way.end] : [-1, 1]) for (const side of st.way ? [st.way.side] : [-1, 1]) {
          const q = railAt(rail, s + e * (PL - 10)), o = halt ? SIDE : 0, a = [q.x + q.nx * side * o, q.y + q.ny * side * o], b = [a[0] + q.nx * side * (halt ? H2 + 24 : SP + 30), a[1] + q.ny * side * (halt ? H2 + 24 : SP + 30)];
          for (const road of roads.lines) {
            // the expressway is no way to walk to a platform
            if (road.kind === 'pier' || road.kind === 'expressway') continue;
            for (const r of road.line) {
              const d = Math.hypot(r[0] - b[0], r[1] - b[1]);
              if (d >= cost || P.gates.some(g => Math.hypot(r[0] / U - g.x, r[1] / U - g.y) < 4.5) || rail.crossings.some(c => Math.hypot(r[0] - c.x, r[1] - c.y) < 3 * U)) continue;
              cost = d; way = { e, side, pts: [a, b, [r[0], r[1]]], s: s + e * (PL - 10) };
            }
          }
        }
        // a halt's platform stands beside the track, on the side the way out leaves from
        const po = halt ? way.side * SIDE : 0, from = railAt(rail, s - PL), to = railAt(rail, s + PL);
        rail.stations.push({ id: st.id, halt, side: halt ? way.side : 0, up: st.up || 0, n: p.n, s, x: p.x, y: p.y, ux: p.ux, uy: p.uy, rx: p.nx, ry: p.ny, mid: [p.x + p.nx * po, p.y + p.ny * po], from: [from.x + from.nx * po, from.y + from.ny * po], to: [to.x + to.nx * po, to.y + to.ny * po], zone, way: way.pts, walkSide: way.side, walkS: way.s });
        // where the way crosses its track: a crossing nobody guards, where a train stops for anyone on it. A halt's way crosses no track
        if (halt) continue;
        const w = railAt(rail, way.s), track = way.side > 0 ? 0 : 1;
        rail.walks.push({ walk: true, station: st.id, x: w.x + w.nx * way.side * SP, y: w.y + w.ny * way.side * SP, s: way.s, track, half: rails.wayHalf, roadAngle: Math.atan2(w.ny * way.side, w.nx * way.side), railAngle: w.yaw });
      }
      rail.zones.sort((a, b) => a.s - b.s);
      rail.stations.sort((a, b) => a.s - b.s);
      rails.lines.push(rail);
      keepOffLine(R.loop ? [...line, line[0]] : line, rails.half + 4);
      for (const st of rail.stations) {
        for (const t of [0, 1]) keepOffLine(trackLine(rail, st.zone.s0, st.zone.s1, t), rails.half + 4);
        // a halt's platform, beside its track
        if (st.halt) keepOffLine([st.from, st.to], rails.platformHalf + 4);
        keepOffLine(st.way, rails.wayHalf);
      }
    }
  }
  // the roads' lines, before anything knows how high the land is
  function traceRoads() {
    const node = { ...P.nodes }, uses = {};
    for (const [id, ring] of Object.entries(P.rings)) {
      const { x, y, r } = ring, kind = ring.kind || 'highway', sides = ['w', 'n', 'e', 's', 'w'], part = Math.max(6, Math.ceil(Math.PI * r * U / 2 / 5)), line = [];
      node[id + 'w'] = [x - r, y]; node[id + 's'] = [x, y + r]; node[id + 'e'] = [x + r, y]; node[id + 'n'] = [x, y - r];
      // a true circle, driven clockwise as seen on the map, which keeps everyone on the left
      for (let k = 0; k <= part * 4; k++) { const a = Math.PI + k / (part * 4) * 6.28319; line.push([(x + Math.cos(a) * r) * U, (y + Math.sin(a) * r) * U]); }
      for (let q = 0; q < 4; q++) {
        const key = id + sides[q] + '|' + id + sides[q + 1];
        roads.segs[key] = line.slice(q * part, (q + 1) * part + 1);
        roads.oneWay.add(key);
      }
      roads.lines.push({ kind, line, half: roads.half[kind], ring });
    }
    for (const way of P.ways) for (const n of new Set(way.nodes)) uses[n] = (uses[n] || 0) + 1;
    roads.node = node;
    for (const way of P.ways) {
      const pts = way.nodes.map(n => { if (!node[n]) throw new Error('No point called ' + n); return [node[n][0] * U, node[n][1] * U]; }), closed = way.nodes[0] === way.nodes[way.nodes.length - 1];
      const line = spline(pts, 5, closed);
      // a road that's gone is only remembered for laying out what was round it
      if (way.gone) { roads.gone.push({ line, half: roads.half[way.kind] }); continue; }
      // cut the smooth line at its named points, so a route can be stitched from pieces
      const cuts = pts.map(p => { let best = 0, d = 1e12; line.forEach((q, k) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; best = k; } }); return best; });
      cuts[cuts.length - 1] = line.length - 1;
      cuts[0] = 0;
      for (let k = 0; k < way.nodes.length - 1; k++) roads.segs[way.nodes[k] + '|' + way.nodes[k + 1]] = line.slice(cuts[k], cuts[k + 1] + 1);
      const half = roads.half[way.kind];
      const road = { kind: way.kind, line, half, bridge: way.bridge, ends: [], until: way.until, stub: way.stub, lanes: way.lanes || 1, high: way.high || 0 };
      if (way.closed) { road.closedKey = way.closed.join('|'); roads.closed.add(road.closedKey); }
      roads.lines.push(road);
      if (way.kind !== 'pier' && !closed) for (const [n, q] of [[way.nodes[0], 0], [way.nodes[way.nodes.length - 1], line.length - 1]]) if (uses[n] === 1 && !P.rings[n.slice(0, -1)]) road.ends.push(q);
      // zebra crossings on the way out of every junction
      if (way.kind !== 'lane' && way.kind !== 'pier') way.nodes.forEach((n, q) => {
        if ((uses[n] || 0) + (P.rings[n.slice(0, -1)] ? 1 : 0) < 2) return;
        for (const dir of [-1, 1]) {
          const at = cuts[q] + dir * 6, a = line[at], b = line[at + 1];
          if (a && b) roads.crossings.push({ x: a[0], y: a[1], dx: b[0] - a[0], dy: b[1] - a[1], half });
        }
      });
    }
  }
  // the shortest way from one named point to another, keeping to the one-way roads
  let links = null;
  function pathBetween(from, to) {
    if (!links) {
      links = {};
      const add = (a, b, len) => { (links[a] = links[a] || []).push([b, len]); };
      for (const [key, line] of Object.entries(roads.segs)) {
        if (roads.closed.has(key)) continue;
        const [a, b] = key.split('|');
        let len = 0;
        for (let k = 1; k < line.length; k++) len += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
        add(a, b, len);
        if (!roads.oneWay.has(key)) add(b, a, len);
      }
    }
    const best = { [from]: 0 }, cameFrom = {}, open = new Set([from]);
    while (open.size) {
      let here = null;
      for (const n of open) if (here === null || best[n] < best[here]) here = n;
      open.delete(here);
      if (here === to) break;
      for (const [next, len] of links[here] || []) {
        const cost = best[here] + len;
        if (best[next] === undefined || cost < best[next]) { best[next] = cost; cameFrom[next] = here; open.add(next); }
      }
    }
    if (best[to] === undefined) throw new Error('No road from ' + from + ' to ' + to);
    const path = [to];
    while (path[0] !== from) path.unshift(cameFrom[path[0]]);
    return path;
  }

  /* ---------- the shape of the land ---------- */
  function shape() {
    // the outlines, on a coarse grid, and a smooth wobble so no coast looks drawn with a ruler
    const coarseMask = new Uint8Array(CX * CY);
    P.lands.forEach((land, n) => eachInside(loop(land.line), 1, CX, CY, k => { coarseMask[k] = 1; LABEL[k] = n + 1; }));
    for (let pass = 0; pass < 5; pass++) {
      const old = LABEL.slice();
      for (let j = 1; j < NY; j++) for (let i = 1; i < NX; i++) {
        const k = j * CX + i;
        if (!old[k]) LABEL[k] = old[k - 1] || old[k + 1] || old[k - CX] || old[k + CX];
      }
    }
    const S0 = signedFrom(coarseMask, CX, CY), fine = new Uint8Array(cells), quayLines = P.quays.map(q => spline(q.line, 1.5));
    quayAt = coarse((x, y) => Math.min(...quayLines.map(line => distToLine(line, x, y))), boxOf(quayLines.flat(), 10), 99);
    for (let r = 0; r < VY; r++) for (let c = 0; c < VX; c++) {
      const x = c / G, y = r / G, s0 = readCoarse(S0, x, y);
      if (s0 < -5) continue;
      // a stone quay runs straight; only nature wobbles
      const land = landAt(x, y), wobble = ((fbm(x / 15 + 3, y / 15, 3) - .5) * 5.5 + (noise(x / 4.2, y / 4.2) - .5) * 1.4) * (land && land.biome === 'rock' ? .45 : 1) * smooth(clamp((quayAt(x, y) - 1.5) / 5, 0, 1));
      if (s0 + wobble > 0) fine[r * VX + c] = 1;
    }
    const stampFine = (x, y, radius, value) => {
      for (let r = Math.max(0, Math.floor((y - radius) * G)); r <= Math.min(VY - 1, Math.ceil((y + radius) * G)); r++) for (let c = Math.max(0, Math.floor((x - radius) * G)); c <= Math.min(VX - 1, Math.ceil((x + radius) * G)); c++) {
        if (Math.hypot(c / G - x, r / G - y) <= radius) fine[r * VX + c] = value;
      }
    };
    // a road near the coast keeps its feet dry; only a real crossing becomes a bridge. The expressway leaves the coast as it was: it goes out
    // over the water on its bridge from wherever the land ends
    for (const road of roads.lines) {
      if (road.kind === 'pier' || road.kind === 'expressway') continue;
      for (let n = 0; n < road.line.length; n += 2) {
        const x = road.line[n][0] / U, y = road.line[n][1] / U;
        if (readCoarse(S0, x, y) > -1.2) stampFine(x, y, road.half / U + 1.2, 1);
      }
    }
    const riverLine = spline(P.river.line, 1.5), { pool, fall, lake, stream, ponds, ice } = P;
    riverLine.forEach(([x, y], n) => stampFine(x, y, lerp(P.river.from, P.river.to, n / riverLine.length) + (noise(x / 6 + 9, y / 6) - .5) * 1, 0));
    stampFine(pool.x, pool.y, pool.r, 0);
    const signed = signedFrom(fine, VX, VY);
    for (let k = 0; k < cells; k++) S[k] = signed[k] / G;

    // facts that change slowly: worked out per unit
    const rangeLines = P.ranges.map(r => ({ ...r, path: spline(r.line, 4) }));
    const rangeAt = coarse((x, y) => {
      let m = 0;
      for (const r of rangeLines) {
        const near = distToLine(r.path, x, y);
        if (near < r.wide) m = Math.max(m, r.tall * smooth(1 - near / r.wide));
      }
      return m;
    });
    const riverAt = coarse((x, y) => {
      let best = 1e12, at = 0;
      for (let k = 0; k < riverLine.length - 1; k += 2) {
        const e = Math.hypot(riverLine[k][0] - x, riverLine[k][1] - y);
        if (e < best) { best = e; at = k / riverLine.length; }
      }
      return best - lerp(P.river.from, P.river.to, at);
    }, boxOf(riverLine, 14), 99);
    const forestAt = coarse((x, y) => {
      let m = 0;
      for (const [fx, fy, fr] of P.forests) m = Math.max(m, clamp((fr - Math.hypot(x - fx, y - fy)) / 9, 0, 1));
      return smooth(m);
    });
    const beachAt = coarse((x, y) => {
      let m = 0;
      for (const [bx, by, br] of P.beaches) m = Math.max(m, clamp((br - Math.hypot(x - bx, y - by)) / (br * .4), 0, 1));
      return smooth(m);
    });
    // each terrace: how far every cell near it is from its edge
    const tiers = P.tiers.map(t => {
      const soft = t.soft || [], most = Math.max(t.edge, ...soft.map(q => q[3])) + 2, [bx0, by0, bx1, by1] = boxOf(t.line, most);
      const c0 = Math.max(0, Math.floor(bx0 * G)), r0 = Math.max(0, Math.floor(by0 * G)), c1 = Math.min(VX - 1, Math.ceil(bx1 * G)), r1 = Math.min(VY - 1, Math.ceil(by1 * G)), w = c1 - c0 + 1, h = r1 - r0 + 1, mask = new Uint8Array(w * h);
      eachInside(loop(t.line).map(p => [p[0] - c0 / G, p[1] - r0 / G]), G, w, h, k => { mask[k] = 1; });
      return { ...t, c0, r0, c1, r1, w, soft, away: distanceFrom(mask, w, h) };
    });
    const tierWeight = (t, c, r, x, y) => {
      if (c < t.c0 || c > t.c1 || r < t.r0 || r > t.r1) return 0;
      const d = t.away[(r - t.r0) * t.w + c - t.c0] / G;
      if (d <= 0) return 1;
      let edge = t.edge;
      for (const [sx, sy, reach, wide] of t.soft) {
        const near = Math.hypot(x - sx, y - sy);
        if (near < reach) edge = Math.max(edge, lerp(t.edge, wide, smooth(1 - near / reach)));
      }
      return smooth(clamp(1 - d / edge, 0, 1));
    };
    const streamLine = spline(stream.line, 1);
    const pondLevel = q => { const land = landAt(q.x, q.y); q.z = land.top - .2; return q; };
    ponds.forEach(pondLevel);
    for (let r = 0; r < VY; r++) for (let c = 0; c < VX; c++) {
      const k = r * VX + c, x = c / G, y = r / G, s = S[k], land = landAt(x, y);
      if (s <= 0) { H[k] = Math.max(-1.6, s * .5); if (s > -1 && land) { DES[k] = land.biome === 'sand' ? 1 : 0; SNO[k] = land.biome === 'snow' ? 1 : 0; } continue; }
      const biome = land ? land.biome : 'green', dw = biome === 'sand' ? 1 : 0, sw = biome === 'snow' ? 1 : 0;
      DES[k] = dw; SNO[k] = sw;
      FOR[k] = biome === 'green' ? clamp(forestAt(x, y) + (fbm(x / 22 + 4, y / 22, 2) - .5) * .8 * forestAt(x, y), 0, 1) : 0;
      let base = land ? land.top : 1, tiered = 0;
      for (const t of tiers) {
        const w = tierWeight(t, c, r, x, y);
        if (w > 0) { base = lerp(base, t.z, w); tiered = Math.max(tiered, w); }
      }
      const cliff = smooth(clamp(s / (quayAt(x, y) < 3 ? .3 : clamp(base * .8, .7, 1.25)), 0, 1)) * base, bw = beachAt(x, y);
      const gentle = .42 * smooth(clamp(s / .6, 0, 1)) + (base - .42) * smooth(clamp((s - 1) / 8, 0, 1));
      SANDY[k] = bw;
      const inland = smooth(clamp(s / 7, 0, 1)), hills = Math.max(0, fbm(x / 34 + 11, y / 34 + 7, 3) - .36) * 2.1 * inland * (1 - tiered) * (1 - dw * .7);
      const dunes = dw * (Math.sin(x * .42 + y * .2 + fbm(x / 12, y / 12, 2) * 6) * .5 + .5) * .34 * inland;
      const ridged = 1 - Math.abs(2 * fbm(x / 17 + 5, y / 17, 3) - 1), mk = rangeAt(x, y), mh = mk * (.5 + ridged * .85);
      let h = lerp(cliff, gentle, bw) + hills + dunes + mh, solid = mh;
      for (const q of P.knolls) { const d = Math.hypot((x - q.x) / q.rx, (y - q.y) / q.ry); if (d < 1) h += q.tall * smooth(1 - d); }
      // Mount Fuji: a huge sweep of a cone, a little ridged, with a small dip at the very top
      if (P.fuji) {
        const q = P.fuji, near = Math.hypot(x - q.x, y - q.y) / q.r;
        if (near < 1) {
          const ang = Math.atan2(y - q.y, x - q.x), cone = q.tall * Math.pow(1 - near, 1.6) * (1 + (Math.sin(ang * 9 + 1.3) * .05 + Math.sin(ang * 23) * .03) * Math.min(1, near * 3)) - (near < .03 ? (.03 - near) * 12 : 0);
          q.base = base;
          h = Math.max(h * (1 - (1 - near) * .4), base + cone);
          if (cone > .35) solid = Math.max(solid, 2);
        }
      }
      if (biome === 'rock') { h = cliff + (noise(x * 1.4, y * 1.4) - .3) * .9 * inland; solid = 2; }
      // the river runs in a low green valley, once it has left the rocks under the falls
      const rv = riverAt(x, y);
      if (rv < 9 && y > 60) h = lerp(Math.min(h, .64 + Math.max(0, rv) * .1), h, smooth(clamp(rv / 9, 0, 1)));
      if (dw) for (const [mx, my, mr, tall] of P.mesas) {
        const d = (Math.hypot(x - mx, y - my) + (noise(x / 3 + mx, y / 3) - .5) * 1.6) / mr;
        if (d < 1.2) {
          const rise = lerp(base, base + tall, smooth(clamp((1.2 - d) / .24, 0, 1)));
          if (rise > h) h = rise;
          if (rise > base + .5) solid = Math.max(solid, rise);
        }
      }
      // water that lies up on the land
      const still = (d, z, rim) => {
        if (d < 1) { h = z - .6; WET[k] = 1; } else if (d < 1 + rim) h = lerp(z - .1, h, smooth((d - 1) / rim));
      };
      still(Math.hypot((x - lake.x) / lake.rx, (y - lake.y) / lake.ry) + (noise(x / 5, y / 5) - .5) * .24, lake.z, .34);
      if (x > stream.line[0][0] - 8 && x < stream.line[3][0] + 8 && y > stream.line[0][1] - 8 && y < stream.line[3][1] + 4) still(distToLine(streamLine, x, y) / stream.half, stream.z, .7);
      for (const q of ponds) if (land && Math.abs(x - q.x) < q.rx * 2 && Math.abs(y - q.y) < q.ry * 2) {
        const d = Math.hypot((x - q.x) / q.rx, (y - q.y) / q.ry) + (noise(x / 3 + q.x, y / 3) - .5) * .2;
        still(d, q.z, .7);
      }
      const onIce = Math.hypot((x - ice.x) / ice.rx, (y - ice.y) / ice.ry);
      if (onIce < 1.5) h = lerp(base + .08, h, smooth(clamp((onIce - 1) / .5, 0, 1)));
      // the notch the waterfall has worn in the cliff, with a ledge halfway down
      const across = Math.abs(x - fall.x);
      if (across < fall.width + 1.4 && y > fall.top - 1 && y < fall.foot) {
        const z = y < fall.top ? fall.z - .1 : y < fall.ledge ? lerp(fall.z - .1, fall.ledgeZ, Math.pow((y - fall.top) / (fall.ledge - fall.top), .8)) : y < fall.ledgeEnd ? lerp(fall.ledgeZ, fall.ledgeZ - .22, (y - fall.ledge) / (fall.ledgeEnd - fall.ledge)) : lerp(fall.ledgeZ - .22, -.12, Math.pow((y - fall.ledgeEnd) / (fall.foot - fall.ledgeEnd), .8));
        h = lerp(h, z, smooth(clamp((fall.width + 1.4 - across) / 1.6, 0, 1)));
        solid = Math.max(solid, 2);
      }
      for (const q of P.stairs) if (Math.abs(x - q.x) < q.wide / 2 && y > q.north && y < q.south) {
        h = lerp(q.top, q.low, (y - q.north) / (q.south - q.north)) - .07;
        solid = 0;
      }
      MT[k] = solid;
      H[k] = h;
    }
    // towns and set pieces stand on level ground
    const level = (x0, y0, x1, y1, soft, z) => {
      for (let r = Math.max(0, Math.floor((y0 - soft) * G)); r <= Math.min(VY - 1, Math.ceil((y1 + soft) * G)); r++) for (let c = Math.max(0, Math.floor((x0 - soft) * G)); c <= Math.min(VX - 1, Math.ceil((x1 + soft) * G)); c++) {
        const k = r * VX + c, x = c / G, y = r / G, d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
        if (d < soft && S[k] > 0 && !WET[k]) H[k] = lerp(H[k], z, smooth(1 - d / soft));
      }
    };
    for (const t of P.towns) {
      const z = t.z = landAt(t.x, t.y).top + .05;
      for (let r = Math.floor((t.y - t.r - 7) * G); r <= Math.ceil((t.y + t.r + 7) * G); r++) for (let c = Math.floor((t.x - t.r - 7) * G); c <= Math.ceil((t.x + t.r + 7) * G); c++) {
        const k = r * VX + c, d = Math.hypot(c / G - t.x, r / G - t.y);
        if (k >= 0 && k < cells && d < t.r + 7 && S[k] > 0 && !WET[k]) { const w = smooth(clamp((t.r + 7 - d) / 8, 0, 1)) * .96; H[k] = lerp(H[k], z, w); MT[k] = lerp(MT[k], 0, w); }
      }
    }
    for (const [x, y, w, d] of [...P.fields, ...P.pens]) level(x, y, x + w, y + d, 2, sampleOf(H, x + w / 2, y + d / 2));
    for (const [kind, x, y, options] of P.pieces) {
      const boxes = MANIFEST.footprints[kind] ? MANIFEST.footprints[kind](options || {}) : [];
      // small things just stand where they are: flattening the ground for them would scar a slope or the foot of a wall
      if (!boxes.length || kind === 'gate' || kind === 'fox' || kind === 'column') continue;
      const x0 = Math.min(...boxes.map(b => b[0])), y0 = Math.min(...boxes.map(b => b[1])), x1 = Math.max(...boxes.map(b => b[2])), y1 = Math.max(...boxes.map(b => b[3]));
      level(x + x0, y + y0, x + x1, y + y1, 1.8, sampleOf(H, x + (x0 + x1) / 2, y + (y0 + y1) / 2));
    }
  }
  /* ---------- the land's shape, kept between visits (0.252v) ----------
     Working out the shape of the land is the longest step of loading that makes nothing but numbers: nine grids, how far each place is from
     a quay, and three small things it leaves on the plan. So they're kept in the browser, under a key made of everything they're worked out
     from, and the next time the game loads they're read back instead. Change the plan, a piece's footprint or the code that does the
     shaping, and the key no longer fits: the shape is worked out again and kept afresh. If the browser won't keep things, or is slow to
     answer, the game builds as it always did. tools/world-check.js proves that what's read back is what would have been built */
  const SHAPED = { LABEL, S, H, MT, DES, SNO, FOR, SANDY, WET };
  let shapeHad = null;
  const fnv = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };
  // called before anything is built, so the plan is as it came
  const shapeKey = () => {
    const made = [shape, traceRoads, spline, loop, eachInside, distanceFrom, signedFrom, coarse, readCoarse, distToLine, boxOf, landAt, sampleOf, CP.noise, CP.fbm, CP.smooth, CP.lerp, CP.clamp].map(String).join('\n');
    const feet = P.pieces.map(([kind, , , options]) => (MANIFEST.footprints[kind] ? JSON.stringify(MANIFEST.footprints[kind](options || {})) : '')).join('|');
    return [NX, NY, G, U, JSON.stringify(roads.half), fnv(JSON.stringify(P)), fnv(feet), fnv(made)].join('.');
  };
  const shapeFits = (had, key) => !!had && had.key === key && !!had.grids && !!had.quay && had.quay.length === CX * CY
    && Object.entries(SHAPED).every(([name, grid]) => had.grids[name] && had.grids[name].constructor === grid.constructor && had.grids[name].length === grid.length);
  // a copy of what shape() has just made, to put away
  const shapeKeep = key => {
    const grids = {};
    for (const [name, grid] of Object.entries(SHAPED)) grids[name] = grid.slice();
    return { key, grids, quay: quayAt.grid.slice(), fuji: P.fuji ? P.fuji.base : null };
  };
  // and what was put away, back where shape() would have left it
  const shapeBack = had => {
    for (const [name, grid] of Object.entries(SHAPED)) grid.set(had.grids[name]);
    const A = had.quay;
    quayAt = (x, y) => readCoarse(A, x, y);
    quayAt.grid = A;
    for (const q of P.ponds) q.z = landAt(q.x, q.y).top - .2;
    for (const t of P.towns) t.z = landAt(t.x, t.y).top + .05;
    if (P.fuji) P.fuji.base = had.fuji;
  };
  // the browser's own store, for what takes long to work out and stays the same until the game changes: one shelf, a thing to a name
  const shelf = {
    open: () => new Promise((done, fail) => {
      const ask = indexedDB.open('delivery-artist', 1);
      ask.onupgradeneeded = () => ask.result.createObjectStore('kept');
      ask.onsuccess = () => done(ask.result);
      ask.onerror = ask.onblocked = () => fail(ask.error);
    }),
    async use(mode, act) {
      const db = await shelf.open();
      try {
        return await new Promise((done, fail) => {
          const t = db.transaction('kept', mode), ask = act(t.objectStore('kept'));
          t.oncomplete = () => done(ask.result);
          t.onerror = t.onabort = () => fail(t.error);
        });
      } finally { db.close(); }
    },
    get: name => shelf.use('readonly', store => store.get(name)),
    put: (name, value) => shelf.use('readwrite', store => store.put(value, name)),
  };
  // the height along each road: level enough to ride, spanning water on a bridge
  function liftRoads() {
    const isWet = (x, y) => sampleOf(S, x / U, y / U) < 1.3 || WET[Math.round(y / U * G) * VX + Math.round(x / U * G)] === 1;
    // the height of a bridge's deck at point n of its road, from point a on one bank, at height za, to point b on the other, at zb: a gentle
    // arch, or for a high bridge a steady climb from each bank to its height. A pier is level
    const deckZ = (road, n, a, b, za, zb) => {
      const f = (n - a) / (b - a || 1), rise = clamp((b - a) * 5 / U * .045, .2, 1.05), ramp = HIGH_RAMP * U / 5;
      return road.kind === 'pier' ? PIER_Z : road.high ? Math.min(lerp(za, road.high, smooth(clamp((n - a) / ramp, 0, 1))), lerp(zb, road.high, smooth(clamp((b - n) / ramp, 0, 1)))) : lerp(za, zb, f) + Math.sin(f * Math.PI) * rise;
    };
    for (const road of roads.lines) {
      const zs = road.line.map(([x, y]) => sampleOf(H, x / U, y / U)), wet = road.line.map(([x, y]) => isWet(x, y));
      // a high bridge starts a little way inland, on piers over the beach, at the height of the road there, instead of dipping down to the
      // water's edge first. The road's last few units at each end stay on the ground, to meet the road it joins
      if (road.high) {
        const reach = Math.round(HIGH_APPROACH * U / 5), keep = Math.round(6 * U / 5), first = wet.indexOf(true), last = wet.lastIndexOf(true);
        if (first > 0) for (let n = Math.max(keep, first - reach); n < first; n++) wet[n] = true;
        if (last >= 0) for (let n = last + 1; n <= Math.min(wet.length - 1 - keep, last + reach); n++) wet[n] = true;
      }
      for (let k = 0; k < wet.length; k++) {
        if (!wet[k]) continue;
        let e = k;
        while (e + 1 < wet.length && wet[e + 1]) e++;
        const a = Math.max(0, k - 1), b = Math.min(wet.length - 1, e + 1), za = Math.max(zs[a], .5), zb = Math.max(zs[b], .5);
        // a high bridge climbs steadily from each bank to its height, and stays there, so trains and boats pass under it
        for (let n = k; n <= e; n++) zs[n] = deckZ(road, n, a, b, za, zb);
        if (e - k >= 1) roads.bridges.push({ road, from: Math.max(0, k - 1), to: Math.min(wet.length - 1, e + 1) });
        k = e;
      }
      const smoothed = zs.map((_, k) => { let sum = 0, w = 0; for (let n = -10; n <= 10; n++) { const q = zs[k + n]; if (q !== undefined) { sum += q; w++; } } return sum / w; });
      road.zs = smoothed.map((z, k) => (wet[k] ? zs[k] : z));
      road.wet = wet;
    }
    // a pier (prompt 19) starts where the road it carries on from ends, at that road's height, and goes down a gentle slope to its deck, which
    // is level out over the water: at the usual height, or no more than 1.2 below the road on a high shore. Till then a pier started low, at
    // the cliff's foot, a step down from the road
    for (const road of roads.lines) {
      if (road.kind !== 'pier') continue;
      const [sx, sy] = road.line[0], ends = r => [[r.line[0], 0], [r.line[r.line.length - 1], r.line.length - 1]];
      let from = null;
      for (const r of roads.lines) if (r !== road && r.kind !== 'pier') for (const [[x, y], n] of ends(r)) if (Math.hypot(x - sx, y - sy) < 8 && !from) from = r.zs[n];
      const za = Math.max(from ?? road.zs[0], PIER_Z), level = Math.max(PIER_Z, za - 1.2), marks = [0];
      for (let n = 1; n < road.line.length; n++) marks.push(marks[n - 1] + Math.hypot(road.line[n][0] - road.line[n - 1][0], road.line[n][1] - road.line[n - 1][1]));
      const ramp = Math.max(U, Math.min(5 * U, marks[marks.length - 1] * .7));
      road.zs = marks.map(d => lerp(za, level, smooth(clamp(d / ramp, 0, 1))));
      road.wet = road.line.map(() => true);
      for (let q = roads.bridges.length - 1; q >= 0; q--) if (roads.bridges[q].road === road) roads.bridges.splice(q, 1);
      roads.bridges.push({ road, from: 0, to: road.line.length - 1 });
    }
    // the railway climbs gently, so its heights are smoothed over a long stretch. Over water it spans from bank to bank, and at a road it's at
    // the road's own height, so the crossing is level. A loop goes round, so it's smoothed round its join too
    const extras = [];
    for (const rail of rails.lines) {
      const N = rail.line.length, wrap = k => (rail.loop ? ((k % N) + N) % N : k);
      const zs = rail.line.map(([x, y]) => sampleOf(H, x / U, y / U)), wet = rail.line.map(([x, y]) => isWet(x, y));
      rail.zs = zs.map((_, k) => { let sum = 0, w = 0; for (let n = -26; n <= 26; n++) { const q = zs[wrap(k + n)]; if (q !== undefined && !wet[wrap(k + n)]) { sum += q; w++; } } return w ? sum / w : zs[k]; });
      // a bridge spans from the line's height on one bank to its height on the other, so the deck meets the track on the land
      for (let k = 0; k < wet.length; k++) {
        if (!wet[k]) continue;
        let e = k;
        while (e + 1 < wet.length && wet[e + 1]) e++;
        const a = Math.max(0, k - 1), b = Math.min(wet.length - 1, e + 1), za = Math.max(rail.zs[a], .7), zb = Math.max(rail.zs[b], .7);
        for (let n = k; n <= e; n++) { const f = (n - a) / (b - a || 1); rail.zs[n] = lerp(za, zb, f) + Math.sin(f * Math.PI) * .3; }
        if (e - k >= 1) rails.bridges.push({ rail, from: Math.max(0, k - 2), to: Math.min(wet.length - 1, e + 2) });
        k = e;
      }
      rail.wet = wet;
      // a station's platform is level, at the height of the line by its middle, or a little above the land where the plan says so (up). The
      // line eases back into its own height beyond, where the tracks come together. Before the crossings, so that a crossing nearby is still
      // level with its road
      for (const st of rail.stations) {
        const level = rail.zs[st.n] + st.up, half = rails.platformLong + 16, ease = 80;
        for (let k = 0; k < N; k++) {
          let d = rail.at[k] - st.s;
          if (rail.loop) d = ((((d + rail.length / 2) % rail.length) + rail.length) % rail.length) - rail.length / 2;
          const out = Math.abs(d) - half;
          if (out < ease && !wet[k]) rail.zs[k] = lerp(level, rail.zs[k], smooth(clamp(out / ease, 0, 1)));
        }
      }
      for (const c of rail.crossings) {
        const zr = c.road.zs[c.m];
        c.z = zr;
        for (let d = -16; d <= 16; d++) { const k = wrap(c.n + d); if (rail.zs[k] === undefined || wet[k]) continue; rail.zs[k] = lerp(rail.zs[k], zr, smooth(1 - Math.abs(d) / 17)); }
      }
      // a viaduct: a bridge on piers, over land as well as water. It climbs from the line's own height at one end, stays high enough over every
      // road under it for a bus to pass, and comes down to the line's height at the other end. The land under it is left as it is
      rail.lifted = new Uint8Array(N);
      for (const span of rail.raised) {
        const [s0, s1] = span;
        let n0 = -1, n1 = -1;
        for (let k = 0; k < N; k++) if (rail.at[k] >= s0 && rail.at[k] <= s1) { if (n0 < 0) n0 = k; n1 = k; }
        if (n0 < 0 || n1 - n0 < 4) continue;
        const za = rail.zs[n0], zb = rail.zs[n1], need = rail.under.filter(c => c.s >= s0 && c.s <= s1).map(c => [c.n, c.road.zs[c.m] + rails.clear]);
        const top = Math.max(za, zb, ...need.map(q => q[1])), kA = need.length ? Math.min(...need.map(q => q[0])) : n0, kB = need.length ? Math.max(...need.map(q => q[0])) : n1, at = rail.at;
        // steady most of the way up and down, easing in and out at each end
        const ramp = t => { const a = .2, d = 2 * a * (1 - a); t = clamp(t, 0, 1); return t < a ? t * t / d : t > 1 - a ? 1 - (1 - t) * (1 - t) / d : (a / 2 + t - a) / (1 - a); };
        // what it must stand high over, in order along it: the roads under it, level across them all, and anywhere a boat passes under. Up
        // from the bank to the first, straight from each to the next, and down from the last to the other bank
        const keys = need.length ? [[kA, top], [kB, top]] : [];
        for (const [s, z] of span.ships || []) { let k = n0; while (k < n1 && at[k] < s) k++; keys.push([k, z]); }
        if (!keys.length) keys.push([n0, top], [n1, top]);
        keys.sort((p, q) => p[0] - q[0]);
        const first = keys[0], last = keys[keys.length - 1];
        for (let k = n0; k <= n1; k++) {
          let z;
          if (k < first[0]) z = lerp(za, first[1], ramp((at[k] - at[n0]) / (at[first[0]] - at[n0] || 1)));
          else if (k > last[0]) z = lerp(last[1], zb, ramp((at[k] - at[last[0]]) / (at[n1] - at[last[0]] || 1)));
          else {
            let q = 0;
            while (q < keys.length - 2 && keys[q + 1][0] < k) q++;
            const a = keys[q], b = keys[Math.min(q + 1, keys.length - 1)];
            z = a[0] === b[0] ? Math.max(a[1], b[1]) : lerp(a[1], b[1], (at[k] - at[a[0]]) / (at[b[0]] - at[a[0]]));
            if (need.length && k >= kA && k <= kB) z = Math.max(z, top);
          }
          rail.zs[k] = z;
          rail.lifted[k] = 1;
        }
        // the bridges it takes the place of go, but what's left of one either side of it stays: the loop line's long sea bridge has a viaduct
        // in its east end since prompt 19, and the rest of it is still a bridge
        for (let q = rails.bridges.length - 1; q >= 0; q--) {
          const b = rails.bridges[q];
          if (b.rail !== rail || b.viaduct || b.to < n0 || b.from > n1) continue;
          rails.bridges.splice(q, 1);
          // a piece left over the water is kept however short it is: dropping the short ones left bare rails over the sea at the Minato quay
          // and the castle viaduct's south end (0.255v). One that's only the bridge's ends on the bank goes
          const wetIn = (a, z) => { for (let k = a; k <= z; k++) if (wet[k]) return true; return false; };
          if (b.from < n0 && wetIn(b.from, n0 - 1)) rails.bridges.push({ ...b, to: n0 });
          if (b.to > n1 && wetIn(n1 + 1, b.to)) rails.bridges.push({ ...b, from: n1 });
        }
        rails.bridges.push({ rail, from: n0, to: n1, viaduct: true });
      }
      // where it joins another line it meets it at that line's height, easing into its own over a few units
      for (const [j, k0, step] of [[rail.start, 0, 1], [rail.end, N - 1, -1]]) {
        if (!j) continue;
        const zj = railAt(j.parent, j.s).z, reach = 8 * U;
        for (let k = k0; k >= 0 && k < N; k += step) { const d = Math.abs(rail.at[k] - rail.at[k0]); if (d > reach) break; rail.zs[k] = lerp(zj, rail.zs[k], smooth(d / reach)); }
      }
      // each station's ground level, at the track's height, with the platform between the tracks, and the way out sloping down to its road
      for (const st of rail.stations) {
        st.z = rail.zs[st.n];
        const steps = Math.max(2, Math.round((st.zone.s1 - st.zone.s0) / 5)), pl = [], pz = [];
        for (let k = 0; k <= steps; k++) { const q = railAt(rail, lerp(st.zone.s0, st.zone.s1, k / steps)); pl.push([q.x, q.y]); pz.push(q.z); }
        extras.push({ line: pl, zs: pz, wet: pl.map(() => false), half: rails.spread + rails.half + 4 });
        const zEnd = sampleOf(H, st.way[2][0] / U, st.way[2][1] / U), wl = [], wz = [];
        let total = 0;
        for (let k = 1; k < st.way.length; k++) total += Math.hypot(st.way[k][0] - st.way[k - 1][0], st.way[k][1] - st.way[k - 1][1]);
        let run = 0;
        for (let k = 1; k < st.way.length; k++) {
          const [a, b] = [st.way[k - 1], st.way[k]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), steps2 = Math.max(2, Math.round(long / 5));
          for (let q = k > 1 ? 1 : 0; q <= steps2; q++) {
            const f = q / steps2, here = run + long * f;
            wl.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
            // level with the track until it's over it, then down to the road
            const over = (rails.spread + rails.half + 8) / Math.max(1, total);
            wz.push(lerp(st.z, zEnd, smooth(clamp((here / total - over) / (1 - over), 0, 1))));
          }
          run += long;
        }
        extras.push({ line: wl, zs: wz, wet: wl.map(() => false), half: rails.wayHalf });
      }
    }
    // the land under each road levels out to meet it; on a bridge it stays below, and the deck is remembered apart
    const weight = new Float32Array(cells), target = new Float32Array(cells), all = roads.lines.concat(rails.lines, extras);
    // every other point along a road, and each bit of land near it, with how far it is from the point
    const around = (road, fn) => {
      const reach = (road.half + 18) / U;
      road.line.forEach(([px, py], n) => {
        // up on a viaduct, the land is left alone, and nothing under it is lifted onto it
        if (n % 2 || (road.lifted && road.lifted[n])) return;
        const x = px / U, y = py / U;
        for (let r = Math.max(0, Math.floor((y - reach) * G)); r <= Math.min(VY - 1, Math.ceil((y + reach) * G)); r++) for (let c = Math.max(0, Math.floor((x - reach) * G)); c <= Math.min(VX - 1, Math.ceil((x + reach) * G)); c++) fn(n, Math.hypot(c / G - x, r / G - y), r * VX + c, reach);
      });
    };
    for (const road of all) around(road, (n, d, k, reach) => {
      if (road.wet[n]) return;
      const w = smooth(clamp(1 - (d - road.half / U) / (reach - road.half / U), 0, 1));
      if (w > weight[k]) { weight[k] = w; target[k] = road.zs[n]; }
    });
    for (let k = 0; k < cells; k++) if (weight[k] > 0 && S[k] > 0) { H[k] = lerp(H[k], target[k], weight[k]); if (weight[k] > .6) MT[k] = Math.min(MT[k], .5); }
    // the humps (0.281v): a low round bump in the road, lifted now that the road's level and before anything checks how steep the land is.
    // At its steepest it's under half of what counts as a cliff
    for (const q of P.humps || []) {
      for (let r = Math.max(0, Math.floor((q.y - q.r) * G)); r <= Math.min(VY - 1, Math.ceil((q.y + q.r) * G)); r++) for (let c = Math.max(0, Math.floor((q.x - q.r) * G)); c <= Math.min(VX - 1, Math.ceil((q.x + q.r) * G)); c++) {
        const d = Math.hypot(c / G - q.x, r / G - q.y), k = r * VX + c;
        if (d < q.r && S[k] > 0) H[k] += q.tall * (.5 + .5 * Math.cos(Math.PI * d / q.r));
      }
    }
    // then each road bridge is laid again, now that the land has its final shape: it leaves each bank at the height the road there has ended up
    // at, so there's no step onto it, and it never dips into the bank on its way out over the water
    for (const br of roads.bridges) {
      const road = br.road, a = br.from, b = br.to, ground = n => sampleOf(H, road.line[n][0] / U, road.line[n][1] / U);
      if (road.kind === 'pier') continue;
      const za = Math.max(ground(a), road.zs[a], .5), zb = Math.max(ground(b), road.zs[b], .5);
      for (let n = a + 1; n < b; n++) road.zs[n] = Math.max(deckZ(road, n, a, b, za, zb), ground(n) + .06);
      road.zs[a] = za; road.zs[b] = zb;
    }
    // the lift bridges (prompt 17, and a second in prompt 19): for each, the bridge nearest its `at`. The `long` units of it round that point
    // are the span that lifts, in one piece, meeting the deck either side. nA, nB: the points of its road it runs between
    roads.lifts = [];
    for (const lift of P.lifts || []) {
      let best = null, far = Infinity;
      for (const br of roads.bridges) {
        if (br.road.kind === 'pier') continue;
        for (let n = br.from; n <= br.to; n++) { const d = Math.hypot(br.road.line[n][0] / U - lift.at[0], br.road.line[n][1] / U - lift.at[1]); if (d < far) { far = d; best = { br, n }; } }
      }
      if (best && far < 4) {
        const { br, n } = best, line = br.road.line, len = k => Math.hypot(line[k + 1][0] - line[k][0], line[k + 1][1] - line[k][1]) / U;
        let nA = n, nB = n, run = 0;
        while (run < lift.long && (nA > br.from + 2 || nB < br.to - 2)) {
          if (nA > br.from + 2) { nA--; run += len(nA); }
          if (nB < br.to - 2 && run < lift.long) { run += len(nB); nB++; }
        }
        // the span keeps the deck's own gentle arch, so the road runs on over it with no bend where it meets the fixed deck either side
        roads.lifts.push({ plan: lift, road: br.road, from: br.from, to: br.to, nA, nB });
      }
    }
    // where the deck is, over the water and just off the shore: each bit at the height of the nearest point of its road, so that nobody rides
    // above a sloping deck. Where one deck passes over another, the higher one
    for (const road of all) {
      const near = new Map();
      around(road, (n, d, k) => {
        if (!(road.wet[n] ? d < (road.half + 3) / U : d < (road.half + 4) / U && (S[k] < 1.5 || WET[k]))) return;
        const q = near.get(k);
        if (q === undefined || d < q[0]) near.set(k, [d, road.zs[n]]);
      });
      for (const [k, q] of near) DECK[k] = Math.max(DECK[k], q[1]);
    }
    // what's too steep to ride is bare rock: cliffs, terrace walls, the sides of mesas. Roads are the way through
    for (let r = 1; r < VY - 1; r++) for (let c = 1; c < VX - 1; c++) {
      const k = r * VX + c;
      if (S[k] <= 0 || weight[k] > .6) continue;
      const x = c / G, y = r / G;
      if (P.stairs.some(q => Math.abs(x - q.x) < q.wide / 2 + .1 && y > q.north - .1 && y < q.south + .1)) continue;
      const slope = Math.hypot(H[k + 1] - H[k - 1], H[k + VX] - H[k - VX]) * G / 2;
      if (slope > .62) MT[k] = Math.max(MT[k], (slope - .62) * 3.2);
    }
  }

  /* ---------- colours ---------- */
  const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  function colourAt(c, r) {
    const k = r * VX + c, x = c / G, y = r / G, s = S[k], h = H[k], dw = DES[k], sw = SNO[k], fw = FOR[k];
    if (s < -3) return [40, 90, 140];
    if (WET[k]) return [52, 116, 168];
    const patch = smooth(clamp((fbm(x / 9 + 9, y / 9 + 2, 2) - .46) / .16, 0, 1)), lean = fbm(x / 22 + 31, y / 22 + 5, 2);
    let col = mix3([116, 170, 80], [96, 152, 74], patch);
    col = mix3(col, [col[0] * 1.08, col[1] * 1.06, col[2] * .8], smooth(clamp((lean - .5) / .18, 0, 1)) * .6);
    col = mix3(col, [col[0] * .8, col[1] * .96, col[2] * 1.2], smooth(clamp((.48 - lean) / .18, 0, 1)) * .5);
    col = mix3(col, mix3([70, 124, 90], [56, 108, 84], patch), fw * .9);
    col = mix3(col, mix3([232, 198, 124], [218, 178, 104], patch), dw);
    col = mix3(col, mix3([222, 232, 248], [198, 214, 240], patch), sw);
    // the beach, fading into the land behind it
    const beach = dw > .5 ? [244, 222, 166] : sw > .5 ? [226, 228, 232] : [232, 214, 150], sandy = SANDY[k], edged = landAt(x, y);
    if (quayAt(x, y) < 3) col = mix3(mix3([170, 170, 172], [150, 150, 156], (Math.floor(x * 1.1) + Math.floor(y * 1.1)) % 2), col, smooth(clamp((s - 1.6) / .5, 0, 1)));
    else if (sandy > 0 || s < 1) col = mix3(beach, col, smooth(clamp((s - .2 - noise(x / 3, y / 3) * .55 - sandy * 2.6) / .3, 0, 1)));
    // rock up the cliffs and mountains, and snow on the tops
    const rocky = smooth(clamp((MT[k] - .5) / 1.1, 0, 1));
    if (rocky > 0) {
      const land = landAt(x, y), tone = .62 + fbm(x * .9, y * .9, 2) * .8, cool = smooth(clamp((fbm(x / 2.2 + 7, y / 2.2, 2) - .42) / .2, 0, 1));
      let rock = mix3(dw > .3 ? [176, 118, 84] : [132, 118, 112], [108, 102, 132], cool * .62).map(v => v * tone);
      // the desert's rock lies in bands, and the harbour's edge is cut stone
      if (dw > .3) rock = rock.map(v => v * (1 + Math.sin(h * 8 + fbm(x / 6, y / 6, 2) * 3) * .13));
      else if (quayAt(x, y) < 3) rock = mix3([150, 146, 146], [124, 120, 124], (Math.floor(h * 4) + Math.floor(x * .9 + y * .9)) % 2).map(v => v * (.8 + tone * .2));
      col = mix3(col, rock, rocky);
      col = mix3(col, [240, 243, 248], smooth(clamp((h - (sw > .5 ? 4.6 : 9.4) + (noise(x / .6, y / .6) - .5) * 1.6) / .9, 0, 1)));
    }
    return col;
  }
  // the ground's colours, its flow map and its facts for the painter
  function paintGround() {
    const g = new Uint8Array(GW * GH * 4), FX = NX * 4, FY = NY * 4, flow = new Uint8Array(FX * FY * 4), field = new Float32Array(cells * 4), coarseC = new Float32Array(cells * 3);
    for (let r = 0; r < VY; r++) for (let c = 0; c < VX; c++) {
      const col = colourAt(c, r), k = (r * VX + c) * 3;
      coarseC[k] = col[0]; coarseC[k + 1] = col[1]; coarseC[k + 2] = col[2];
      const f = (r * VX + c) * 4;
      field[f] = S[r * VX + c]; field[f + 1] = H[r * VX + c]; field[f + 2] = 0; field[f + 3] = -9;
    }
    // a small tile of fine grain, so the big coarse colours don't look airbrushed
    const grain = new Float32Array(65536);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) grain[j * 256 + i] = .94 + noise(i / 3.1, j / 3.1) * .06 + noise(i / 9.3 + 40, j / 9.3) * .06;
    const toGrid = G / 6;
    for (let j = 0; j < GH; j++) {
      const gy = (j + .5) * toGrid, r = Math.min(VY - 2, Math.floor(gy)), fy = gy - r;
      for (let i = 0; i < GW; i++) {
        const gx = (i + .5) * toGrid, c = Math.min(VX - 2, Math.floor(gx)), fx = gx - c, a = (r * VX + c) * 3, b = a + 3, d = a + VX * 3, e = d + 3, at = (j * GW + i) * 4, n = grain[(j & 255) * 256 + (i & 255)];
        for (let q = 0; q < 3; q++) g[at + q] = clamp(lerp(lerp(coarseC[a + q], coarseC[b + q], fx), lerp(coarseC[d + q], coarseC[e + q], fx), fy) * n, 0, 255);
        g[at + 3] = 255;
      }
    }
    const decal = new Uint8Array(GW * GH);
    const stamp = (cx, cy, rad, color, soften = 0) => {
      const gx = cx / CELL, gy = cy / CELL, gr = rad / CELL;
      for (let j = Math.floor(gy - gr); j <= Math.ceil(gy + gr); j++) for (let i = Math.floor(gx - gr); i <= Math.ceil(gx + gr); i++) {
        if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        const d = Math.hypot(i + .5 - gx, j + .5 - gy) / gr;
        if (d > 1) continue;
        const at = (j * GW + i) * 4, k = soften ? clamp((1 - d) / soften, 0, 1) : 1;
        g[at] += (color[0] - g[at]) * k; g[at + 1] += (color[1] - g[at + 1]) * k; g[at + 2] += (color[2] - g[at + 2]) * k;
      }
    };
    const fillBox = (x0, y0, x1, y1, color, variation = .05) => {
      for (let j = Math.max(0, Math.floor(y0 / CELL)); j < Math.min(GH, y1 / CELL); j++) for (let i = Math.max(0, Math.floor(x0 / CELL)); i < Math.min(GW, x1 / CELL); i++) {
        const at = (j * GW + i) * 4, n = 1 + (grain[(j & 255) * 256 + (i & 255)] - 1) * (variation / .05);
        g[at] = clamp(color[0] * n, 0, 255); g[at + 1] = clamp(color[1] * n, 0, 255); g[at + 2] = clamp(color[2] * n, 0, 255);
      }
    };
    // strokes follow the shore and run down the slopes
    const setFlow = (fx, fy, dx, dy, detail = 255) => {
      const i = Math.floor(fx / U * 4), j = Math.floor(fy / U * 4);
      if (i < 0 || j < 0 || i >= FX || j >= FY) return;
      const at = (j * FX + i) * 4;
      flow[at] = (dx * .5 + .5) * 255; flow[at + 1] = (dy * .5 + .5) * 255; flow[at + 2] = 255; flow[at + 3] = detail;
    };
    for (let r = 2; r < VY - 2; r += 1) for (let c = 2; c < VX - 2; c += 1) {
      const k = r * VX + c, s = S[k], x = c / G * U, y = r / G * U;
      const put = (dx, dy, detail) => { for (const [a, b] of [[0, 0], [8, 0], [0, 8], [8, 8]]) setFlow(x + a - 4, y + b - 4, dx, dy, detail); };
      if (MT[k] > .5 && s > 0) {
        const hx = H[k + 1] - H[k - 1], hy = H[k + VX] - H[k - VX], len = Math.hypot(hx, hy) || 1;
        put(hx / len, hy / len, 255);
      } else if (s > -.25 && s < 1.4) {
        const dx = S[k + 1] - S[k - 1], dy = S[k + VX] - S[k - VX], len = Math.hypot(dx, dy) || 1;
        put(-dy / len, dx / len, s < .6 ? 255 : 0);
      }
    }
    // the frozen lake: pale, with its strokes running long
    {
      const { x, y, rx, ry } = P.ice;
      for (let py = (y - ry) * U; py < (y + ry) * U; py += CELL) for (let px = (x - rx) * U; px < (x + rx) * U; px += CELL) {
        const d = Math.hypot((px / U - x) / rx, (py / U - y) / ry);
        if (d >= 1) continue;
        const at = (Math.floor(py / CELL) * GW + Math.floor(px / CELL)) * 4, crack = Math.abs(noise(px / 26, py / 26) - .5) < .014 ? 1.2 : 1, rim = d > .93 ? 1.14 : 1, c = mix3([118, 188, 226], [168, 216, 240], noise(px / 40, py / 22));
        g[at] = clamp(c[0] * crack * rim, 0, 255); g[at + 1] = clamp(c[1] * crack * rim, 0, 255); g[at + 2] = clamp(c[2] * crack * rim, 0, 255);
        setFlow(px, py, 1, .1, 0);
      }
    }
    // paving, under the roads
    for (const shape of P.paved) eachInside(loop(shape), 6, GW, GH, k => {
      decal[k] = 1;
      pavedMask[k] = 1;
      const at = k * 4, i = k % GW, j = Math.floor(k / GW), n = grain[(j & 255) * 256 + (i & 255)], band = (Math.floor(i / 8) + Math.floor(j / 6)) % 2 ? 182 : 168;
      g[at] = band * n; g[at + 1] = (band - 2) * n; g[at + 2] = (band - 4) * n;
    });
    const roadColour = (kind, x, y) => {
      if (kind === 'pier') return [176, 132, 84];
      if (kind !== 'lane') return kind === 'street' ? [108, 104, 116] : [100, 98, 112];  // the highway and the expressway are the same tarmac
      const dw = sampleOf(DES, x / U, y / U), sw = sampleOf(SNO, x / U, y / U);
      return mix3(mix3([200, 170, 116], [176, 130, 88], dw), [176, 186, 208], sw);
    };
    const markRoad = (cx, cy, rad, bit = 1) => {
      const gx = cx / CELL, gy = cy / CELL, gr = rad / CELL;
      for (let j = Math.floor(gy - gr); j <= Math.ceil(gy + gr); j++) for (let i = Math.floor(gx - gr); i <= Math.ceil(gx + gr); i++) {
        if (i >= 0 && j >= 0 && i < GW && j < GH && Math.hypot(i + .5 - gx, j + .5 - gy) <= gr) roadMask[j * GW + i] |= bit;
      }
    };
    // verges first, then every road's surface, then the markings on top
    for (const road of roads.lines) for (let n = 0; n < road.line.length; n++) {
      const [x, y] = road.line[n];
      if (road.wet[n]) continue;
      if (road.kind === 'street') stamp(x, y, road.half + 14, [204, 200, 190]);
      else if (road.kind === 'highway' || road.kind === 'expressway') stamp(x, y, road.half + 3, [206, 192, 156], .4);
    }
    for (const road of roads.lines) {
      for (let n = 0; n < road.line.length; n++) {
        const [x, y] = road.line[n];
        if (road.kind !== 'pier' || road.wet[n]) stamp(x, y, road.half, roadColour(road.kind, x, y), .16);
        markRoad(x, y, road.half, road.kind === 'expressway' ? 2 : 1);
      }
      for (const q of road.ends || []) {
        const [x, y] = road.line[q];
        stamp(x, y, road.half + 18, roadColour(road.kind, x, y), .08);
        markRoad(x, y, road.half + 17, road.kind === 'expressway' ? 2 : 1);
      }
    }
    for (const road of roads.gone) for (const [x, y] of road.line) markRoad(x, y, road.half, 4);
    for (const road of roads.lines) {
      if (road.kind === 'pier') continue;
      let run = 0;
      for (let n = 1; n < road.line.length; n++) {
        const [x, y] = road.line[n], [px, py] = road.line[n - 1], dx = x - px, dy = y - py, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
        run += len;
        for (let off = -road.half; off <= road.half; off += 3) setFlow(x + nx * off, y + ny * off, dx / len, dy / len);
        if (road.wet[n]) continue;
        if (road.kind === 'lane') { if (run % 24 < 10) stamp(x, y, 1.7, mix3(roadColour('lane', x, y), [255, 248, 224], .55), .6); continue; }
        // a dashed line down the middle and pale lines down the edges. With two lanes each way, a solid double line down the middle and
        // dashes between the lanes
        if (road.lanes > 1) {
          for (const side of [-1, 1]) {
            stamp(x + nx * side * 2.2, y + ny * side * 2.2, 1.1, [248, 244, 228], .3);
            if (run % 34 < 17) stamp(x + nx * side * road.half / 2, y + ny * side * road.half / 2, 1.5, [248, 244, 228], .3);
          }
        } else if (!road.ring && run % 34 < 17) stamp(x, y, 2.1, [248, 244, 228], .3);
        if (road.kind === 'highway' || road.kind === 'expressway' || road.ring) for (const side of [-1, 1]) stamp(x + nx * side * (road.half - 2.4), y + ny * side * (road.half - 2.4), 1.3, [236, 230, 208], .2);
      }
    }
    // the shortcuts (0.281v): worn tracks over open ground. Marked 8 on the ground, for the seasons to colour (look.js), and on bit 8 of the
    // road grid, which only the tyres read (terrain.js, onShortcut): onRoad never sees it, so it's no road to the trails, the traffic, Auto,
    // the railway or anything laid out round the roads. Never over a road, paving or anything already marked
    for (const cut of P.shortcuts || []) {
      const rad = cut.half || 10, gr = rad / CELL;
      for (const [cx, cy] of spline(cut.pts.map(([x, y]) => [x * U, y * U]), 3)) {
        markRoad(cx, cy, rad + 2, 8);
        const gx = cx / CELL, gy = cy / CELL;
        for (let j = Math.floor(gy - gr); j <= Math.ceil(gy + gr); j++) for (let i = Math.floor(gx - gr); i <= Math.ceil(gx + gr); i++) {
          const k = j * GW + i;
          if (i >= 0 && j >= 0 && i < GW && j < GH && Math.hypot(i + .5 - gx, j + .5 - gy) <= gr && !(roadMask[k] & 7) && !decal[k] && !pavedMask[k]) decal[k] = 8;
        }
      }
    }
    // the railway: a bed of grey ballast; its platforms, pale concrete with a yellow line along the edge; and the paved ways to them, which count
    // as road. The sleepers and the rails themselves are models, in rail.js, because they're finer than the ground
    // painted, and marked as painted, so the seasons leave it alone, the way they do the paving
    const keep = (cx, cy, rad) => {
      const gx = cx / CELL, gy = cy / CELL, gr = rad / CELL;
      for (let j = Math.floor(gy - gr); j <= Math.ceil(gy + gr); j++) for (let i = Math.floor(gx - gr); i <= Math.ceil(gx + gr); i++) if (i >= 0 && j >= 0 && i < GW && j < GH && Math.hypot(i + .5 - gx, j + .5 - gy) <= gr) decal[j * GW + i] = 1;
    };
    // the ballast, under the line and both tracks of each passing loop
    const ballast = (x, y) => {
      stamp(x, y, rails.half + 3, [168, 156, 140], .35);
      stamp(x, y, rails.half - 1, [146, 138, 128], .2);
      keep(x, y, rails.half + 2);
    };
    for (const rail of rails.lines) {
      for (let n = 0; n < rail.line.length; n++) if (!rail.wet[n]) ballast(rail.line[n][0], rail.line[n][1]);
      for (const st of rail.stations) for (const t of [0, 1]) for (const [x, y] of trackLine(rail, st.zone.s0, st.zone.s1, t, 4)) ballast(x, y);
    }
    // a strip along the middle of a line, from s0 to s1, from o0 to o1 out from the middle (o0 below zero is the other side), as a shape in units
    const band = (rail, s0, s1, o0, o1) => {
      const a = [], b = [];
      for (let s = s0; s <= s1 + .01; s += 6) { const q = railAt(rail, Math.min(s, s1)); a.push([(q.x + q.nx * o0) / U, (q.y + q.ny * o0) / U]); b.push([(q.x + q.nx * o1) / U, (q.y + q.ny * o1) / U]); }
      return [...a, ...b.reverse()];
    };
    for (const rail of rails.lines) for (const st of rail.stations) {
      // the island platform: pale concrete, a white edge and a yellow line along both sides. A halt's is beside the track, on its side
      const H2 = rails.platformHalf, s0 = st.s - rails.platformLong, s1 = st.s + rails.platformLong, po = st.halt ? st.side * (rails.half + H2 + 1) : 0;
      for (const [o0, o1, col] of [[-H2, H2, [198, 192, 182]], [-H2, -H2 + 2.4, [232, 228, 218]], [H2 - 2.4, H2, [232, 228, 218]], [-H2 + 3.6, -H2 + 6, [238, 196, 66]], [H2 - 6, H2 - 3.6, [238, 196, 66]]]) {
        eachInside(band(rail, s0, s1, o0 + po, o1 + po), 6, GW, GH, k => {
          const at = k * 4, n = grain[(Math.floor(k / GW) & 255) * 256 + ((k % GW) & 255)];
          g[at] = col[0] * n; g[at + 1] = col[1] * n; g[at + 2] = col[2] * n;
          rails.road.push(k);
          decal[k] = 1;
        });
      }
      // the way out, over the track and on to the road
      for (let q = 1; q < st.way.length; q++) {
        const [w0, w1] = [st.way[q - 1], st.way[q]], wsteps = Math.ceil(Math.hypot(w1[0] - w0[0], w1[1] - w0[1]) / 2);
        for (let k = 0; k <= wsteps; k++) {
          const x = lerp(w0[0], w1[0], k / wsteps), y = lerp(w0[1], w1[1], k / wsteps);
          stamp(x, y, rails.wayHalf, [176, 170, 160], .1);
          keep(x, y, rails.wayHalf - 1);
          const gx = x / CELL, gy = y / CELL, gr = (rails.wayHalf - 1) / CELL;
          for (let j = Math.floor(gy - gr); j <= Math.ceil(gy + gr); j++) for (let i = Math.floor(gx - gr); i <= Math.ceil(gx + gr); i++) if (i >= 0 && j >= 0 && i < GW && j < GH && Math.hypot(i + .5 - gx, j + .5 - gy) <= gr) rails.road.push(j * GW + i);
        }
      }
    }
    // the middle of each roundabout: a kerb and a green bed
    for (const [id, ring] of Object.entries(P.rings)) {
      const half = roads.half[ring.kind || 'highway'], x = ring.x * U, y = ring.y * U, r = ring.r * U - half;
      stamp(x, y, r + 1.5, [214, 206, 188]);
      stamp(x, y, r - 1.5, [108, 164, 78]);
    }
    // zebra crossings
    for (const { x, y, dx, dy, half } of roads.crossings) {
      const len = Math.hypot(dx, dy) || 1, ax = dx / len, ay = dy / len, nx = -ay, ny = ax;
      for (let off = -half + 3.4; off < half - 2; off += 6.4) for (let along = -5; along <= 5; along += 1.25) stamp(x + nx * off + ax * along, y + ny * off + ay * along, 1.5, [248, 246, 234], .2);
    }
    return { g, decal, GW, GH, CELL, fillBox, stamp, setFlow, flow, FX, FY, field };
  }
  const api = {
    roads, rails, nearRail, crossingOf, railAt, trackAt, trackLine, railOffset,
    // the platforms and the ways to them count as road from now on: called once everything else is in place
    railRoads() { for (const k of rails.road) roadMask[k] = 1; },
    spline, loop, eachInside, quayAt: (x, y) => quayAt(x, y), sampleOf, pathBetween, landAt,
    // a road that can't be ridden just now, and one that can be again: the way there is worked out afresh
    closeRoad(key) { roads.closed.add(key); links = null; },
    openRoad(key) { roads.closed.delete(key); links = null; }, H, S, MT, DES, SNO, FOR, SANDY, WET, VX, VY, onRoad, onPaving, nearRoad, onShortcut, nearShortcut, clearOfRoad, NX, NY,
    // the height of the ground itself, not counting bridges, in world units; water counts as zero
    groundAt: (x, y) => Math.max(0, sampleOf(H, x, y)),
    // height in world units, at a place in map pixels
    heightAt(x, y) {
      const gx = clamp(x / U * G, 0, VX - 1.001), gy = clamp(y / U * G, 0, VY - 1.001), i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, k = j * VX + i;
      const deck = DECK[Math.round(gy) * VX + Math.round(gx)];
      if (deck > -8) return deck;
      return lerp(lerp(H[k], H[k + 1], fx), lerp(H[k + VX], H[k + VX + 1], fx), fy);
    },
    // how far inland, in map pixels: below zero is water
    shoreAt: (x, y) => sampleOf(S, x / U, y / U) * U,
    mountainAt: (x, y) => sampleOf(MT, x / U, y / U),
    sandAt: (x, y) => sampleOf(DES, x / U, y / U),
    snowAt: (x, y) => sampleOf(SNO, x / U, y / U),
    wetAt: (x, y) => WET[clamp(Math.round(y / U * G), 0, VY - 1) * VX + clamp(Math.round(x / U * G), 0, VX - 1)] === 1,
    iceAt: (x, y) => Math.hypot((x / U - P.ice.x) / P.ice.rx, (y / U - P.ice.y) / P.ice.ry) < 1,
    // took: how many milliseconds each step of building took, for whoever's timing the loading
    took: {},
    // every grid the land is kept in, by name, for tools/world-check.js, which proves a change to the building hasn't changed what's built
    grids: { H, S, MT, DECK, DES, SNO, FOR, SANDY, WET, LABEL, roadMask, pavedMask, keepOff, keepOld },
    // before build(): is the land's shape from last time put away, and does its key still fit? It never waits long for an answer
    async recall() {
      shapeHad = null;
      try {
        const key = shapeKey(), had = await Promise.race([shelf.get('shape'), new Promise(done => setTimeout(done, 1200))]);
        if (shapeFits(had, key)) shapeHad = had;
      } catch { /* then it's built as usual */ }
      return !!shapeHad;
    },
    // recalled: whether the shape was read back this time, instead of worked out
    recalled: false,
    keeping: '',
    build() {
      const key = shapeKey(), had = shapeFits(shapeHad, key) ? shapeHad : null;
      let keep = null;
      const steps = { roads: traceRoads, rails: traceRails, shape: () => { if (had) shapeBack(had); else { shape(); keep = shapeKeep(key); } }, lift: liftRoads, paint: () => { api.ground = paintGround(); } };
      for (const [name, step] of Object.entries(steps)) { const t0 = performance.now(); step(); api.took[name] = Math.round(performance.now() - t0); }
      api.recalled = !!had;
      shapeHad = null;
      // put away for next time, if it was worked out this time. Nothing waits for it, and nothing minds if it can't be done. keeping says
      // how that went, for whoever's checking: 'read back', 'kept', or why it couldn't be kept
      api.keeping = had ? 'read back' : 'putting away';
      if (keep) try { shelf.put('shape', keep).then(() => { api.keeping = 'kept'; }, e => { api.keeping = 'not kept: ' + String(e && e.name || e); }); } catch (e) { api.keeping = 'not kept: ' + String(e && e.name || e); }
    },
  };
  return api;
})();
