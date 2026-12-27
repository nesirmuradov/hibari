/* The railway: the lines' track, the passing loop and island platform at each station, its bridges, the fence along it, the level
   crossings, and the trains. A line is single track, so trains going opposite ways pass each other at the stations. Where the line goes, how
   high it is, which roads it crosses and where its stations stand are worked out with the land (CP.Land.rails). How fast the trains go and how
   long they stop are in content.js (tuning.rail), and its words are in ui.rail. See design/railway-network.md */
'use strict';
Object.assign(MANIFEST.paints, {
  // the loop line's trains: silver, with a band in the light green of Tokyo's Yamanote line (prompt 18). The yellow line's: yellow, with a cream
  // band. The Kagami Line's: red, with a cream band
  railSilver: [214, 218, 224], railLoop: [128, 194, 65], railBodyYellow: [238, 190, 46], railBodyRed: [204, 64, 56],
  railCream: [244, 234, 206], railRed: [206, 52, 44], railDoor: [222, 210, 182], railSign: [40, 42, 52], railWagon: [120, 86, 60], railWagonDark: [84, 60, 44], railYellow: [244, 200, 40],
  railSleeper: [104, 80, 62], railSteel: [200, 202, 212], railDeck: [74, 70, 76], railGirder: [196, 64, 48], railLampOff: [104, 44, 40],
  // the bridges: concrete piers and deck, and a steel girder each side, painted
  railConcrete: [186, 184, 178], railConcreteDark: [150, 148, 144], railBeam: [70, 104, 140], railBeamDark: [52, 78, 108],
});
CP.Rail = (() => {
  const U = CP.U;
  // a point s map pixels along a line: on its middle, or on one of the two tracks (0 or 1), which only differ in a passing loop
  const along = (rail, s, track) => (track === undefined ? CP.Land.railAt(rail, s) : CP.Land.trackAt(rail, s, track));
  /* ---------- the band nobody rides in ---------- */
  // the fence keeps you off the track, except at the crossings, the platforms and the ways to them, which are road. Four cells to a unit
  const CG = 4, CW = PLAN.width * CG, CH = PLAN.height * CG, corridor = new Uint8Array(CW * CH);
  const blocked = (x, y) => {
    const i = Math.floor(x / U * CG), j = Math.floor(y / U * CG);
    return i >= 0 && j >= 0 && i < CW && j < CH && corridor[j * CW + i] === 1;
  };
  const band = (pts, r) => {
    for (const [x, y] of pts) for (let j = Math.floor((y - r) / U * CG); j <= Math.floor((y + r) / U * CG); j++) for (let i = Math.floor((x - r) / U * CG); i <= Math.floor((x + r) / U * CG); i++) {
      if (i < 0 || j < 0 || i >= CW || j >= CH) continue;
      if (Math.hypot((i + .5) / CG * U - x, (j + .5) / CG * U - y) <= r) corridor[j * CW + i] = 1;
    }
  };
  /* ---------- the models ---------- */
  let tagNo = 7000000;
  const nextTag = () => ++tagNo;
  // shapes that lie on the ground or on the bridge, in short pieces, so that each can be behind what's in front of it
  const lying = (m, tag, shapes) => { const from = m.ops.length; shapes(); for (let k = from; k < m.ops.length; k++) { m.ops[k].flat = true; m.ops[k].tag = tag; } };
  const decking = (m, tag, shapes) => { const from = m.ops.length; shapes(); for (let k = from; k < m.ops.length; k++) { m.ops[k].flat = m.ops[k].deck = true; m.ops[k].tag = tag; } };
  const tagged = (m, tag, shapes) => { const from = m.ops.length; shapes(); for (let k = from; k < m.ops.length; k++) m.ops[k].tag = tag; };
  // a car of the train, cut into pieces along its length so that each piece is drawn in its own place. Everything's built whole and clipped to the
  // piece, with the piece's middle at the origin: a box is cut, anything round goes in whichever piece its middle is in
  function carPiece(m, M, kind, lo, hi, lit, look = { body: 'railSilver', band: 'railLoop' }, L = 2.1) {
    const mid = (lo + hi) / 2, box = (x0, y0, z0, x1, y1, z1, mat) => { const a = Math.max(x0, lo), b = Math.min(x1, hi); if (b - a > .001) m.box(a - mid, y0, z0, b - mid, y1, z1, mat); };
    const inside = x => x >= lo && x < hi, tube = (p, q, r0, r1, mat) => { if (inside((p[0] + q[0]) / 2)) m.tube([p[0] - mid, p[1], p[2]], [q[0] - mid, q[1], q[2]], r0, r1, mat); }, ball = (p, r, mat, o) => { if (inside(p[0])) m.ball([p[0] - mid, p[1], p[2]], r, mat, o); };
    const glass = M(lit ? 'glassLit' : 'carGlass'), dark = M('vBlack');
    if (kind === 'wagon') {
      // the post wagon: a flat deck with low sides, for a vehicle and the sacks, and a red post box on the end
      box(-1.4, -.48, .22, 1.4, .48, .32, dark);
      for (const x of [-.9, .9]) for (const s of [-1, 1]) tube([x, s * .42, .14], [x, s * .5, .14], .13, .13, M('tyre'));
      box(-1.4, -.52, .32, 1.4, .52, .46, M('railWagon'));
      for (const s of [-1, 1]) box(-1.4, s * .52 - .04, .46, 1.4, s * .52 + .04, .62, M('railWagonDark'));
      box(-1.4, -.52, .46, -1.32, .52, .62, M('railWagonDark'));
      box(1.32, -.52, .46, 1.4, .52, .62, M('railWagonDark'));
      box(-1.3, -.24, .46, -1.04, .24, .86, M('postRed'));
      box(-1.31, -.12, .62, -1.29, .12, .76, M('envelope'));
      return;
    }
    // a little railcar, in its line's colours, with a cab at the front: +x for 'cab', -x for 'back', both ends for 'single', and neither
    // for 'middle'. L: half its length. The railcar on its own is the long one, and the cars of a three-car set are shorter
    const f = kind === 'cab' ? 1 : -1, body = M(look.body), band = M(look.band), r = L / 2.1;
    box(-(L - .06), -.5, .2, L - .06, .5, .34, dark);
    for (const x of [-(L - .68), -(L - 1.08), L - 1.08, L - .68]) for (const s of [-1, 1]) tube([x, s * .42, .14], [x, s * .5, .14], .13, .13, M('tyre'));
    box(-L, -.55, .34, L, .55, .86, body);
    box(-L - .01, -.56, .6, L + .01, .56, .72, band);
    box(-(L - .06), -.552, .86, L - .06, .552, 1.18, glass);
    for (let x = -(L - .25); x <= L - .2; x += .5) box(x - .04, -.558, .86, x + .04, .558, 1.18, body);
    box(-L, -.55, 1.18, L, .55, 1.42, body);
    for (const x of [-1.25 * r, .95 * r]) for (const s of [-1, 1]) box(x - .2, s * .556 - .004, .36, x + .2, s * .556 + .004, 1.16, M('railDoor'));
    box(-(L - .04), -.48, 1.42, L - .04, .48, 1.5, M('vShade'));
    box(-.5, -.2, 1.5, .5, .2, 1.58, M('vGrey'));
    // the cab: a flat front with two big windows, lamps, and a red band right round
    for (const g of kind === 'single' ? [1, -1] : kind === 'middle' ? [] : [f]) {
      const xf = g * L;
      box(Math.min(xf, xf + g * .06), -.55, .34, Math.max(xf, xf + g * .06), .55, 1.42, body);
      box(Math.min(xf, xf + g * .07), -.44, .9, Math.max(xf, xf + g * .07), -.04, 1.16, glass);
      box(Math.min(xf, xf + g * .07), .04, .9, Math.max(xf, xf + g * .07), .44, 1.16, glass);
      box(Math.min(xf, xf + g * .065), -.56, .6, Math.max(xf, xf + g * .065), .56, .72, band);
      for (const s of [-1, 1]) ball([xf + g * .07, s * .34, .48], .06, M('lamp'));
      box(Math.min(xf, xf + g * .07), -.12, 1.24, Math.max(xf, xf + g * .07), .12, 1.36, M('railSign'));
    }
    // the other end of a car that isn't on its own, and both ends of one in the middle: a plain corridor end, with a rubber join to the next car
    for (const g of kind === 'single' ? [] : kind === 'middle' ? [1, -1] : [-f]) {
      const xb = g * L;
      box(Math.min(xb, xb + g * .08), -.36, .4, Math.max(xb, xb + g * .08), .36, 1.36, M('vRubber'));
    }
  }
  // a crossing's barrier at one of six angles, from straight up (0) to right across the road (5). It turns about its foot on the post, and reaches
  // `reach` units across the road along local +y. Black and yellow stripes, with a little red lamp on the end
  function barrier(m, M, step, reach) {
    const a = (1 - step / 5) * Math.PI / 2, up = Math.sin(a), out = Math.cos(a), base = [0, 0, .62], n = Math.ceil(reach / .28);
    m.box(-.12, -.14, .3, .12, .14, .72, M('vBlack'));
    for (let k = 0; k < n; k++) {
      const t0 = k / n * reach, t1 = (k + 1) / n * reach;
      m.tube([0, base[1] + out * t0, base[2] + up * t0], [0, base[1] + out * t1, base[2] + up * t1], .045, .045, M(k % 2 ? 'railYellow' : 'vBlack'));
    }
    m.ball([0, out * reach, .62 + up * reach], .05, M('flagRed'));
  }
  // the post at the side of a crossing: black and yellow, the crossed boards on top, and the two red lamps, lit in turn when a train's coming.
  // which: 0 none lit, 1 the left one, 2 the right one. The lamps face both ways along the road (local ±y)
  function lampHead(m, M, which) {
    const on = M('railLampOn'), off = M('railLampOff');
    m.box(-.05, -.32, 1.12, .05, .32, 1.36, M('vBlack'));
    for (const face of [-1, 1]) for (const s of [-1, 1]) {
      const lit = (which === 1 && s < 0) || (which === 2 && s > 0);
      m.ball([face * .07, s * .2, 1.24], .085, lit ? on : off);
    }
  }
  function crossingPost(m, M, x, y, z, yaw) {
    for (let k = 0; k < 8; k++) m.tube([x, y, z + k * .2], [x, y, z + (k + 1) * .2], .05, .05, M(k % 2 ? 'railYellow' : 'vBlack'));
    // the crossed boards, turned to face along the road
    const ca = Math.cos(yaw), sa = Math.sin(yaw), at = (u, v, w) => [x + ca * u - sa * v, y + sa * u + ca * v, z + w];
    m.tube(at(0, -.36, 1.48), at(0, .36, 1.9), .045, .045, M('railYellow'));
    m.tube(at(0, -.36, 1.9), at(0, .36, 1.48), .045, .045, M('railYellow'));
    m.ball(at(0, 0, 1.69), .05, M('vBlack'));
    m.box(x - .07, y - .07, z + .62, x + .07, y + .07, z + .96, M('vGrey'));
  }
  /* ---------- building it all ---------- */
  const api = {
    along, blocked,
    // the crossing's moving parts, for the lift bridge's barriers too (prompt 17)
    parts: { barrier, lampHead },
    // the road crossings on every line, with barriers; the ways over a track to a platform, which nobody guards; and every station
    crossings: [], walks: [], stations: [], lines: [],
    // the trains and the crossings change these models: made once, and swapped
    meshes: null,
    /* On the rails at a crossing, where a train would hit it: a train's own half width (10 map pixels), half of whatever's there, and a little
       more. It used to reach out as far as the barriers, so that anyone waiting at one held the train up, and the train held the barriers
       down, for ever (the audit of 10 November, 1.1) */
    onTrack(c, x, y, room) {
      const dx = x - c.x, dy = y - c.y, cos = Math.cos(c.railAngle), sin = Math.sin(c.railAngle);
      return Math.abs(-dx * sin + dy * cos) < 13 + room && Math.abs(dx * cos + dy * sin) < c.half / Math.max(.4, Math.abs(Math.sin(c.roadAngle - c.railAngle))) + 6;
    },
    // how far a car in the traffic reaches across the rails: half its length, as it lies to them, and never less than its width. A bus is long
    carRoom: (c, car) => Math.max(8, car.half * Math.abs(Math.sin(car.yaw - c.railAngle))),
    // where nothing gets past while a crossing is shut, as points every few pixels: along both barriers, and along each side of the track just
    // clear of where a train goes, because where a road crosses at a slant the far end of a barrier is nearly on the rails
    stopLines(c, room) {
      const cos = Math.cos(c.railAngle), sin = Math.sin(c.railAngle), out = 18 + room, wide = c.half / Math.max(.4, Math.abs(Math.sin(c.roadAngle - c.railAngle))) + 6, pts = c.posts.flatMap(p => p.line);
      for (const k of [-1, 1]) for (let a = -wide; a <= wide; a += 3) pts.push([c.x + cos * a - sin * out * k, c.y + sin * a + cos * out * k]);
      return pts;
    },
    build() {
      const Land = CP.Land, Rails = Land.rails, M = CP.Props.M, make = CP.Props.make, T = CP.Terrain, ops = [], meshes = [];
      Land.railRoads();
      const TN = CONTENT.tuning.rail, fenceOff = TN.fence, SP = Rails.spread, H2 = Rails.platformHalf, PL = Rails.platformLong;
      // where the lines join each other: no fence there, either side, so one line's fence doesn't run across the other's track
      const joins = Rails.lines.flatMap(r => [r.start, r.end].filter(Boolean).map(j => [j.x, j.y]));
      CP.Stack.material('railLampOn', [255, 70, 50], true);
      for (const rail of Rails.lines) {
        api.lines.push(rail);
        const ends = rail.loop ? [0, rail.length] : [0, rail.length];
        const nearCrossing = (s, extra = 0) => rail.crossings.some(c => Math.abs(s - c.s) < c.half / Math.max(.4, Math.abs(Math.sin(c.roadAngle - c.railAngle))) + extra);
        const nearWalk = (s, track, extra = 0) => rail.walks.some(w => w.track === track && Math.abs(s - w.s) < w.half + extra);
        // where a line joins another, its first few units lie over the other's track: there it has only its rails, on the other's sleepers
        const joining = s => (rail.start && s < 2.5 * U) || (rail.end && s > rail.length - 2.5 * U);
        // the band along every track, except where it's up on a viaduct with room to ride under
        const low = k => !rail.lifted[k] || rail.zs[k] - .7 - Land.groundAt(rail.line[k][0] / U, rail.line[k][1] / U) < 2;
        band((rail.loop ? [...rail.line, rail.line[0]] : rail.line).filter((_, k) => low(k % rail.line.length)), fenceOff + 2);
        for (const z of rail.zones) for (const t of [0, 1]) band(Land.trackLine(rail, z.s0, z.s1, t, 4), fenceOff + 2);
        // the sleepers and the rails, on the ground and over the road at the crossings. On a bridge they're part of its deck. Track 0 runs the
        // whole way, and track 1 is the other side of each passing loop
        const m = new CP.Mesh();
        meshes.push(m);
        const sleeper = M('railSleeper'), steel = M('railSteel'), pad = M('vRubber'), spans = Rails.bridges.filter(q => q.rail === rail).map(q => [rail.at[q.from], rail.at[q.to]]);
        // one stretch of sleepers and rails, from s to s1 on a track, into mesh g
        const sleepers = (g, track, s, s1) => {
          const a = along(rail, s, track), b = along(rail, s1, track), nax = -Math.sin(a.yaw), nay = Math.cos(a.yaw), nbx = -Math.sin(b.yaw), nby = Math.cos(b.yaw), za = a.z + .02, zb = b.z + .02;
          // where the two tracks of a passing loop come together, they share long sleepers, the way a set of points does: track 0's reach
          // over to track 1, which has none of its own, so the two never lie across each other
          const apart = Land.railOffset(rail, s, 0) - Land.railOffset(rail, s, 1), shared = apart > 0 && apart < 20;
          if (nearCrossing(s, 6) || nearWalk(s, track, 4)) g.face([[(a.x + nax * 8) / U, (a.y + nay * 8) / U, za], [(a.x - nax * 8) / U, (a.y - nay * 8) / U, za], [(b.x - nbx * 8) / U, (b.y - nby * 8) / U, zb], [(b.x + nbx * 8) / U, (b.y + nby * 8) / U, zb]], pad, { normal: [0, 0, 1] });
          else if (!(shared && track === 1) && !joining(s)) { const far = 8.5 + (shared ? apart : 0); g.tube([(a.x + nax * 8.5) / U, (a.y + nay * 8.5) / U, za + .02], [(a.x - nax * far) / U, (a.y - nay * far) / U, za + .02], .05, .05, sleeper); }
          for (const sd of [-1, 1]) g.tube([(a.x + nax * sd * 4.6) / U, (a.y + nay * sd * 4.6) / U, za + .07], [(b.x + nbx * sd * 4.6) / U, (b.y + nby * sd * 4.6) / U, zb + .07], .03, .03, steel);
        };
        // on the ground; on a bridge they're part of each piece of its deck, below, so the two are always drawn in the right order
        const lay = (track, s0, s1) => {
          let tag = nextTag(), k = 0;
          for (let s = s0; s < s1 - 1; s += 10, k++) {
            if (k % 8 === 0) tag = nextTag();
            // cut short where a bridge starts or ends, so that the ground's rails meet the bridge's
            let from = s, to = Math.min(s1, s + 10);
            for (const [a, b] of spans) { if (from >= a && from < b) from = b; if (to > a && to <= b) to = a; if (from < a && to > b) to = a; }
            if (to - from < 1) continue;
            lying(m, tag, () => sleepers(m, track, from, to));
          }
        };
        lay(0, ends[0], ends[1]);
        for (const z of rail.zones) lay(1, z.s0, z.s1);
        // the bridges: a concrete deck on a steel girder each side, a low concrete wall along each edge, and concrete piers down into the water
        for (const b of Rails.bridges.filter(q => q.rail === rail)) {
          const g = new CP.Mesh(), deck = M('railConcrete'), beam = M('railBeam'), wall = M('railConcreteDark');
          meshes.push(g);
          // in pieces four points long: long enough to read as one smooth slab, short enough to sort against what's round it
          for (let n = b.from; n < b.to; n += 4) {
            const e = Math.min(b.to, n + 4), [ax, ay] = rail.line[n], [bx, by] = rail.line[e], len = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / len, ny = (bx - ax) / len, za = rail.zs[n], zb = rail.zs[e], half = 15, piece = nextTag();
            decking(g, piece, () => {
              g.face([[(ax + nx * half) / U, (ay + ny * half) / U, za], [(ax - nx * half) / U, (ay - ny * half) / U, za], [(bx - nx * half) / U, (by - ny * half) / U, zb], [(bx + nx * half) / U, (by + ny * half) / U, zb]], deck, { normal: [0, 0, 1] });
              // the middle of this piece of deck, so that whatever passes under it can be told from whatever's beside it
              g.ops[g.ops.length - 1].spine = [ax / U, ay / U, bx / U, by / U];
              for (let q = rail.at[n]; q < rail.at[e] - 1; q += 10) sleepers(g, 0, q, Math.min(rail.at[e], q + 10));
              for (const sd of [-1, 1]) {
                const px = (ax + nx * sd * half) / U, py = (ay + ny * sd * half) / U, qx = (bx + nx * sd * half) / U, qy = (by + ny * sd * half) / U;
                g.face([[px, py, za - .7], [qx, qy, zb - .7], [qx, qy, zb + .02], [px, py, za + .02]], beam, { normal: [nx * sd, ny * sd, 0] });
                // the low concrete wall along the edge, all the way along
                g.face([[px, py, za + .02], [qx, qy, zb + .02], [qx, qy, zb + .26], [px, py, za + .26]], wall, { normal: [nx * sd, ny * sd, 0] });
              }
            });
            // a pier: down into the water, or onto the land under a viaduct, where there's room for one and it isn't in a road
            const foot = rail.wet[n] ? -.8 : Land.groundAt(ax / U, ay / U) - .1;
            // none where a boat passes under
            if ((n - b.from) % 20 === 8 && za - .9 > foot + .3 && !Land.nearRoad(ax, ay, 8) && !rail.ships.some(([sx, sy]) => Math.hypot(ax - sx, ay - sy) < 5 * U)) {
              tagged(g, nextTag(), () => {
                const x = ax / U, y = ay / U;
                g.box(x - .26, y - .26, foot, x + .26, y + .26, za - .9, M('railConcrete'));
                g.box(x - .3 - Math.abs(nx) * .4, y - .3 - Math.abs(ny) * .4, za - .9, x + .3 + Math.abs(nx) * .4, y + .3 + Math.abs(ny) * .4, za - .7, M('railConcreteDark'));
              });
              if (!rail.wet[n]) T.addBox(ax - 6, ay - 6, 12, 12);
            }
          }
        }
        // the fence, both sides, outside the outermost track: not over a road, not where a way crosses, and not on a bridge
        const fence = new CP.Mesh(), wood = M('woodDark');
        meshes.push(fence);
        for (const side of [-1, 1]) {
          let last = null;
          for (let s = ends[0]; s <= ends[1]; s += TN.post) {
            const p = along(rail, s), out = (side > 0 ? Land.railOffset(rail, s, 0) : Land.railOffset(rail, s, 1)) + side * fenceOff, x = (p.x + p.nx * out) / U, y = (p.y + p.ny * out) / U;
            const gap = rail.wet[p.n] || rail.lifted[p.n] || nearCrossing(s, 12) || rail.walks.some(w => (w.track === 0 ? 1 : -1) === side && Math.abs(s - w.s) < w.half + 14) || Land.onRoad(x * U, y * U) || joins.some(([jx, jy]) => Math.hypot(jx - x * U, jy - y * U) < 7 * U);
            if (gap) { last = null; continue; }
            const z = Land.heightAt(x * U, y * U);
            // none down a cliff, where the line runs along its top: the rails ran down the cliff face from the last post (prompt 19)
            if (z < p.z - .6) { last = null; continue; }
            tagged(fence, nextTag(), () => {
              fence.tube([x, y, z], [x, y, z + .5], .035, .035, wood);
              if (last) for (const h of [.22, .42]) fence.tube([last[0], last[1], last[2] + h], [x, y, z + h], .02, .02, wood);
            });
            last = [x, y, z];
          }
        }
        // the ends of a line that doesn't join up: a red and white buffer stop across the track
        if (!rail.loop) for (const s of [rail.start ? -1 : 8, rail.end ? -1 : rail.length - 8].filter(q => q >= 0)) {
          const p = along(rail, s), nx = -Math.sin(p.yaw), ny = Math.cos(p.yaw), x = p.x / U, y = p.y / U;
          tagged(fence, nextTag(), () => {
            fence.tube([x + nx * .45, y + ny * .45, p.z], [x + nx * .45, y + ny * .45, p.z + .5], .05, .05, M('railRed'));
            fence.tube([x - nx * .45, y - ny * .45, p.z], [x - nx * .45, y - ny * .45, p.z + .5], .05, .05, M('railRed'));
            fence.box(x - .5, y - .5, p.z + .42, x + .5, y + .5, p.z + .58, M('vWhite'));
          });
          T.addBox(p.x - 10, p.y - 10, 20, 20);
        }
        // the crossings: a post at each side of the road, its barrier and its lamps
        for (const c of rail.crossings) {
          const ux = Math.cos(c.roadAngle), uy = Math.sin(c.roadAngle), vx = -uy, vy = ux, side = Math.sign(Math.cos(c.railAngle) * vx + Math.sin(c.railAngle) * vy) || 1;
          const reach = (c.half * 2 + 4) / U / Math.max(.6, Math.abs(Math.sin(c.roadAngle - c.railAngle)));
          c.posts = [];
          c.rail = rail;
          for (const k of [-1, 1]) {
            // along the road from the track, on the left of whoever's coming up to it, standing just off the road's edge
            const back = (Rails.half + 16) * k, out = (c.half + 5) * -k * side, x = c.x + ux * back + vx * out, y = c.y + uy * back + vy * out, z = Land.heightAt(x, y);
            const post = new CP.Mesh();
            crossingPost(post, M, x / U, y / U, z, c.roadAngle);
            meshes.push(post);
            for (const op of post.ops) op.tag = nextTag();
            // the barrier pivots on the post and swings down across the road; the lamps sit on top, facing along the road
            const dx = vx * k * side, dy = vy * k * side, toRoad = Math.atan2(-dx, dy);
            c.posts.push({ x, y, z, toRoad, roadYaw: c.roadAngle, barrier: new Float32Array(16), lamps: new Float32Array(16) });
            // where the barrier stands across the road when it's down, as points every few pixels, to block anything coming up to it
            const line = [];
            for (let t = 0; t <= reach * U; t += 3) line.push([x + dx * t, y + dy * t]);
            c.posts[c.posts.length - 1].line = line;
          }
          c.reach = reach;
          // how far along the road from the track the barriers stand
          c.gate = Rails.half + 16;
          c.down = 0;
          c.want = 0;
          c.boxes = null;
          c.flash = 0;
          api.crossings.push(c);
        }
        for (const w of rail.walks) { w.rail = rail; api.walks.push(w); }
        // the stations: on the island platform, a shelter with a bench in the middle, a name board at one end, and a lamp at the other
        for (const st of rail.stations) {
          const po = st.halt ? st.side * (Rails.half + Rails.platformHalf + 1) : 0, g = new CP.Mesh(), on = (t, o) => { const q = along(rail, st.s + t); return [(q.x + q.nx * (o + po)) / U, (q.y + q.ny * (o + po)) / U]; }, z = st.z, roof = M('roofBlue'), post = M('jpWoodDark');
          meshes.push(g);
          tagged(g, nextTag(), () => {
            for (const t of [-24, 24]) for (const o of [-7, 7]) { const [x, y] = on(t, o); g.tube([x, y, z], [x, y, z + 1.1], .045, .045, post); }
            const c = [on(-27, -10), on(27, -10), on(27, 10), on(-27, 10)];
            g.face([[c[0][0], c[0][1], z + 1.16], [c[1][0], c[1][1], z + 1.16], [c[2][0], c[2][1], z + 1.16], [c[3][0], c[3][1], z + 1.16]], roof, { normal: [0, 0, 1] });
            const r0 = on(-27, 0), r1 = on(27, 0);
            g.tube([r0[0], r0[1], z + 1.2], [r1[0], r1[1], z + 1.2], .05, .05, M('roofBlueB'));
            const b0 = on(-16, 0), b1 = on(16, 0);
            g.tube([b0[0], b0[1], z + .32], [b1[0], b1[1], z + .32], .07, .07, M('jpWood'));
          });
          // the name board on two posts, standing along the platform so it can be read from either track, white with a red stripe
          tagged(g, nextTag(), () => {
            const [x0, y0] = on(40, 0), [x1, y1] = on(52, 0);
            for (const [x, y] of [[x0, y0], [x1, y1]]) g.tube([x, y, z], [x, y, z + 1.05], .035, .035, M('vGrey'));
            const mid = on(46, 4);
            g.face([[x0, y0, z + .7], [x1, y1, z + .7], [x1, y1, z + 1.1], [x0, y0, z + 1.1]], M('vWhite'), { from: [...mid, z + .9] });
            g.face([[x0, y0, z + .74], [x1, y1, z + .74], [x1, y1, z + .8], [x0, y0, z + .8]], M({ loop: 'railLoop', kagami: 'railRed' }[rail.id] || 'railYellow'), { from: [...mid, z + .9] });
          });
          tagged(g, nextTag(), () => {
            const [x, y] = on(-46, 0);
            g.tube([x, y, z], [x, y, z + 1.5], .035, .035, M('vGrey'));
            g.ball([x, y, z + 1.52], .09, M('lamp'));
          });
          // the shelter's posts are solid; the rest of the platform is open
          for (const t of [-24, 24]) for (const o of [-7, 7]) { const [x, y] = on(t, o); T.addBox(x * U - 1.5, y * U - 1.5, 3, 3); }
          api.stations.push({ ...st, rail, name: CONTENT.ui.rail.stations[st.id] || st.id });
        }
      }
      for (const m of meshes) ops.push(...m.ops);
      CP.Stack.addStatic(ops);
      // the models that move: the barrier at each angle, and the lamps lit each way
      const reach = Math.max(...api.crossings.map(c => c.reach), 2);
      api.meshes = {
        barrier: [0, 1, 2, 3, 4, 5].map(k => make(m => barrier(m, M, k, reach))),
        lamps: [0, 1, 2].map(k => make(m => lampHead(m, M, k))),
      };
      // the train: one railcar with a cab at each end, and the post wagon, each cut into pieces, by day and with the lights on. Some of the red
      // loop line's are three shorter cars instead, with a cab at each end of the set: as long as a platform. The loop line's are silver with a
      // Yamanote green band, the yellow line's yellow with a cream one, and the Kagami Line's red with a cream one. [kind, from, to, half the
      // car's length]
      const S = TN.piece, build = (look, cars) => {
        const total = cars.reduce((n, [, lo, hi]) => n + hi - lo, 0) + TN.gap * (cars.length - 1), pieces = [];
        let at = 0;
        for (const [kind, lo, hi, L] of cars) {
          const n = Math.max(1, Math.round((hi - lo) / S));
          for (let k = 0; k < n; k++) {
            const a = lo + (hi - lo) * k / n, b = lo + (hi - lo) * (k + 1) / n;
            pieces.push({ kind, off: at + (a + b) / 2 - lo - total / 2, day: make(m => carPiece(m, M, kind, a, b, false, look, L)), night: make(m => carPiece(m, M, kind, a, b, true, look, L)), wagon: kind === 'wagon' && k === 0 });
          }
          at += hi - lo + TN.gap;
        }
        return { pieces, length: total * U };
      };
      const one = [['single', -2.16, 2.16, 2.1], ['wagon', -1.4, 1.4]], three = [['back', -1.51, 1.51, 1.45], ['middle', -1.51, 1.51, 1.45], ['cab', -1.51, 1.51, 1.45]], loop = { body: 'railSilver', band: 'railLoop' };
      api.trains = { loop: build(loop, one), loopSet: build(loop, three), yellow: build({ body: 'railBodyYellow', band: 'railCream' }, one), kagami: build({ body: 'railBodyRed', band: 'railCream' }, one) };
      api.train = api.trains.loop;
      api.trainFor = rail => api.trains[rail.id] || api.trains.yellow;
    },
  };
  return api;
})();

