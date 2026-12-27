/* Finding the way along the roads: for the trails, for the swift times, and for the robot. It works on the road network's named
   points, so it's a line of map pixels from near where you are to near where you're going. */
'use strict';
CP.Route = (() => {
  let segs = null;
  // every stretch of road, once, with a little index for finding the nearest one
  function build() {
    segs = Object.entries(CP.Land.roads.segs).map(([key, line]) => {
      const [a, b] = key.split('|');
      let length = 0;
      for (let k = 1; k < line.length; k++) length += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
      return { key, a, b, line, length, oneWay: CP.Land.roads.oneWay.has(key) };
    });
  }
  const api = {
    // the closest point on any road
    nearest(x, y) {
      if (!segs) build();
      let best = null, bd = 1e12;
      for (const s of segs) {
        if (CP.Land.roads.closed.has(s.key)) continue;
        for (let k = 0; k < s.line.length; k += 2) {
        const p = s.line[k], d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y);
        if (d < bd) { bd = d; best = { seg: s, k, x: p[0], y: p[1] }; }
        }
      }
      best.dist = Math.sqrt(bd);
      return best;
    },
    // can you ride straight from here to there? The last little way doesn't count, because you only have to get near someone, and they may well stand up against something
    clear(fx, fy, tx, ty, last = 30) {
      const len = Math.hypot(tx - fx, ty - fy);
      for (let d = 6; d < len - last; d += 6) if (CP.Terrain.blockedBox(fx + (tx - fx) * d / len, fy + (ty - fy) * d / len)) return false;
      return true;
    },
    // the roads you could leave for someone's door, best first: the nearest with a clear run to it, and not the one round the back of the building
    doors(x, y) {
      if (!segs) build();
      const each = [];
      for (const s of segs) {
        if (CP.Land.roads.closed.has(s.key)) continue;
        let bd = 1e12, at = 0;
        for (let k = 0; k < s.line.length; k += 2) { const p = s.line[k], d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y); if (d < bd) { bd = d; at = k; } }
        each.push({ seg: s, k: at, x: s.line[at][0], y: s.line[at][1], d: bd });
      }
      each.sort((a, b) => a.d - b.d);
      const near = each.slice(0, 6), clear = near.filter(q => api.clear(q.x, q.y, x, y));
      return [...clear, ...near.filter(q => !clear.includes(q))];
    },
    // the way from one road to another, or nothing if they don't join up
    between(from, to, tx, ty) {
      // along the same stretch, unless that's backwards up a one-way one: then it's the long way round, below
      if (from.seg === to.seg && !(from.seg.oneWay && from.k > to.k)) {
        const a = Math.min(from.k, to.k), b = Math.max(from.k, to.k), part = from.seg.line.slice(a, b + 1);
        if (from.k > to.k) part.reverse();
        part.push([tx, ty]);
        return part;
      }
      const L = CP.Land, lengthAlong = (s, a, b) => { let n = 0; for (let k = Math.min(a, b) + 1; k <= Math.max(a, b); k++) n += Math.hypot(s.line[k][0] - s.line[k - 1][0], s.line[k][1] - s.line[k - 1][1]); return n; };
      // leave this stretch by either end, and arrive on that one by either end. The shortest of the four wins
      const starts = [[from.seg.b, lengthAlong(from.seg, from.k, from.seg.line.length - 1), 1]];
      if (!from.seg.oneWay) starts.push([from.seg.a, lengthAlong(from.seg, from.k, 0), -1]);
      const ends = [[to.seg.a, lengthAlong(to.seg, 0, to.k), 1]];
      if (!to.seg.oneWay) ends.push([to.seg.b, lengthAlong(to.seg, to.seg.line.length - 1, to.k), -1]);
      let best = null, bestLen = 1e12;
      for (const [sn, sl, sd] of starts) for (const [en, el, ed] of ends) {
        let names;
        try { names = sn === en ? [sn] : L.pathBetween(sn, en); } catch { continue; }
        let len = sl + el;
        for (let q = 0; q < names.length - 1; q++) { const s = segs.find(g => g.key === names[q] + '|' + names[q + 1] || g.key === names[q + 1] + '|' + names[q]); len += s ? s.length : 0; }
        if (len < bestLen) { bestLen = len; best = { names, sd, ed }; }
      }
      if (!best) return null;
      const pts = best.sd > 0 ? from.seg.line.slice(from.k) : from.seg.line.slice(0, from.k + 1).reverse();
      for (let q = 0; q < best.names.length - 1; q++) {
        const fwd = L.roads.segs[best.names[q] + '|' + best.names[q + 1]];
        pts.push(...(fwd || L.roads.segs[best.names[q + 1] + '|' + best.names[q]].slice().reverse()));
      }
      pts.push(...(best.ed > 0 ? to.seg.line.slice(0, to.k + 1) : to.seg.line.slice(to.k).reverse()));
      // and the last bit off the road, to the door
      pts.push([tx, ty]);
      return pts;
    },
    // the way from one place to another, in map pixels, as a list of points. A stretch of road that doesn't join up with the rest, like a pier, just gets passed over
    way(fx, fy, tx, ty) {
      const froms = api.doors(fx, fy), tos = api.doors(tx, ty);
      for (const from of froms) for (const to of tos) { const pts = api.between(from, to, tx, ty); if (pts) return pts; }
      return [[fx, fy], [tx, ty]];
    },
    lengthOf(pts) {
      let n = 0;
      for (let k = 1; k < pts.length; k++) n += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      return n;
    },
    // how long the swift time reckons the ride takes, in seconds
    seconds(fx, fy, tx, ty) {
      return api.lengthOf(api.way(fx, fy, tx, ty)) / CONTENT.tuning.swiftPace;
    },
    // a point this far along a line, starting from wherever on it is closest to (x, y)
    ahead(pts, x, y, by) {
      let best = 0, bd = 1e12, past = 0;
      for (let k = 0; k < pts.length - 1; k++) {
        const ax = pts[k][0], ay = pts[k][1], ex = pts[k + 1][0] - ax, ey = pts[k + 1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))), dx = ax + ex * t - x, dy = ay + ey * t - y, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = k; past = t * Math.hypot(ex, ey); }
      }
      let left = by + past;
      for (let k = best; k < pts.length - 1; k++) {
        const len = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
        if (left <= len) { const t = left / (len || 1); return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t]; }
        left -= len;
      }
      return pts[pts.length - 1];
    },
  };
  return api;
})();
