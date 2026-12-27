/* Proves that a change to how the world is built hasn't changed what gets built. It turns everything the land, the roads, the railway and
   the props hold into one number each: every grid, byte by byte, and every list and object, value by value. Save the numbers before a
   change and compare them after, on the same save:
     (0, eval)(await (await fetch('tools/world-check.js')).text());
     const before = CP.WorldCheck.sum();        // then make the change, load again, and:
     CP.WorldCheck.differs(before, CP.WorldCheck.sum())   // [] means nothing moved
   It reads the world as it stands just after loading, so call it before riding anywhere. */
'use strict';
CP.WorldCheck = (() => {
  const f64 = new Float64Array(1), u32 = new Uint32Array(f64.buffer);
  // one number for anything: FNV-1a over its bytes or its values. Functions and canvases are left out, and so is anything named in `skip`
  function hash(root, skip = new Set()) {
    let h = 2166136261;
    const seen = new Set(), mix = v => { h = Math.imul(h ^ v, 16777619); };
    const walk = v => {
      if (v === null || v === undefined) { mix(1); return; }
      const t = typeof v;
      if (t === 'number') { f64[0] = v; mix(u32[0]); mix(u32[1]); return; }
      if (t === 'boolean') { mix(v ? 3 : 2); return; }
      if (t === 'string') { for (let i = 0; i < v.length; i++) mix(v.charCodeAt(i)); mix(5); return; }
      if (t !== 'object' || v instanceof Element || (typeof OffscreenCanvas !== 'undefined' && v instanceof OffscreenCanvas)) return;
      if (seen.has(v)) { mix(7); return; }
      seen.add(v);
      if (ArrayBuffer.isView(v)) { const b = new Uint8Array(v.buffer, v.byteOffset, v.byteLength); let q = h; for (let i = 0; i < b.length; i++) q = Math.imul(q ^ b[i], 16777619); h = q; mix(b.length); return; }
      if (Array.isArray(v)) { mix(v.length); for (const q of v) walk(q); mix(11); return; }
      if (v instanceof Set) { mix(13); for (const q of [...v].map(String).sort()) walk(q); return; }
      if (v instanceof Map) { mix(17); for (const [k, q] of [...v].sort((a, b) => (String(a[0]) < String(b[0]) ? -1 : 1))) { walk(String(k)); walk(q); } return; }
      for (const k of Object.keys(v).sort()) { if (skip.has(k)) continue; walk(k); walk(v[k]); }
      mix(19);
    };
    walk(root);
    return (h >>> 0).toString(16).padStart(8, '0');
  }
  return {
    hash,
    // a number for each part of the world, by name
    sum() {
      // left out: how long things took, the links back from a crossing to its road and its line (each has a number of its own here), and
      // whatever moves as the game runs, a barrier coming down or a lamp flashing, so the numbers don't depend on the moment they're taken
      const L = CP.Land, out = {}, skip = new Set(['took', 'laps', 'rail', 'road', 'parent', 'down', 'flash', 'closed', 'want', 'boxes', 'posts']);
      for (const [name, grid] of Object.entries(L.grids || {})) out['grid ' + name] = hash(grid);
      for (const name of ['g', 'decal', 'flow', 'field']) out['ground ' + name] = hash(L.ground[name]);
      out.roads = hash(L.roads, skip);
      out.rails = hash(L.rails, skip);
      out.crossings = hash(CP.Rail.crossings.map(c => [c.x, c.y, c.half, c.roadAngle, c.railAngle, c.gate, c.s, c.n, c.m, c.road ? L.roads.lines.indexOf(c.road) : -1, c.posts ? c.posts.map(p => [p.x, p.y, p.z, p.line]) : null]));
      out.stations = hash(CP.world.railway.runs.map(r => r.stations.map(s => [s.id, s.mid, s.way, s.s])));
      out.places = hash(CP.Props.places);
      // the plan itself, with whatever building the world has written on it
      out.plan = hash(PLAN);
      // every fixed object: what it is, where, how high and which way round
      const census = CP.Stack.census();
      out.objects = hash(census);
      out.objectCount = Array.isArray(census) ? census.length : Object.keys(census).length;
      out.routes = hash(PLAN.routes.map(r => [r.via, r.lane, r.speed]));
      return out;
    },
    differs: (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).map(k => `${k}: ${a[k]} -> ${b[k]}`),
  };
})();
