/* Models are built in code from a few simple shapes. They're kept as a list, and only turned into voxels when something needs
   to be drawn, by CP.Stack. All positions are in world units. */
'use strict';
CP.Mesh = class Mesh {
  constructor() { this.ops = []; }
  box(x0, y0, z0, x1, y1, z1, mat) {
    this.ops.push({ t: 0, lo: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], hi: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], mat });
  }
  // a tapered tube from a to b; a radius of zero at one end makes a cone
  tube(a, b, r0, r1, mat) {
    const r = Math.max(r0, r1);
    this.ops.push({ t: 1, a, b, r0, r1, mat, lo: [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r], hi: [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r] });
  }
  // a round lump. Options: squash [x, y, z], lump (how uneven), seed
  ball(c, r, mat, o = {}) {
    const s = o.squash || [1, 1, 1], lump = o.lump || 0, big = r * (1 + lump * .5);
    this.ops.push({ t: 2, c, r, s, lump, seed: o.seed || 0, mat, lo: [c[0] - big * s[0], c[1] - big * s[1], c[2] - big * s[2]], hi: [c[0] + big * s[0], c[1] + big * s[1], c[2] + big * s[2]] });
  }
  // a flat convex polygon. Pass o.from, a point inside the shape, or o.normal, so its thickness goes the right way
  face(points, mat, o = {}) {
    const a = points[0], b = points[1], c = points[2];
    let n = CP.Mesh.unit([(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]);
    let inward = 0;
    if (o.from) inward = Math.sign(n[0] * (o.from[0] - a[0]) + n[1] * (o.from[1] - a[1]) + n[2] * (o.from[2] - a[2]));
    else if (o.normal) inward = -Math.sign(n[0] * o.normal[0] + n[1] * o.normal[1] + n[2] * o.normal[2]);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]), zs = points.map(p => p[2]), m = .25;
    this.ops.push({ t: 3, pts: points, n, inward, mat, lo: [Math.min(...xs) - m, Math.min(...ys) - m, Math.min(...zs) - m], hi: [Math.max(...xs) + m, Math.max(...ys) + m, Math.max(...zs) + m] });
  }
  // a strip of thin tubes along an arc in the plane of e1 and e2
  arc(c, e1, e2, radius, from, to, mat, thick = .02, steps = 7) {
    let last = null;
    for (let k = 0; k <= steps; k++) {
      const a = from + (to - from) * k / steps, ca = Math.cos(a) * radius, sa = Math.sin(a) * radius, p = [c[0] + e1[0] * ca + e2[0] * sa, c[1] + e1[1] * ca + e2[1] * sa, c[2] + e1[2] * ca + e2[2] * sa];
      if (last) this.tube(last, p, thick, thick, mat);
      last = p;
    }
  }
  static unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
};