/* One line as it runs: what's open of it, its trains, and who's using which stretch of single track and which track at each station. A train
   only sets off when the stretch ahead is clear and there's a free track at the next station, so trains going opposite ways always pass at a
   station, and nothing ever meets head on. Until the whole loop is open, the trains run back and forth along whatever is, turning round at
   each end */
CP.RailRun = class {
  constructor(world, rail) {
    this.world = world;
    this.rail = rail;
    this.stations = rail.stations;
    this.N = this.stations.length;
    this.crossings = rail.crossings;
    this.walks = rail.walks;
    // on the very first ride and the ride home, the line waits at its stations rather than shut a crossing on your way (prompt 19): which
    // job, and how far along the line the crossing is
    const plan = PLAN.rails.find(r => r.id === rail.id) || {}, sOf = ([x, y]) => { let best = 0, far = Infinity; rail.line.forEach(([px, py], k) => { const d = Math.hypot(px / CP.U - x, py / CP.U - y); if (d < far) { far = d; best = k; } }); return rail.at[best]; };
    this.holds = (plan.holds || []).map(h => ({ job: h.while, s: sOf(h.at) }));
    // the stretches of single track between stations: stretch k runs from station k to the next. shut: the job that opens it
    const S = this.stations, count = rail.loop ? this.N : this.N - 1;
    this.stretches = [];
    for (let k = 0; k < count; k++) {
      const a = S[k].id, b = S[(k + 1) % this.N].id, shut = rail.shut.find(q => (q.from === a && q.to === b) || (q.from === b && q.to === a));
      this.stretches.push({ k, holder: null, until: shut ? shut.until : null });
    }
    this.tracks = S.map(() => [null, null]);
    this.trains = [];
    this.openKey = '';
    this.layout();
    // two trains to begin with, one at each end of what's open, each about to set off towards the other. A line of halts has one, since its
    // trains can't pass each other
    const first = this.path[0], last = this.path[this.path.length - 1];
    this.addTrain(first, 1, 0);
    if (last !== first && rail.trains !== 1) this.addTrain(last, -1, 1);
  }
  // is the line open at s? Between two stations it's open once that stretch is; beyond the first or last station of a line that joins
  // another, once the job for that end is done
  openAt(s) {
    const S = this.stations, L = this.rail.length, done = id => !id || CP.Post.did(id);
    if (this.rail.loop) {
      for (let k = 0; k < this.N; k++) if (this.ahead(S[k].s, s, 1) <= this.ahead(S[k].s, S[(k + 1) % this.N].s, 1)) return this.isOpen(this.stretches[k]);
      return true;
    }
    if (s < S[0].s) return done(this.rail.start && this.rail.start.until);
    if (s > S[this.N - 1].s) return done(this.rail.end && this.rail.end.until);
    for (let k = 0; k < this.N - 1; k++) if (s >= S[k].s && s <= S[k + 1].s) return this.isOpen(this.stretches[k]);
    return s >= 0 && s <= L;
  }
  isOpen(st) { return !st.until || CP.Post.did(st.until); }
  // what's open: the stations a train can reach from Hibari, in order along the line, and whether that's the whole loop
  layout() {
    const S = this.stations, N = this.N, home = Math.max(0, S.findIndex(q => q.id === 'hibari')), stretch = (i, dir) => this.stretches[dir > 0 ? i : (i - 1 + N) % N];
    const ok = (i, dir) => { if (!this.rail.loop && ((dir > 0 && i >= N - 1) || (dir < 0 && i <= 0))) return false; const q = stretch(i, dir); return !!q && this.isOpen(q); };
    let hi = home, lo = home, steps = 0;
    while (ok(hi, 1) && steps++ < N) hi = (hi + 1) % N;
    this.round = this.rail.loop && steps > N - 1;
    if (this.round) { this.path = S.map((_, i) => i); return; }
    steps = 0;
    while (ok(lo, -1) && steps++ < N) lo = (lo - 1 + N) % N;
    const path = [];
    for (let i = lo; ; i = (i + 1) % N) { path.push(i); if (i === hi) break; }
    this.path = path;
  }
  addTrain(i, dir, track) {
    // every other train on the loop line is a three-car set
    const R = CP.Rail, TN = CONTENT.tuning.rail, model = this.rail.id === 'loop' && this.trains.length % 2 ? R.trains.loopSet : R.trainFor(this.rail);
    const t = { id: this.trains.length, half: model.length / 2, s: 0, v: 0, dir, mode: 'wait', wait: TN.dwell * .5, at: i, track, to: null, toTrack: 0, leaving: null, honked: 0, clack: 0, items: [] };
    t.s = this.stopAt(t, i, track);
    this.tracks[i][track] = t;
    for (const p of model.pieces) {
      const model = new Float32Array(16);
      t.items.push({ p, model, item: CP.Stack.item({ mesh: p.day, model, hint: 1 }) });
    }
    this.trains.push(t);
    return t;
  }
  // where a train stops at station i on a track: in the middle, unless it's long enough to stand on the way over that track to the platform. Then
  // it stops just short of the way, a little off the middle, so anyone can still get over
  stopAt(t, i, track) {
    const st = this.stations[i], w = this.walks.find(q => q.station === st.id && q.track === track);
    if (!w || !t.half) return st.s;
    const room = this.apart(st.s, w.s) - w.half - 2;
    if (t.half <= room) return st.s;
    const d = this.ahead(st.s, w.s, 1), side = (this.rail.loop ? d < this.rail.length / 2 : d > 0) ? 1 : -1, s = st.s - side * (t.half - room);
    return this.rail.loop ? ((s % this.rail.length) + this.rail.length) % this.rail.length : s;
  }
  // is a train waiting at a station held there for you (prompt 19): a crossing you're riding over on the first job or the way home lies on the
  // stretch it would set off along
  held(t, dir = this.setsOff(t), j = this.next(t.at, dir)) {
    if (!this.holds.length || t.at === null || t.at === undefined || j === null) return false;
    const S = this.stations, far = this.ahead(S[t.at].s, S[j].s, dir);
    return this.holds.some(h => CP.Post.carrying(h.job) && this.ahead(S[t.at].s, h.s, dir) < far);
  }
  // the next station from i, going dir along what's open, or null at an end
  next(i, dir) {
    const k = this.path.indexOf(i);
    if (k < 0) return null;
    if (this.round) return this.path[(k + dir + this.path.length) % this.path.length];
    const j = k + dir;
    return j >= 0 && j < this.path.length ? this.path[j] : null;
  }
  // the stretch of single track between two stations next to each other. Round a loop, the last station's runs to the first
  stretchBetween(i, j) { return this.stretches[this.rail.loop ? ((j === (i + 1) % this.N) ? i : j) : Math.min(i, j)]; }
  // which way a train waiting at a station will set off: on the way it's going, or back again if that's the end of the line
  setsOff(t) { return this.next(t.at, t.dir) === null ? -t.dir : t.dir; }
  // a free track at station j for a train going dir: on a whole loop, each way keeps to its own, the way trains keep left. Otherwise either
  freeTrack(j, dir) {
    const want = dir > 0 ? 0 : 1, T = this.tracks[j];
    if (!T[want]) return want;
    return this.round || T[1 - want] ? null : 1 - want;
  }
  // how far it is from s to s2 going dir: on a loop, round the way it's going
  ahead(s, s2, dir) {
    const d = (s2 - s) * dir;
    return this.rail.loop ? ((d % this.rail.length) + this.rail.length) % this.rail.length : d;
  }
  // the short way round between two points on a loop, either way
  apart(s, s2) {
    const d = Math.abs(s2 - s);
    return this.rail.loop ? Math.min(d, this.rail.length - d) : d;
  }
  // the station a point on the line is in the passing loop of, if any
  zoneAt(s) {
    const L = this.rail.length;
    for (let k = 0; k < this.N; k++) { const z = this.stations[k].zone; let q = s; if (this.rail.loop) { while (q < z.s0) q += L; while (q > z.s1) q -= L; } if (q > z.s0 && q < z.s1) return k; }
    return -1;
  }
  // which track a train is on at station k: where it's going, where it's leaving, or where it's standing
  trackOf(t, k) {
    if (t.solo) return t.fixed;
    if (t.mode === 'run' && k === t.to) return t.toTrack;
    if (t.leaving && k === t.leaving.at) return t.leaving.track;
    if (t.at === k) return t.track;
    return 0;
  }
  // somebody on a road crossing, where a train shouldn't run them down: you, or a car in the traffic. Or on a way to a platform: you
  occupied(c) {
    const m = this.world.moped, railway = this.world.railway, on = CP.Rail.onTrack;
    if (!railway.aboard && on(c, m.x, m.y, m.F.box[0])) return true;
    if (c.walk) return false;
    for (const car of this.world.traffic.cars) if (on(c, car.x, car.y, CP.Rail.carRoom(c, car))) return true;
    return false;
  }
  // how far the train's nose can go before it would touch you or a car, if one of you is in its way on this crossing. Infinity if nobody is
  inFront(c, t, half) {
    const nose = t.s + half * t.dir, cos = Math.cos(c.railAngle), sin = Math.sin(c.railAngle);
    let best = Infinity;
    const check = (x, y, room) => {
      const dx = x - c.x, dy = y - c.y, ahead = (c.s + dx * cos + dy * sin - nose) * t.dir, across = Math.abs(-dx * sin + dy * cos);
      if (across < 10 + room + 2 && ahead > -4 && ahead < 140) best = Math.min(best, ahead - room - 4);
    };
    const m = this.world.moped;
    if (!this.world.railway.aboard) check(m.x, m.y, m.F.box[0]);
    if (!c.walk) for (const car of this.world.traffic.cars) check(car.x, car.y, 8);
    return best;
  }
  update(dt, half) {
    const TN = CONTENT.tuning.rail, key = this.stretches.map(q => (this.isOpen(q) ? 1 : 0)).join('');
    // a stretch has opened: what's open is longer, or the loop has joined up, and then there are two trains each way
    if (key !== this.openKey) {
      const was = this.openKey;
      this.openKey = key;
      if (was) this.layout();
    }
    // while your own train is out, it's the only one that runs, on whichever line: the rest wait where they are, out of sight
    if (this.world.railway && this.world.railway.solo) return;
    if (this.round && this.trains.length < 4) this.fillUp();
    else if (!this.round && this.path.length >= TN.third && this.trains.length < 3) this.third();
    for (const t of this.trains) this.move(t, dt, half, TN);
  }
  // the trains that are running on this line: yours, while it's out and on this line, and none of the line's own; otherwise the line's
  live() { const solo = this.world.railway && this.world.railway.solo; return solo ? (solo.run === this ? [solo.train] : []) : this.trains; }
  // your train on its way to `goal`: as quick as an express coming to fetch you and going off again, at an easy pace with you aboard, so you
  // can watch the island go by, never quicker than it can stop, and stopping for anybody on a crossing. Says whether it's there. through: it
  // goes straight on at `goal` onto another line, so it doesn't slow down for it
  soloMove(t, dt, half, TN, through = false) {
    const left = this.ahead(t.s, t.goal, t.dir), room = this.roomAhead(t, half, through ? left + 4000 : left), top = t.mode === 'arrive' ? TN.speed * .7 : t.mode === 'ride' ? TN.tour : TN.speed * TN.express;
    t.v = Math.min(top, t.v + TN.accel * 2 * dt, Math.sqrt(2 * TN.brake * 1.5 * Math.max(0, room - 1)));
    const step = Math.min(t.v * dt, Math.max(0, room));
    t.clack -= t.v * dt;
    if (t.clack <= 0) { t.clack = TN.joint; if (this.world.railway.near(this, t.s, 420)) CP.Audio.clack(this.world.railway.loud(this, t.s, 420) * Math.min(1, t.v / 120)); }
    if (through && step >= left) { t.s = t.goal; return true; }
    t.s += step * t.dir;
    if (this.rail.loop) t.s = ((t.s % this.rail.length) + this.rail.length) % this.rail.length;
    if (!through && this.ahead(t.s, t.goal, t.dir) < 3) { t.s = t.goal; t.v = 0; return true; }
    return false;
  }
  // how far a train can go before it would have to stop for somebody on a crossing, or on a way to a platform on its track
  roomAhead(t, half, room) {
    const S = this.stations;
    const check = (c, k) => {
      // a way to a platform only matters on the track it crosses
      if (c.walk && this.trackOf(t, k) !== c.track) return;
      const gap = this.ahead(t.s, c.s, t.dir) - half, wide = c.half / Math.max(.4, Math.abs(Math.sin(c.roadAngle - c.railAngle))) + 10;
      if (gap < -wide || gap > 260) return;
      // once its nose is on the crossing, it only stops for something right in front of it, or you and it could wait for ever
      const stopAt = gap > wide - 2 ? (this.occupied(c) ? gap - wide : Infinity) : this.inFront(c, t, half);
      if (stopAt < Infinity) {
        room = Math.min(room, stopAt);
        if (t.v < 6 && this.world.clock > t.honked) { t.honked = this.world.clock + 2.4; CP.Audio.trainHorn(this.world.railway.loud(this, t.s, 600)); }
      }
    };
    for (const c of this.crossings) check(c, -1);
    for (const w of this.walks) check(w, S.findIndex(q => q.id === w.station));
    return room;
  }
  // a long line that isn't round yet: a third train, at the station furthest from the other two, so that you never wait too long. Three can
  // always pass each other, since it takes four to fill both tracks at two stations side by side
  third() {
    const theirs = this.trains.map(t => t.s);
    let best = null, far = -1;
    for (const i of this.path) {
      if (this.tracks[i][0] && this.tracks[i][1]) continue;
      const near = Math.min(...theirs.map(s => this.apart(s, this.stations[i].s)));
      if (near > far) { far = near; best = i; }
    }
    if (best === null || far < 400) return;
    const k = this.path.indexOf(best);
    this.addTrain(best, k < this.path.length / 2 ? 1 : -1, this.tracks[best][0] ? 1 : 0);
  }
  // when the loop has joined up: two more trains, at the stations furthest from the ones there are, each on its own track
  fillUp() {
    for (const dir of [1, -1]) {
      if (this.trains.filter(t => t.dir === dir).length >= 2) continue;
      const track = dir > 0 ? 0 : 1, theirs = this.trains.map(t => t.s);
      let best = null, far = -1;
      for (let i = 0; i < this.N; i++) {
        if (this.tracks[i][track]) continue;
        const near = Math.min(...theirs.map(s => this.apart(s, this.stations[i].s)));
        if (near > far) { far = near; best = i; }
      }
      if (best !== null && far > 400) this.addTrain(best, dir, track);
    }
  }
  move(t, dt, half, TN) {
    const S = this.stations;
    half = t.half || half;
    if (t.mode === 'wait') {
      t.wait -= dt;
      if (t.wait > 0) return;
      let dir = t.dir, j = this.next(t.at, dir);
      if (j === null) { dir = -dir; j = this.next(t.at, dir); }
      if (j === null) { t.wait = 2; return; }
      // holding for you: a crossing between here and the next station that you're on your way over
      if (this.held(t, dir, j)) { t.wait = .4; t.blocked = true; return; }
      const stretch = this.stretchBetween(t.at, j), k = this.freeTrack(j, dir);
      // the way ahead isn't clear: try again in a moment. The crossings ahead stay open while it waits
      if (stretch.holder || k === null) { t.wait = .4; t.blocked = true; return; }
      // clear now, after a wait: a few seconds for the barriers ahead to come down before it goes
      if (t.blocked) { t.blocked = false; t.wait = TN.warnWait; return; }
      stretch.holder = t;
      this.tracks[j][k] = t;
      t.dir = dir;
      t.to = j;
      t.toTrack = k;
      t.leaving = { at: t.at, track: t.track };
      t.mode = 'run';
      if (this.world.railway.near(this, t.s, 480)) CP.Audio.trainHorn(this.world.railway.loud(this, t.s, 520));
      return;
    }
    // on its way: as quick as it can go, never quicker than it can stop in the room it has, and stopping short of anybody on a crossing
    const goal = this.stopAt(t, t.to, t.toTrack), room = this.roomAhead(t, half, this.ahead(t.s, goal, t.dir));
    t.v = Math.min(TN.speed, t.v + TN.accel * dt, Math.sqrt(2 * TN.brake * Math.max(0, room - 1)));
    t.s += Math.min(t.v * dt, Math.max(0, room)) * t.dir;
    if (this.rail.loop) t.s = ((t.s % this.rail.length) + this.rail.length) % this.rail.length;
    // clear of the station it left: that track's free again
    if (t.leaving && this.apart(t.s, S[t.leaving.at].s) > (S[t.leaving.at].zone.s1 - S[t.leaving.at].zone.s0) / 2 + half + 8) {
      if (this.tracks[t.leaving.at][t.leaving.track] === t) this.tracks[t.leaving.at][t.leaving.track] = null;
      t.leaving = null;
    }
    if (this.ahead(t.s, goal, t.dir) < 3) {
      t.s = goal; t.v = 0; t.mode = 'wait';
      this.stretchBetween(t.leaving ? t.leaving.at : t.at, t.to).holder = null;
      for (const q of this.stretches) if (q.holder === t) q.holder = null;
      t.at = t.to; t.track = t.toTrack; t.to = null;
      t.wait = this.next(t.at, t.dir) === null ? TN.dwellEnd : TN.dwell;
    }
    // ga-tan, go-ton: the wheels over the joints in the rail, when you're close enough to hear
    t.clack -= t.v * dt;
    if (t.clack <= 0) { t.clack = TN.joint; if (this.world.railway.near(this, t.s, 420)) CP.Audio.clack(this.world.railway.loud(this, t.s, 420) * Math.min(1, t.v / 120)); }
  }
  // each piece of each train at its place on its track, by day or with the lights on
  place() {
    const lit = CP.Sky.lights() > .45, U = CP.U;
    for (const t of this.live()) for (const q of t.items) {
      const s = t.s + q.p.off * U, k = this.zoneAt(s), p = CP.Rail.along(this.rail, s, k < 0 ? 0 : this.trackOf(t, k));
      CP.Stack.pose(q.model, p.x / U, p.y / U, p.z + .04, p.yaw);
      q.item.mesh = lit ? q.p.night : q.p.day;
      q.at = p;
    }
  }
  // which way to go from station i to station j: along what's open, or the short way round
  wayTo(i, j) {
    if (!this.round) return this.path.indexOf(j) > this.path.indexOf(i) ? 1 : -1;
    return this.ahead(this.stations[i].s, this.stations[j].s, 1) <= this.rail.length / 2 ? 1 : -1;
  }
};

/* The railway as it runs: the trains and the crossings on every line, and you, if you're riding */
CP.Railway = class {
  constructor(world) {
    this.world = world;
    const R = CP.Rail;
    this.runs = R.lines.map(rail => new CP.RailRun(world, rail));
    for (const c of R.crossings) for (const post of c.posts) {
      post.barrierItem = CP.Stack.item({ mesh: R.meshes.barrier[0], model: post.barrier, hint: 1 });
      post.lampItem = CP.Stack.item({ mesh: R.meshes.lamps[0], model: post.lamps, hint: 1 });
      CP.Stack.pose(post.barrier, post.x / CP.U, post.y / CP.U, post.z, post.toRoad);
      CP.Stack.pose(post.lamps, post.x / CP.U, post.y / CP.U, post.z, post.roadYaw);
    }
    // where the lines join: a place on each, which a train can go straight between
    this.links = [];
    for (const run of this.runs) for (const [j, s] of [[run.rail.start, 0], [run.rail.end, run.rail.length]]) {
      if (!j) continue;
      const other = this.runs.find(r => r.rail === j.parent);
      this.links.push({ a: run, sa: s, b: other, sb: j.s }, { a: other, sa: j.s, b: run, sb: s });
    }
    this.solo = null;      // { train, run, legs, k }: your own train while it's out, the line it's on, its legs from line to line, and which it's on
    this.aboard = null;    // { run, train, to }: the train you're on, and the station you're getting off at
    this.calling = null;   // { run, from, to }: the train you've called, from when you pick a station till it's gone again
    this.offered = null;   // { run, i }: the platform you've been asked on, so you're not asked again till you leave it
    for (const run of this.runs) run.place();
  }
  half() { return CP.Rail.train.length / 2; }
  update(dt) {
    const half = this.half();
    for (const run of this.runs) run.update(dt, half);
    this.crossingsUpdate(dt, half);
    for (const run of this.runs) run.place();
    this.ride(dt);
  }
  // is this spot inside a train? It's solid, like anything else
  blocks(x, y) {
    if (this.aboard && this.world.moped.x === x && this.world.moped.y === y) return false;
    const long = CONTENT.tuning.rail.piece * CP.U / 2 + 3;
    for (const run of this.runs) for (const t of run.live()) for (const q of t.items) {
      const p = q.at;
      if (!p || Math.abs(p.x - x) > 40 || Math.abs(p.y - y) > 40) continue;
      const dx = x - p.x, dy = y - p.y, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
      if (Math.abs(dx * c + dy * s) < long && Math.abs(-dx * s + dy * c) < 10) return true;
    }
    return false;
  }
  near(run, s, r) { const p = CP.Rail.along(run.rail, s), m = this.world.moped; return Math.hypot(p.x - m.x, p.y - m.y) < r; }
  loud(run, s, r) { const p = CP.Rail.along(run.rail, s), m = this.world.moped; return Math.max(0, 1 - Math.hypot(p.x - m.x, p.y - m.y) / r); }
  // each crossing: down when a train's close, or on it; up once it's gone. The lamps flash and the bell rings while it's down or going down
  crossingsUpdate(dt, half) {
    const TN = CONTENT.tuning.rail, m = this.world.moped;
    let bell = 0;
    for (const run of this.runs) for (const c of run.crossings) {
      let want = 0;
      for (const t of run.live()) {
        // standing at a station: yours while you get on or off, or one of the line's waiting its turn
        const h = t.half || half, still = t.solo ? t.mode === 'in' || t.mode === 'stop' || t.mode === 'turn' : t.mode === 'wait', gap = run.ahead(t.s, c.s, t.dir), on = run.apart(c.s, t.s) < h + 24, next = still ? run.ahead(t.s, c.s, t.solo ? t.dir : run.setsOff(t)) : 0;
        // on its way to it, or about to set off towards it. A crossing behind a train doesn't count, nor one past the station it's stopping at
        // (prompt 19), nor one a train waiting at a station is being held back from while you ride over it
        const short = !t.solo && t.to !== null && t.to !== undefined && gap - h - 24 > run.ahead(t.s, run.stopAt(t, t.to, t.toTrack), t.dir);
        const coming = !still ? gap > 0 && gap - h < Math.max(90, t.v * TN.warn) && gap < run.rail.length / 2 && !short : next > 0 && next - h < 200 && (t.solo ? t.mode === 'in' : t.wait < 3.5 && !t.blocked && !run.held(t));
        if (on || coming) want = 1;
      }
      c.want = want;
      c.down += (c.want ? 1 / TN.lower : -1 / TN.raise) * dt;
      c.down = Math.max(0, Math.min(1, c.down));
      // the barriers only stop what's still coming up to them; anyone already on the rails gets off them first. And if somebody is on
      // the rails after all, whatever shut them in is taken away again, so that they can always get off (the audit of 10 November, 1.1)
      const shut = c.down > .55, busy = shut && run.occupied(c);
      if (shut && !busy && !c.boxes) c.boxes = CP.Rail.stopLines(c, m.F.box[0]).map(([x, y]) => CP.Terrain.addBox(x - 2.5, y - 2.5, 5, 5));
      if (c.boxes && (!shut || busy)) { for (const b of c.boxes) CP.Terrain.removeBox(b); c.boxes = null; }
      c.closed = c.want === 1 || c.down > .05;
      c.flash = c.closed ? c.flash + dt : 0;
      const lit = c.closed ? 1 + (Math.floor(c.flash / TN.flash) % 2) : 0, step = Math.round(c.down * 5);
      for (const p of c.posts) { p.barrierItem.mesh = CP.Rail.meshes.barrier[step]; p.lampItem.mesh = CP.Rail.meshes.lamps[lit]; }
      if (c.closed) bell = Math.max(bell, Math.max(0, 1 - Math.hypot(c.x - m.x, c.y - m.y) / 460));
    }
    // kept, so the lift bridge can ring with the crossings. world.update rings the louder of the two, once a frame
    this.bell = bell;
  }
  /* ---------- riding it ---------- */
  /* Ride onto a platform and the map opens on the stations you can go to. Pick one, and your own train pulls straight in, you get on, and it
     takes you there. While it's out the line's other trains wait out of sight. On the train you're carried along on the post wagon, and Space
     or the Skip button gets you to your stop at once */
  ride(dt) {
    const world = this.world, m = world.moped, half = this.half(), TN = CONTENT.tuning.rail;
    if (this.solo) this.yours(dt, half, TN);
    if (this.aboard) {
      const wagon = this.aboard.train.items.find(q => q.p.wagon), p = wagon && wagon.at;
      if (p) m.carry(p.x, p.y, p.z + .5, p.yaw);
      return;
    }
    if (world.story.moment || CP.Input.held || CP.UI.panelOpen() || world.pilot.on || this.calling) return;
    const here = this.platformUnder(m.x, m.y);
    if (!here) { this.offered = null; return; }
    if (this.offered && this.offered.run === here.run && this.offered.i === here.i) return;
    this.offered = here;
    this.pick(here);
  }
  // the station map, with the stations you can go to from here lit up, on every line. Nothing, if nowhere's open beyond it yet
  pick(here) {
    const stops = this.stops(here);
    if (!stops.length) return false;
    return CP.UI.stationMap(here, stops, stop => this.call(here, stop));
  }
  // every station you could get to from here, with the way there
  stops(here) {
    const out = [];
    for (const run of this.runs) for (let i = 0; i < run.N; i++) {
      if (run === here.run && i === here.i) continue;
      const legs = this.plan(here.run, here.i, run, i);
      if (legs) out.push({ run, i, legs });
    }
    return out;
  }
  // the platform you're on, if you could call a train from it now: for the map key
  picker() {
    if (this.aboard || this.calling) return null;
    const m = this.world.moped, here = this.platformUnder(m.x, m.y);
    return here && this.stops(here).length ? here : null;
  }
  /* The way from a station on one line to a station on any line: legs along each line, from where it gets on to where it changes to the next,
     open all the way. On a loop it can go either way round. The shortest, if there's one at all */
  plan(fromRun, fromI, toRun, toI) {
    const goal = toRun.stations[toI].s;
    let best = null;
    const walk = (run, s, legs, seen, len) => {
      if (run === toRun) for (const leg of this.legs(run, s, goal)) if (len + leg.len < (best ? best.len : Infinity)) best = { legs: [...legs, leg], len: len + leg.len };
      for (const l of this.links) {
        if (l.a !== run || seen.has(l.b)) continue;
        for (const leg of this.legs(run, s, l.sa)) walk(l.b, l.sb, [...legs, leg], new Set([...seen, l.b]), len + leg.len);
      }
    };
    walk(fromRun, fromRun.stations[fromI].s, [], new Set([fromRun]), 0);
    return best && best.legs;
  }
  // the ways along one line from s0 to s1 that are open all the way: either way round a loop
  legs(run, s0, s1) {
    const L = run.rail.length, options = run.rail.loop ? [1, -1].map(dir => ({ run, s0, s1, dir, len: run.ahead(s0, s1, dir) })) : [{ run, s0, s1, dir: s1 >= s0 ? 1 : -1, len: Math.abs(s1 - s0) }];
    return options.filter(leg => {
      for (let d = 0; d <= leg.len; d += 3 * CP.U) { let s = leg.s0 + d * leg.dir; if (run.rail.loop) s = ((s % L) + L) % L; if (!run.openAt(s)) return false; }
      return true;
    });
  }
  // which way a train's heading along a line at s, going dir
  heading(run, s, dir) { const p = CP.Rail.along(run.rail, Math.max(0, Math.min(run.rail.length, s))); return [p.ux * dir, p.uy * dir]; }
  // does it have to stop and go back the other way, to get from one leg onto the next? Where a line joins facing the other way, it does
  reverses(a, b) { const [ax, ay] = this.heading(a.run, a.s1, a.dir), [bx, by] = this.heading(b.run, b.s0, b.dir); return ax * bx + ay * by < 0; }
  /* Your own train. It pulls straight in on the line you're on, from up the line behind it, or from ahead if that's where what's open ends,
     waits a moment for you, and takes you the way plan() found, line to line, going back the other way where a junction faces away from
     where it's going. At your stop it goes on its way. While it's out every line's own trains stand still and out of sight, so it never has to
     wait for any of them, and nothing can meet it. It's made once, and kept */
  call(here, stop) {
    const TN = CONTENT.tuning.rail, run = here.run, S = run.stations, legs = stop.legs.filter((leg, k) => leg.len > 1 || k === stop.legs.length - 1), first = legs[0], dir = first.dir;
    const back = run.next(here.i, -dir) !== null ? -dir : dir;
    let t = this.spare;
    if (!t) {
      t = this.spare = { id: 'yours', solo: true, items: [], honked: 0, clack: 0 };
      for (const p of CP.Rail.trains.loop.pieces) { const model = new Float32Array(16); t.items.push({ p, model, item: CP.Stack.item({ mesh: p.day, model, hint: 1 }) }); }
    }
    // coming in: it travels against `back`, from TN.callFrom up the line on that side
    let s0 = S[here.i].s + back * TN.callFrom;
    s0 = run.rail.loop ? ((s0 % run.rail.length) + run.rail.length) % run.rail.length : Math.max(8, Math.min(run.rail.length - 8, s0));
    Object.assign(t, { mode: 'arrive', dir: -back, way: dir, fixed: dir > 0 ? 0 : 1, track: 0, v: TN.speed * .6, s: s0, goal: S[here.i].s, wait: 0 });
    this.solo = { train: t, run, legs, k: 0, to: stop };
    this.calling = { run, from: here.i, to: stop.i };
    for (const r of this.runs) for (const o of r.trains) for (const q of o.items) q.item.hidden = true;
    for (const q of t.items) q.item.hidden = false;
    CP.Audio.trainHorn(.6);
  }
  // a train that's just come in at station i, with nobody to pick up: it stands a moment, then goes on its way. For the first morning
  arrive(run, i) {
    const TN = CONTENT.tuning.rail, S = run.stations;
    let t = this.spare;
    if (!t) {
      t = this.spare = { id: 'yours', solo: true, items: [], honked: 0, clack: 0 };
      for (const p of CP.Rail.trains.loop.pieces) { const model = new Float32Array(16); t.items.push({ p, model, item: CP.Stack.item({ mesh: p.day, model, hint: 1 }) }); }
    }
    Object.assign(t, { mode: 'stop', dir: 1, way: 1, fixed: 0, track: 0, v: 0, s: S[i].s, goal: S[i].s, wait: TN.board * 2.2 });
    this.solo = { train: t, run, legs: [], k: 0, to: { run, i } };
    this.calling = { run, from: i, to: i };
    for (const r of this.runs) for (const o of r.trains) for (const q of o.items) q.item.hidden = true;
    for (const q of t.items) q.item.hidden = false;
  }
  // it's gone: every line's own trains come back where they were
  dismiss() {
    if (!this.solo) return;
    for (const q of this.solo.train.items) q.item.hidden = true;
    this.solo = null;
    this.calling = null;
    for (const r of this.runs) for (const o of r.trains) for (const q of o.items) q.item.hidden = false;
  }
  // onto leg k: the line it's on, where it starts, which way and where it's going
  onLeg(k) {
    const solo = this.solo, leg = solo.legs[k], t = solo.train;
    solo.k = k;
    solo.run = leg.run;
    Object.assign(t, { s: leg.s0, dir: leg.dir, goal: leg.s1, fixed: leg.dir > 0 ? 0 : 1 });
  }
  // your train, through its trip: in to the platform, you on, along each leg, round where it has to go back the other way, off at your
  // stop, and away
  yours(dt, half, TN) {
    const solo = this.solo, t = solo.train, run = solo.run;
    if (t.mode === 'arrive') {
      if (run.soloMove(t, dt, half, TN)) { t.mode = 'in'; t.wait = TN.board; t.dir = t.way; }
    } else if (t.mode === 'in') {
      t.wait -= dt;
      if (!this.aboard && t.wait < TN.board - .4) this.getOn(run, t, solo.to);
      if (t.wait <= 0) { t.mode = 'ride'; this.onLeg(0); }
    } else if (t.mode === 'ride') {
      const k = solo.k, last = k === solo.legs.length - 1, through = !last && !this.reverses(solo.legs[k], solo.legs[k + 1]);
      if (!run.soloMove(t, dt, half, TN, through)) return;
      if (last) { t.mode = 'stop'; t.wait = TN.board; this.getOff(solo.to.run, solo.to.i); return; }
      const v = t.v;
      this.onLeg(k + 1);
      if (through) t.v = v; else { t.v = 0; t.mode = 'turn'; t.wait = .8; }
    } else if (t.mode === 'turn') {
      t.wait -= dt;
      if (t.wait <= 0) t.mode = 'ride';
    } else if (t.mode === 'stop') {
      t.wait -= dt;
      if (t.wait > 0) return;
      // away it goes, on along the line, or back the way it came if this is as far as it's open, and it's gone once it's out of the station
      if (run.next(solo.to.i, t.dir) === null) t.dir = -t.dir;
      t.mode = 'leave';
      t.goal = t.s + t.dir * TN.callFrom;
      t.goal = run.rail.loop ? ((t.goal % run.rail.length) + run.rail.length) % run.rail.length : Math.max(8, Math.min(run.rail.length - 8, t.goal));
    } else if (t.mode === 'leave' && run.soloMove(t, dt, half, TN)) {
      this.dismiss();
    }
  }
  // Space or the Skip button: straight to your stop
  async skip() {
    const a = this.aboard, solo = this.solo;
    if (!a || !solo || this.skipping || !['ride', 'in', 'turn'].includes(solo.train.mode)) return;
    this.skipping = true;
    await CP.UI.fade(true);
    if (this.aboard === a && this.solo === solo) {
      const t = solo.train, k = solo.legs.length - 1, leg = solo.legs[k];
      this.onLeg(k);
      t.s = leg.s1; t.v = 0;
      t.mode = 'stop'; t.wait = CONTENT.tuning.rail.board;
      solo.run.place();
      this.getOff(solo.to.run, solo.to.i);
    }
    await CP.UI.fade(false);
    this.skipping = false;
  }
  platformUnder(x, y) {
    const R = CP.Land.rails;
    for (const run of this.runs) for (let i = 0; i < run.N; i++) {
      const st = run.stations[i], dx = x - st.mid[0], dy = y - st.mid[1], a = dx * st.ux + dy * st.uy, o = dx * st.rx + dy * st.ry;
      if (Math.abs(a) < R.platformLong + 4 && Math.abs(o) < R.platformHalf + 4) return { run, i };
    }
    return null;
  }
  // to: the stop you're going to, { run, i }, on whichever line
  getOn(run, train, to) {
    const world = this.world;
    this.aboard = { run, train, to };
    // a favour that asked to go by train has now been on one (0.282v)
    CP.Post.markTransit('train');
    // the station you're going to is built while you ride (painter.js, building ahead, 0.268v)
    const goal = to.run.stations[to.i];
    CP.Stack.ahead = { x: goal.mid[0], y: goal.mid[1] };
    world.pilot.stop();
    CP.Audio.chime();
    CP.UI.note(CP.words(CONTENT.ui.rail.off(CONTENT.ui.rail.stations[to.run.stations[to.i].id])), 6);
    CP.bus.emit('aboard');
  }
  getOff(run, i) {
    const world = this.world, m = world.moped, R = CP.Land.rails, st = run.stations[i];
    this.aboard = null;
    CP.Stack.ahead = null;
    this.offered = { run, i };
    // onto the platform at the end with the way out, facing it
    const e = Math.sign(st.walkS - st.s) || 1, x = st.mid[0] + st.ux * e * (R.platformLong - 22), y = st.mid[1] + st.uy * e * (R.platformLong - 22), w = st.way[1];
    m.x = x; m.y = y; m.vx = m.vy = 0;
    m.heading = Math.atan2(w[1] - y, w[0] - x);
    world.camX = x; world.camY = y;
    CP.Stack.prepare(x, y);
    // Mochi gets off too
    const folk = world.folk;
    if (CP.Post.state.mochi === 'follow') { folk.mochi.x = x - st.ux * e * 12; folk.mochi.y = y - st.uy * e * 12; }
    CP.Audio.chime();
    CP.UI.note(CONTENT.ui.rail.arrive(CONTENT.ui.rail.stations[st.id]), 4);
    CP.bus.emit('aboard');
  }
};
