/* The engine. Every object is a block of voxels, lit once (sun, sky, soft corners, its own shadow) and kept as flat slices. A frame
   draws the land, then everything standing on it, each as a pile of turned slices, so it looks like a toy model that turns with the
   camera. The land is cut into tiles that are painted only as you get near, with shadows baked into them. */
'use strict';
CP.Stack = (() => {
  const U = CP.U, TILT = .74, TAU = Math.PI * 2, TS = 64, STEP = 2, GRID = 128, MAX_SIDE = 640, { clamp, lerp } = CP;
  const pack = (r, g, b, a = 255) => (a << 24 | clamp(b | 0, 0, 255) << 16 | clamp(g | 0, 0, 255) << 8 | clamp(r | 0, 0, 255)) >>> 0;
  const GLOW = 0xFE, WINDOW = 0xFD, ROAD = 0xFC, FIRE = pack(255, 207, 134, GLOW), FIRE_RGB = [255, 207, 134];
  const mats = new Map();
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // pixels are put together here before they go on a picture: the same space every time, grown when one needs more, and cleared as it's
  // used. A new one each time was a hundred megabytes of throwaway memory arriving somewhere new, and the browser's clear-ups after it
  // showed as frames of 20 to 35 ms with nothing else in them (0.268v)
  let spare = new Uint32Array(1 << 16);
  const pixelsFor = n => { if (spare.length < n) spare = new Uint32Array(Math.max(n, spare.length * 2)); const px = spare.subarray(0, n); px.fill(0); return px; };
  // a picture that's done with: its memory goes, and with WebGL its copy on the graphics card can go too (be: the WebGL drawing, gl.js)
  const free = c => { if (!c) return; if (be) be.forget(c); c.width = c.height = 0; };
  // the 2D context a picture is made with. With WebGL, it's kept in ordinary memory (willReadFrequently), which copies to the graphics card
  // six to a hundred and fifty times quicker than the browser's own way of keeping it there already: a third of a millisecond a picture,
  // however small, and arriving somewhere new copied two hundred at once (0.268v)
  const SOFT = { willReadFrequently: true };
  const ctx2d = c => (be ? c.getContext('2d', SOFT) : c.getContext('2d'));

  /* ---------- a place to work ---------- */
  // building a block takes several big arrays. The same ones get used over and over, so there's nothing left for the browser to clear up. A very big block gets its own
  const KEEP = 1 << 21, spaces = [];
  const takeSpace = () => spaces.pop() || { vox: null, px: null, hidden: null, atlas: null, surf: new Int16Array(1 << 14), under: new Uint32Array(1 << 12) };
  const giveSpace = S => {
    for (const name of ['vox', 'px', 'hidden', 'atlas']) if (S[name] && S[name].length > KEEP) S[name] = null;
    if (spaces.length < 2) spaces.push(S);
  };
  const roomFor = (S, name, Kind, n) => {
    if (!S[name] || S[name].length < n) S[name] = new Kind(Math.ceil(n * 1.25));
    return S[name];
  };
  // building happens a little at a time, between frames. This runs a piece of it through to the end, for when it's needed right now
  const finish = it => { let r = it.next(); while (!r.done) r = it.next(); return r.value; };

  /* ---------- turning shapes into voxels ---------- */
  function fillShape(q, vox, Q, gx, gy, gz, w, d, h) {
    const plane = w * d, half = .5 / Q;
    const i0 = Math.max(0, Math.floor(q.lo[0] * Q) - gx - 1), i1 = Math.min(w - 1, Math.ceil(q.hi[0] * Q) - gx + 1), j0 = Math.max(0, Math.floor(q.lo[1] * Q) - gy - 1), j1 = Math.min(d - 1, Math.ceil(q.hi[1] * Q) - gy + 1), k0 = Math.max(0, Math.floor(q.lo[2] * Q) - gz - 1), k1 = Math.min(h - 1, Math.ceil(q.hi[2] * Q) - gz + 1);
    if (i0 > i1 || j0 > j1 || k0 > k1) return;
    const mat = q.mat;
    if (q.t === 0) {
      // a box is always at least one voxel thick, however thin the model made it
      const a = Math.round(q.lo[0] * Q) - gx, b = Math.max(a + 1, Math.round(q.hi[0] * Q) - gx), c = Math.round(q.lo[1] * Q) - gy, e = Math.max(c + 1, Math.round(q.hi[1] * Q) - gy), f = Math.round(q.lo[2] * Q) - gz, g = Math.max(f + 1, Math.round(q.hi[2] * Q) - gz);
      const a0 = Math.max(0, a), b0 = Math.min(w, b), c0 = Math.max(0, c), e0 = Math.min(d, e), f0 = Math.max(0, f), g0 = Math.min(h, g);
      for (let k = f0; k < g0; k++) for (let j = c0; j < e0; j++) { const row = k * plane + j * w; for (let i = a0; i < b0; i++) vox[row + i] = mat; }
    } else if (q.t === 1) {
      const ax = q.b[0] - q.a[0], ay = q.b[1] - q.a[1], az = q.b[2] - q.a[2], len2 = ax * ax + ay * ay + az * az || 1e-6, len = Math.sqrt(len2), a0 = q.a[0], a1 = q.a[1], a2 = q.a[2];
      for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = (gx + i + .5) / Q - a0, py = (gy + j + .5) / Q - a1, pz = (gz + k + .5) / Q - a2, raw = (px * ax + py * ay + pz * az) / len2, t = clamp(raw, 0, 1);
        if (Math.abs(raw - t) * len > half * 1.2) continue;
        const dx = px - ax * t, dy = py - ay * t, dz = pz - az * t, r = lerp(q.r0, q.r1, t) + half * .8;
        if (dx * dx + dy * dy + dz * dz <= r * r) vox[k * plane + j * w + i] = mat;
      }
    } else if (q.t === 2) {
      for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = ((gx + i + .5) / Q - q.c[0]) / q.s[0], dy = ((gy + j + .5) / Q - q.c[1]) / q.s[1], dz = ((gz + k + .5) / Q - q.c[2]) / q.s[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const r = q.lump ? q.r * (1 + q.lump * (CP.hash(Math.round(dx / l * 3) + q.seed, Math.round(dy / l * 3) + Math.round(dz / l * 3) * 7) - .5)) : q.r;
        if (l <= r + half * .7) vox[k * plane + j * w + i] = mat;
      }
    } else {
      // a flat face gets some thickness behind it, so turned slices don't see through a roof
      const n = q.n, pts = q.pts, p0 = pts[0], m = pts.length, inward = q.inward, behind = (inward ? 3.6 : 1) / Q, front = .7 / Q, nx = n[0], ny = n[1], nz = n[2], p0x = p0[0], p0y = p0[1], p0z = p0[2];
      const way = inward || 1, low = inward ? -front : -behind, slope = way * nx, level = Math.abs(slope) < 1e-9;
      for (let k = k0; k <= k1; k++) {
        const z = (gz + k + .5) / Q;
        for (let j = j0; j <= j1; j++) {
          // along a row the distance from the face changes steadily, so only the few voxels that could be close to it need looking at
          const y = (gy + j + .5) / Q, rest = (y - p0y) * ny + (z - p0z) * nz;
          let a = i0, b = i1;
          if (level) {
            const D = way * (((gx + i0 + .5) / Q - p0x) * nx + rest);
            if (D < low - 1e-6 || D > behind + 1e-6) continue;
          } else {
            const e0 = (low - way * rest) / slope + p0x, e1 = (behind - way * rest) / slope + p0x, from = e0 < e1 ? e0 : e1, to = e0 < e1 ? e1 : e0;
            a = Math.max(i0, Math.floor(from * Q - gx - .5) - 1);
            b = Math.min(i1, Math.ceil(to * Q - gx - .5) + 1);
          }
          for (let i = a; i <= b; i++) {
            const x = (gx + i + .5) / Q, dist = (x - p0x) * nx + (y - p0y) * ny + (z - p0z) * nz, into = inward ? dist * inward : Math.abs(dist), out = inward ? -dist * inward : 0;
            if (into > behind || out > front) continue;
            let inside = true, sign = 0;
            for (let e = 0; e < m && inside; e++) {
              const P0 = pts[e], P1 = pts[(e + 1) % m], ex = P1[0] - P0[0], ey = P1[1] - P0[1], ez = P1[2] - P0[2], fx = x - P0[0], fy = y - P0[1], fz = z - P0[2];
              const c = (ey * fz - ez * fy) * nx + (ez * fx - ex * fz) * ny + (ex * fy - ey * fx) * nz, s = Math.abs(c) < 1e-6 ? 0 : Math.sign(c);
              if (s && sign && s !== sign) inside = false;
              if (s) sign = s;
            }
            if (inside) vox[k * plane + j * w + i] = mat;
          }
        }
      }
    }
  }
  function* shapeSteps(ops, o, S) {
    const Q = o.scale || U, clip = o.clip, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const q of ops) for (let k = 0; k < 3; k++) { if (q.lo[k] < lo[k]) lo[k] = q.lo[k]; if (q.hi[k] > hi[k]) hi[k] = q.hi[k]; }
    if (clip) { lo[0] = Math.max(lo[0], clip[0]); lo[1] = Math.max(lo[1], clip[1]); hi[0] = Math.min(hi[0], clip[2]); hi[1] = Math.min(hi[1], clip[3]); }
    if (o.local) lo[2] = Math.max(lo[2], 0);
    const gx = Math.floor(lo[0] * Q) - 1, gy = Math.floor(lo[1] * Q) - 1, gz = Math.floor(lo[2] * Q), w = Math.ceil(hi[0] * Q) + 2 - gx, d = Math.ceil(hi[1] * Q) + 2 - gy, h = Math.ceil(hi[2] * Q) + 2 - gz, plane = w * d;
    if (w < 1 || d < 1 || h < 1 || w * d * h > 2.4e7) return null;
    let vox;
    if (S) { vox = roomFor(S, 'vox', Uint32Array, w * d * h).subarray(0, w * d * h); vox.fill(0); } else vox = new Uint32Array(w * d * h);
    for (const q of ops) { fillShape(q, vox, Q, gx, gy, gz, w, d, h); yield; }
    if (o.ground) {
      // what's below the ground is never seen, and would only poke out of the far side of a hill
      for (let j = 0; j < d; j++) {
        for (let i = 0; i < w; i++) {
          const top = Math.floor(o.ground((gx + i + .5) / U, (gy + j + .5) / U) * U) - 1 - gz;
          for (let k = 0; k < Math.min(h, top); k++) vox[k * plane + j * w + i] = 0;
        }
        if (!(j & 31)) yield;
      }
    }
    return { w, d, h, vox, gx, gy, gz, soft: !!o.soft, views: [], surf: null };
  }

  /* ---------- lighting a block once ---------- */
  const CORNERS = [[0, 0, 2], [0, 0, 4], [2, 0, 2], [-2, 0, 2], [0, 2, 2], [0, -2, 2], [3, 3, 3], [-3, 3, 3], [3, -3, 3], [-3, -3, 3], [3, 0, 0], [-3, 0, 0], [0, 3, 0], [0, -3, 0], [2, 2, 0], [-2, 2, 0], [2, -2, 0], [-2, -2, 0], [1, 0, 3], [-1, 0, 3], [0, 1, 3], [0, -1, 3]];
  const SOFT_LOOK = { sun: [.5, .46, .36], sky: [.66, .7, .78], index: 0 };
  // what each way a voxel can face means in a given light, worked out once, so that lighting a block is mostly looking things up. Facing: 27 ways, as each of x, y, z is -1, 0 or 1
  const LIGHTS = new Map();
  function lightTable(key, lx, ly, lz) {
    let T = LIGHTS.get(key);
    if (T) return T;
    T = [];
    for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const l = Math.hypot(a, b, c) || 1, nx = a / l, ny = b / l, nz = c / l, rx = [], ry = [], rz = [], cx = [], cy = [], cz = [];
      let ax = 1e9, ay = 0, az = 0;
      // the steps of a ray towards the sun
      for (let t = 1; t < 42; t += 1.6) {
        const qx = Math.round(nx * 1.8 + lx * t), qy = Math.round(ny * 1.8 + ly * t), qz = Math.round(nz * 1.8 + lz * t);
        if (qx === ax && qy === ay && qz === az) continue;
        ax = qx; ay = qy; az = qz;
        rx.push(qx); ry.push(qy); rz.push(qz);
      }
      // the neighbours that make a corner darker
      for (let k = 0; k < 22; k++) { const q = CORNERS[k]; if (q[0] * nx + q[1] * ny + q[2] * nz > 0) { cx.push(q[0]); cy.push(q[1]); cz.push(q[2]); } }
      T.push({ nz, flat: 1 - Math.abs(nz), face: nx * lx + ny * ly + nz * lz, rx: Int16Array.from(rx), ry: Int16Array.from(ry), rz: Int16Array.from(rz), cx: Int16Array.from(cx), cy: Int16Array.from(cy), cz: Int16Array.from(cz), tried: cx.length });
    }
    LIGHTS.set(key, T);
    return T;
  }
  // lights close together count as one, for what they throw on the ground
  const gather = (list2, x, y, z, E, W, F, B, r0, g0, b0) => {
    const k = (x >> 3) + (y >> 3) * 64 + (z >> 3) * 4096;
    let q = list2.get(k);
    if (!q) { q = { x: 0, y: 0, z: 0, nx: 0, ny: 0, n: 0, r: 0, g: 0, b: 0 }; list2.set(k, q); }
    q.x += x; q.y += y; q.z += z; q.n++; q.r += r0; q.g += g0; q.b += b0;
    q.nx += (E ? 0 : 1) - (W ? 0 : 1); q.ny += (F ? 0 : 1) - (B ? 0 : 1);
  };
  const c8 = v => (v = v | 0) < 0 ? 0 : v > 255 ? 255 : v;
  // rows y0 to y1 of slice z
  function lightRows(C, z, y0, y1) {
    const w = C.w, d = C.d, h = C.h, plane = C.plane, vox = C.vox, px = C.px, hidden = C.hidden, T = C.T, offs = C.offs, soft = C.soft, sky0 = C.sky[0], sky1 = C.sky[1], sky2 = C.sky[2], sun0 = C.sun[0], sun1 = C.sun[1], sun2 = C.sun[2], low = .84 + .16 * Math.min(1, z / 7), up0 = Math.max(0, 1 - z / 22);
    let nh = C.nh, ns = C.ns, nu = C.nu, surf = C.surf, under = C.under, sx0 = C.x0[z], sx1 = C.x1[z], sy0 = C.y0[z], sy1 = C.y1[z];
    const clear = z + 4 < h;
    for (let y = y0; y < y1; y++) {
      let i = z * plane + y * w, first = -1, last = -1;
      for (let x = 0; x < w; x++, i++) {
        const v = vox[i];
        if (v === 0) continue;
        if (first < 0) first = x;
        last = x;
        const E = x + 1 < w ? vox[i + 1] : 0, W = x > 0 ? vox[i - 1] : 0, F = y + 1 < d ? vox[i + w] : 0, B = y > 0 ? vox[i - w] : 0, Up = z + 1 < h ? vox[i + plane] : 0, D = z === 0 ? 1 : vox[i - plane];
        const open = E === 0 || W === 0 || F === 0 || B === 0 || Up === 0 || D === 0;
        if (open && surf) {
          if (ns + 3 > surf.length) { const more = new Int16Array(surf.length * 2); more.set(surf); surf = C.surf = more; }
          surf[ns++] = x; surf[ns++] = y; surf[ns++] = z;
        }
        const a = v >>> 24;
        // a lamp shines all the time
        if (a === GLOW) {
          px[i] = (v | 0xFF000000) >>> 0;
          gather(C.glows, x, y, z, E, W, F, B, v & 255, v >> 8 & 255, v >> 16 & 255);
          continue;
        }
        if (!open) { hidden[nh++] = i; continue; }
        // the top of a road bridge is the road itself, its colour and markings just as they are on the land at this very spot, so it carries
        // on over the water with no seam between the pieces of deck. The paint says which road
        if (a === ROAD) {
          const at = y * w + x, rc = C.rc || (C.rc = new Uint32Array(plane));
          px[i] = rc[at] || (rc[at] = CP.Look.deckPixel(C.gx + x, C.gy + y, v & 0xffff));
          continue;
        }
        const r0 = v & 255, g0 = v >> 8 & 255, b0 = v >> 16 & 255;
        // a window is only glass by day. Most of them, not all, have somebody home in the evening, and they're lit apart from this
        if (a === WINDOW && !soft && CP.hash(C.gx + (x >> 3) * 8, C.gy + (y >> 3) * 8 + (z >> 3) * 31) < .74) {
          C.litPx.push(i);
          C.litZ[z] = 1;
          gather(C.panes, x, y, z, E, W, F, B, r0, g0, b0);
        }
        let way = (E === 0 ? 2 : 1) - (W === 0 ? 1 : 0) + ((F === 0 ? 2 : 1) - (B === 0 ? 1 : 0)) * 3 + ((Up === 0 ? 2 : 1) - (D === 0 ? 1 : 0)) * 9, face = null;
        // a wall at a slant to the grid is a staircase of voxels, and each step faced its own way, so the wall came out in thin stripes that
        // crawled as the camera turned. A voxel in a wall, not at its top or foot, now faces the way the wall does, from the voxels round it,
        // and the sun lights it by that (prompt 19). Something thin, a fence or a pole, is left as it was
        if (!soft && Up !== 0 && D !== 0 && (E === 0 || W === 0 || F === 0 || B === 0) && x >= 2 && y >= 2 && x < w - 2 && y < d - 2) {
          let sx = 0, sy = 0;
          for (let b = -2; b <= 2; b++) { const row = i + b * w; for (let a = -2; a <= 2; a++) if (vox[row + a] !== 0) { sx -= a; sy -= b; } }
          const s = Math.hypot(sx, sy);
          if (s >= 6) { const fx = sx / s, fy = sy / s; way = (fx > .38 ? 2 : fx < -.38 ? 0 : 1) + (fy > .38 ? 2 : fy < -.38 ? 0 : 1) * 3 + 9; face = fx * C.ld[0] + fy * C.ld[1]; }
        }
        const e = T[way], nz = e.nz, sunward = face === null ? e.face : face;
        let lit = sunward > 0 ? sunward : 0;
        if (lit > 0 && !soft) {
          const rx = e.rx, ry = e.ry, rz = e.rz;
          for (let t = 0, n = rx.length; t < n; t++) {
            const qx = x + rx[t], qy = y + ry[t], qz = z + rz[t];
            if (qz >= h || qx < 0 || qy < 0 || qx >= w || qy >= d) break;
            if (qz >= 0 && vox[qz * plane + qy * w + qx] !== 0) { lit *= .16; break; }
          }
        }
        let shut = 0;
        // and on such a wall the corners' shade is left out: a flat wall has none, and on a staircase of voxels each step got its own
        const tried = face === null ? e.tried : 0;
        if (clear && x >= 3 && y >= 3 && x < w - 3 && y < d - 3) {
          let off = offs[way];
          if (!off) { off = offs[way] = new Int32Array(e.tried); for (let k = 0; k < e.tried; k++) off[k] = e.cx[k] + e.cy[k] * w + e.cz[k] * plane; }
          for (let k = 0; k < tried; k++) if (vox[i + off[k]] !== 0) shut++;
        } else {
          const cx = e.cx, cy = e.cy, cz = e.cz;
          for (let k = 0; k < tried; k++) {
            const ax = x + cx[k], ay = y + cy[k], az = z + cz[k];
            if (ax >= 0 && ay >= 0 && ax < w && ay < d && az < h && vox[az * plane + ay * w + ax] !== 0) shut++;
          }
        }
        const corner = (tried ? 1 - shut / tried * .62 : 1) * low, sky = (.9 + .1 * nz) * corner, rim = Up === 0 && (E === 0 || W === 0 || F === 0 || B === 0) ? 1.06 : 1, up = up0 * e.flat * corner;
        const shaded = (255 << 24 | c8(b0 * (Math.round((sky2 * sky + sun2 * lit + up * .07) * rim * 13) / 13)) << 16 | c8(g0 * (Math.round((sky1 * sky + sun1 * lit + up * .12) * rim * 13) / 13)) << 8 | c8(r0 * (Math.round((sky0 * sky + sun0 * lit + up * .16) * rim * 13) / 13))) >>> 0;
        if (nz < 0) {
          if (nu + 2 > under.length) { const more = new Uint32Array(under.length * 2); more.set(under); under = C.under = more; }
          under[nu++] = i; under[nu++] = shaded;
        } else px[i] = shaded;
      }
      if (first >= 0) {
        C.used[z] = 1;
        if (first < sx0) sx0 = first;
        if (last > sx1) sx1 = last;
        if (y < sy0) sy0 = y;
        if (y > sy1) sy1 = y;
      }
    }
    C.nh = nh; C.ns = ns; C.nu = nu;
    C.x0[z] = sx0; C.x1[z] = sx1; C.y0[z] = sy0; C.y1[z] = sy1;
  }
  // inner voxels take the colour of the nearest visible one of the same paint, so a gap in a turned slice never shows a dark line, and a dark beam can't spread through a whole roof
  // Of those, the brightest (prompt 19): inside a wall, that's its lit outside, not its dark inside. On a wall at a slant to the grid, a voxel
  // inside shows at every step of the staircase, and taking the inside's colour drew a thin dark stripe down the wall at each one
  const glowOf = c => (c & 255) + (c >> 8 & 255) + (c >> 16 & 255);
  function fillInner(px, vox, hidden, w, from, to, step) {
    for (let n = from; n !== to; n += step) {
      const o = hidden[n];
      if (px[o] !== 0) continue;
      const v = vox[o];
      let best = 0, most = -1, c;
      if ((c = px[o + 1]) !== 0 && vox[o + 1] === v && glowOf(c) > most) { best = c; most = glowOf(c); }
      if ((c = px[o - 1]) !== 0 && vox[o - 1] === v && glowOf(c) > most) { best = c; most = glowOf(c); }
      if ((c = px[o + w]) !== 0 && vox[o + w] === v && glowOf(c) > most) { best = c; most = glowOf(c); }
      if ((c = px[o - w]) !== 0 && vox[o - w] === v && glowOf(c) > most) { best = c; most = glowOf(c); }
      if (best !== 0) px[o] = best;
    }
  }
  // turn: which of eight turns the block stands at, as the sun stays fixed in the world while the block is turned
  function* bakeSteps(des, turn, look, S) {
    const key = des.soft ? 0 : turn + look.index * 8;
    if (des.views[key]) return des.views[key];
    const L = des.soft ? SOFT_LOOK : look, { w, d, h, vox } = des, plane = w * d, cells = plane * h, yaw = turn * TAU / 8, c = Math.cos(-yaw), s = Math.sin(-yaw);
    const lx = des.soft ? .2 : look.dir[0] * c - look.dir[1] * s, ly = des.soft ? .2 : look.dir[0] * s + look.dir[1] * c, lz = des.soft ? .96 : look.dir[2];
    const px = roomFor(S, 'px', Uint32Array, cells), hidden = roomFor(S, 'hidden', Int32Array, cells);
    px.fill(0, 0, cells);
    const C = { w, d, h, plane, vox, px, hidden, nh: 0, ns: 0, nu: 0, surf: des.surf ? null : S.surf, under: S.under, T: lightTable(des.soft ? -1 : key, lx, ly, lz), ld: [lx, ly, lz], offs: new Array(27), soft: des.soft, gx: des.gx, gy: des.gy, sky: L.sky, sun: L.sun, used: new Uint8Array(h), litZ: new Uint8Array(h), litPx: [], glows: new Map(), panes: new Map(), x0: new Int16Array(h).fill(32767), x1: new Int16Array(h).fill(-1), y0: new Int16Array(h).fill(32767), y1: new Int16Array(h).fill(-1) };
    for (let z = 0; z < h; z++) for (let y = 0; y < d; y += 16) {
      lightRows(C, z, y, Math.min(d, y + 16));
      yield;
    }
    if (C.surf) S.surf = C.surf;
    S.under = C.under;
    const { nh, nu, under, used } = C, RUN = 1 << 16;
    for (let n = 0; n < nh; n += RUN) { fillInner(px, vox, hidden, w, n, Math.min(nh, n + RUN), 1); yield; }
    for (let n = nh - 1; n >= 0; n -= RUN) { fillInner(px, vox, hidden, w, n, Math.max(-1, n - RUN), -1); yield; }
    const in0 = L.sky[0] * .9 + L.sun[0] * .4, in1 = L.sky[1] * .9 + L.sun[1] * .4, in2 = L.sky[2] * .9 + L.sun[2] * .4;
    for (let n = 0; n < nh; n++) { const o = hidden[n]; if (px[o] === 0) { const v = vox[o]; px[o] = pack((v & 255) * in0, (v >> 8 & 255) * in1, (v >> 16 & 255) * in2); } }
    for (let n = 0; n < nu; n += 2) px[under[n]] = under[n + 1];
    yield;
    // the slices go on one picture, each cut down to what's in it, with a clear edge round it. A turned slice would have its outer edge softened, and this way that edge is empty
    const ax = new Int16Array(h), ay = new Int16Array(h), bw = new Int16Array(h), bh = new Int16Array(h), bx = new Int16Array(h), by = new Int16Array(h);
    let area = 0, widest = 1;
    for (let z = 0; z < h; z++) {
      if (!used[z]) continue;
      bw[z] = C.x1[z] - C.x0[z] + 3; bh[z] = C.y1[z] - C.y0[z] + 3; bx[z] = C.x0[z] - 1; by[z] = C.y0[z] - 1;
      area += bw[z] * bh[z];
      if (bw[z] > widest) widest = bw[z];
    }
    const aw = Math.max(widest, Math.ceil(Math.sqrt(area) * 1.1));
    let cx = 0, cy = 0, row = 0;
    for (let z = 0; z < h; z++) {
      if (!used[z]) continue;
      if (cx + bw[z] > aw) { cx = 0; cy += row; row = 0; }
      ax[z] = cx; ay[z] = cy;
      cx += bw[z];
      if (bh[z] > row) row = bh[z];
    }
    const ah = Math.max(1, cy + row), out = roomFor(S, 'atlas', Uint32Array, aw * ah);
    out.fill(0, 0, aw * ah);
    for (let z = 0; z < h; z++) {
      if (!used[z]) continue;
      const n = bw[z] - 2;
      for (let v = 1; v < bh[z] - 1; v++) {
        const to = (ay[z] + v) * aw + ax[z] + 1, from = z * plane + (by[z] + v) * w + bx[z] + 1;
        for (let u = 0; u < n; u++) out[to + u] = px[from + u];
      }
      if (!(z & 7)) yield;
    }
    let litPx = null;
    if (C.litPx.length) {
      litPx = new Int32Array(C.litPx.length);
      C.litPx.forEach((i, n) => { const z = Math.floor(i / plane), rest = i - z * plane, y = Math.floor(rest / w), x = rest - y * w; litPx[n] = (ay[z] + y - by[z]) * aw + ax[z] + x - bx[z]; });
    }
    if (C.surf) des.surf = C.surf.slice(0, C.ns);
    const atlas = newCanvas(aw, ah);
    ctx2d(atlas).putImageData(new ImageData(new Uint8ClampedArray(out.buffer, 0, aw * ah * 4), aw, ah), 0, 0);
    const spotsOf = list2 => [...list2.values()].map(q => ({ x: q.x / q.n, y: q.y / q.n, z: q.z / q.n, nx: Math.sign(q.nx), ny: Math.sign(q.ny), c: [q.r / q.n, q.g / q.n, q.b / q.n] }));
    return des.views[key] = { w, d, h, atlas, used, size: aw * ah, spots: spotsOf(C.glows), panes: [...C.panes.values()].map(q => ({ x: q.x / q.n, y: q.y / q.n, z: q.z / q.n, nx: Math.sign(q.nx), ny: Math.sign(q.ny), c: FIRE_RGB })), lit: null, litPx, litZ: C.litZ, ax, ay, bw, bh, bx, by, dx: des.gx, dy: des.gy, oz: des.gz, sil: null, des };
  }
  // for the frame meter (?test, src/meter.js): how long this frame has spent making pictures in the middle of drawing, and how many. A picture
  // made inside another one (a dark one needs its lit panes first) is counted once, in the outer one's time. It costs next to nothing, so it's always kept
  let picMs = 0, picN = 0;
  const picTook = (t, before) => { picMs = before + performance.now() - t; picN++; };
  function bake(des, turn, look) {
    const known = des.views[des.soft ? 0 : turn + look.index * 8];
    if (known) return known;
    const t = performance.now(), before = picMs, S = takeSpace(), m = finish(bakeSteps(des, turn, look, S));
    giveSpace(S);
    picTook(t, before);
    return m;
  }
  // the windows of a block with their lights on, in the same layout as its slices: only the lit panes, to go over the block while it's
  // getting dark or getting light. Only made then. A block has this or its dark picture, never both
  function litAtlas(m) {
    const t = performance.now(), before = picMs, aw = m.atlas.width, ah = m.atlas.height, px = pixelsFor(aw * ah), on = (FIRE | 0xFF000000) >>> 0;
    for (const at0 of m.litPx) px[at0] = on;
    const c = newCanvas(aw, ah);
    ctx2d(c).putImageData(new ImageData(new Uint8ClampedArray(px.buffer, 0, aw * ah * 4), aw, ah), 0, 0);
    if (m.dark) { free(m.dark); m.dark = null; } else if (m.block) atlasUsed += m.size;
    picTook(t, before);
    return m.lit = c;
  }
  /* A block after dark: its own pictures with the lit panes already on them, in the same layout. Once the lights are fully on, each slice
     with a window in it is drawn once, from this, where it used to be drawn twice, the block and then its panes: a third as many pictures
     again, all through the city (0.252v). It's made from the panes, which aren't needed again till it starts to get light */
  function darkAtlas(m) {
    const t = performance.now(), before = picMs, n = picN, panes = m.lit || litAtlas(m), c = newCanvas(m.atlas.width, m.atlas.height), x = ctx2d(c);
    x.drawImage(m.atlas, 0, 0);
    x.drawImage(panes, 0, 0);
    free(panes);
    m.lit = null;
    picN = n;
    picTook(t, before);
    return m.dark = c;
  }
  // the shape seen from above, for the shadows of things that move
  function silhouette(m) {
    if (m.sil) return m.sil;
    const { w, d, h, vox } = m.des, c = newCanvas(w, d), g2 = ctx2d(c), im = g2.createImageData(w, d), plane = w * d;
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) for (let z = 0; z < h; z++) if (vox[z * plane + y * w + x]) { im.data[(y * w + x) * 4 + 3] = 255; break; }
    g2.putImageData(im, 0, 0);
    return m.sil = c;
  }

  /* ---------- what's on the map ---------- */
  let GW = 0, GH = 0, grid = [], tiles = [], TW = 0, TH = 0;
  const dynamicSets = [], posed = [], particles = [];
  let hero = null, frameNo = 0;
  const gridAdd = o => { const i = clamp(Math.floor(o.px / GRID), 0, GW - 1), j = clamp(Math.floor(o.py / GRID), 0, GH - 1), k = j * GW + i; (grid[k] = grid[k] || []).push(o); };
  function meshDesign(mesh, hint, soft) {
    if (mesh.des) return mesh.des;
    mesh.hint = hint;
    mesh.des = finish(shapeSteps(mesh.ops, { scale: U * hint, local: true, soft }, null));
    return mesh.des;
  }
  // everything in fixed places on the map, as a big list of shapes: shapes that touch become one object, and big ones are cut up
  function addStatic(allOps) {
    const parent = allOps.map((_, k) => k), find = k => { while (parent[k] !== k) { parent[k] = parent[parent[k]]; k = parent[k]; } return k; };
    const cells = new Map(), CELL = 1, M = .01;
    allOps.forEach((q, n) => {
      const x0 = Math.floor(q.lo[0] - M), x1 = Math.floor(q.hi[0] + M), y0 = Math.floor(q.lo[1] - M), y1 = Math.floor(q.hi[1] + M);
      if ((x1 - x0) * (y1 - y0) > 400) return;
      for (let y = y0; y <= y1; y += CELL) for (let x = x0; x <= x1; x += CELL) {
        const key = y * 4096 + x, list = cells.get(key);
        if (!list) { cells.set(key, [n]); continue; }
        for (const other of list) {
          const o = allOps[other];
          if (q.tag !== o.tag || !q.flat !== !o.flat) continue;
          if (q.lo[0] - M <= o.hi[0] && q.hi[0] + M >= o.lo[0] && q.lo[1] - M <= o.hi[1] && q.hi[1] + M >= o.lo[1] && q.lo[2] - M <= o.hi[2] && q.hi[2] + M >= o.lo[2]) parent[find(n)] = find(other);
        }
        list.push(n);
      }
    });
    const groups = new Map();
    allOps.forEach((q, n) => { const r = find(n); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(q); });
    const SPLIT = 10, made = [];
    const place = (ops, clip) => {
      const lo = [1e9, 1e9], hi = [-1e9, -1e9];
      for (const q of ops) for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], q.lo[k]); hi[k] = Math.max(hi[k], q.hi[k]); }
      if (clip) { lo[0] = Math.max(lo[0], clip[0]); lo[1] = Math.max(lo[1], clip[1]); hi[0] = Math.min(hi[0], clip[2]); hi[1] = Math.min(hi[1], clip[3]); }
      const cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2, o = { kind: 0, flat: !!ops[0].flat, deck: !!ops[0].deck, top: ops[0].deck ? (Math.max(...ops.map(q => q.hi[2])) - .25) * U : 0, low: Math.min(...ops.map(q => q.lo[2])) * U, spine: ops[0].deck ? (ops.find(q => q.spine) || {}).spine : null, ops, clip, px: cx * U, py: cy * U, base: Math.max(0, CP.Land.groundAt(cx, cy)) * U, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1]) / 2 * U, look: CP.Look.at(cx, cy), model: null, fade: 1, hx: (hi[0] - lo[0]) / 2 * U, hy: (hi[1] - lo[1]) / 2 * U };
      gridAdd(o);
      made.push(o);
    };
    for (const ops of groups.values()) {
      const lo = [1e9, 1e9], hi = [-1e9, -1e9];
      for (const q of ops) for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], q.lo[k]); hi[k] = Math.max(hi[k], q.hi[k]); }
      if (hi[0] - lo[0] <= SPLIT && hi[1] - lo[1] <= SPLIT) { place(ops, null); continue; }
      const buckets = new Map();
      for (const q of ops) {
        for (let y = Math.floor(q.lo[1] / SPLIT); y <= Math.floor(q.hi[1] / SPLIT); y++) for (let x = Math.floor(q.lo[0] / SPLIT); x <= Math.floor(q.hi[0] / SPLIT); x++) {
          const key = y * 4096 + x;
          if (!buckets.has(key)) buckets.set(key, { ops: [], clip: [x * SPLIT, y * SPLIT, (x + 1) * SPLIT, (y + 1) * SPLIT] });
          buckets.get(key).ops.push(q);
        }
      }
      for (const b of buckets.values()) place(b.ops, b.clip);
    }
    return made;
  }
  /* ---------- building things, a little at a time ---------- */
  // one thing at a time, so the frame never waits long. What has been built is thrown away when it's far off and memory is short, as it can always be built again
  let job = null, atlasUsed = 0, baked = [];
  function* blockSteps(o) {
    const S = takeSpace(), des = yield* shapeSteps(o.ops, { clip: o.clip, ground: CP.Land.groundAt }, S);
    if (!des) { giveSpace(S); o.dead = true; return; }
    const m = yield* bakeSteps(des, 0, o.look, S);
    if (!o.shades && !o.noShadow) blockShades(o, des);
    des.vox = null; des.surf = null;
    giveSpace(S);
    m.block = true;
    atlasUsed += m.size;
    baked.push(o);
    o.seen = frameNo;
    o.model = m;
    // what's just come stacks itself up from now, not from when it was asked for
    if (o.growAt !== undefined) o.growAt = api.now;
  }
  function* copySteps(o) {
    const des = meshDesign(o.mesh, o.size, false);
    if (!des) { o.dead = true; return; }
    o.scale = o.size / o.mesh.hint;
    const S = takeSpace();
    o.model = yield* bakeSteps(des, o.turn, o.look, S);
    giveSpace(S);
  }
  const stepsFor = o => o.kind === 0 ? blockSteps(o) : copySteps(o);
  // a copy of something that's already been made at this angle is there for the taking
  function viewReady(o) {
    const des = o.mesh.des, m = des && des.views[des.soft ? 0 : o.turn + o.look.index * 8];
    if (!m) return false;
    o.scale = o.size / o.mesh.hint;
    o.model = m;
    return true;
  }
  // false once the time is up
  function advance(until) {
    for (;;) {
      if (job.it.next().done) { job = null; return true; }
      if (performance.now() > until) return false;
    }
  }
  function bakeOne(o, until) {
    if (o.model || o.dead || (o.kind === 1 && viewReady(o))) return true;
    // the one already under way is carried on, not started again (building ahead asked for the same one each frame, and never got past it)
    if (job && job.o === o) return advance(until) && performance.now() < until;
    job = { o, it: stepsFor(o) };
    return advance(until) && performance.now() < until;
  }
  // needed right now
  function readyNow(o) {
    if (o.model || o.dead || (o.kind === 1 && viewReady(o))) return;
    if (job && job.o === o) { finish(job.it); job = null; } else finish(stepsFor(o));
  }
  function drop(o) {
    const m = o.model;
    atlasUsed -= m.size * (m.lit || m.dark ? 2 : 1);
    free(m.atlas);
    free(m.lit);
    free(m.dark);
    free(m.sil);
    m.lit = m.dark = m.sil = null;
    o.model = null;
  }
  // what's furthest away goes first. Nothing on the screen goes
  function evict(cx, cy, limit) {
    const here = [], far = [];
    for (const o of baked) if (o.model) (o.seen === frameNo ? here : far).push(o);
    far.forEach(o => { o.away = (o.px - cx) * (o.px - cx) + (o.py - cy) * (o.py - cy); });
    far.sort((p, q) => q.away - p.away);
    let n = 0;
    while (n < far.length && atlasUsed > limit * .8) drop(far[n++]);
    baked = here.concat(far.slice(n));
  }

  /* ---------- what the land hides ---------- */
  // The land goes down first and everything else on top of it, so anything behind a rise has to be told it can't be seen. Walk from a place towards
  // the camera: land at height h, a distance t closer, hides everything here lower than h - t * TILT. That height, in map pixels, is what this works out
  function hiddenBelow(px, py, sn, cs, far = 200, step = 8) {
    const ground = CP.Land.groundAt;
    let top = -1e4;
    for (let t = 0; t <= far; t += step) {
      const h = ground((px + sn * t) / U, (py + cs * t) / U) * U - t * TILT;
      if (h > top) top = h;
    }
    return top;
  }
  // the same for what stands still, worked out once for each way the camera can face. Something big is only hidden as far as all of it is
  const FACINGS = 24, NOT_YET = -32768, CORNERS4 = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  function hiddenFor(o, facing) {
    const list = o.hides || (o.hides = new Int16Array(FACINGS).fill(NOT_YET));
    if (list[facing] !== NOT_YET) return list[facing];
    const a = facing / FACINGS * TAU, sn = Math.sin(a), cs = Math.cos(a);
    let low = hiddenBelow(o.px, o.py, sn, cs);
    if (o.kind === 0) for (const [p, q] of CORNERS4) low = Math.min(low, hiddenBelow(o.px + p * o.hx, o.py + q * o.hy, sn, cs));
    return list[facing] = Math.round(low);
  }
  const HIDE_SLACK = 4;

  /* ---------- the land, tile by tile ---------- */
  // EDGE: how many cells of each neighbour a tile also paints. A level is STEP (2) pixels above the last, but one row of cells covers only
  // TILT (0.74) of a pixel of a cliff face, so a face needs three rows of the cliff top behind it to have no gaps. Inside a tile that's
  // always so; at a tile's edge, with one row borrowed, the sea showed through in thin blue lines along cliff tops whenever the camera
  // was square to the map (0.255v)
  const EDGE = 3, N = TS + 2 * EDGE, PITCH = N + 1, cellZ = new Int16Array(N * N), cellTop = new Uint32Array(N * N), cellSide = new Uint32Array(N * N), cellDark = new Uint8Array(N * N), cellWet = new Uint8Array(N * N);
  const out = { z: 0, top: 0, side: 0, wet: 0 };
  // the shadow something throws on the ground: for each row of the map, the runs of cells it covers. That's all a tile needs, and it's far smaller than the block that made it
  let shadeRoom = new Uint8Array(1 << 16), shadeX = new Int32Array(1 << 12), shadeY = new Int32Array(1 << 12);
  const shadeSize = n => { if (shadeX.length < n) { shadeX = new Int32Array(n * 1.5 | 0); shadeY = new Int32Array(n * 1.5 | 0); } };
  function shadeFrom(count) {
    if (!count) return null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let n = 0; n < count; n++) { const x = shadeX[n], y = shadeY[n]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 2, h = y1 - y0 + 2, size = w * h;
    if (shadeRoom.length < size) shadeRoom = new Uint8Array(size * 1.5 | 0); else shadeRoom.fill(0, 0, size);
    for (let n = 0; n < count; n++) { const c = (shadeY[n] - y0) * w + shadeX[n] - x0; shadeRoom[c] = shadeRoom[c + 1] = shadeRoom[c + w] = shadeRoom[c + w + 1] = 1; }
    const start = new Int32Array(h + 1), runs = [];
    for (let y = 0, c = 0; y < h; y++) {
      start[y] = runs.length;
      for (let x = 0; x < w; x++, c++) {
        if (!shadeRoom[c]) continue;
        const a = x;
        while (x + 1 < w && shadeRoom[c + 1]) { x++; c++; }
        runs.push(a, x + 1);
      }
    }
    start[h] = runs.length;
    return { x: x0, y: y0, h, start, runs: Int16Array.from(runs) };
  }
  function shadeOfBlock(o, des, look) {
    const surf = des.surf, count = surf.length / 3, gx = des.gx, gy = des.gy, gz = des.gz, base = o.base, sxk = look.sx, syk = look.sy;
    shadeSize(count);
    let c = 0;
    for (let n = 0; n < count * 3; n += 3) {
      // a bridge's deck throws a shadow only where it's up off the land, or it would draw a dark line across the road where it comes down
      // onto the bank
      if (o.deck && gz + surf[n + 2] - CP.Land.groundAt((gx + surf[n] + .5) / U, (gy + surf[n + 1] + .5) / U) * U < 4) continue;
      const dz = Math.max(0, gz + surf[n + 2] - base);
      shadeX[c] = Math.floor(gx + surf[n] + dz * sxk);
      shadeY[c] = Math.floor(gy + surf[n + 1] + dz * syk);
      c++;
    }
    return shadeFrom(c);
  }
  // one for each kind of light on the tiles it can reach, as the block itself won't be kept
  function blockShades(o, des) {
    const list = o.shades = [], reach = o.r + N + 90;
    if (!des.surf || !des.surf.length) return;
    for (let j = Math.floor((o.py - reach) / TS); j <= Math.ceil((o.py + reach) / TS); j++) for (let i = Math.floor((o.px - reach) / TS); i <= Math.ceil((o.px + reach) / TS); i++) {
      const L = CP.Look.lookAtPixel(i * TS + TS / 2, j * TS + TS / 2);
      if (!list[L.index]) list[L.index] = shadeOfBlock(o, des, L);
    }
  }
  function shadeOfCopy(o, look) {
    const list = o.shades || (o.shades = []);
    if (list[look.index] !== undefined) return list[look.index];
    const des = o.mesh.des, surf = des.surf, count = surf.length / 3, ca = Math.cos(o.turn * TAU / 8), sa = Math.sin(o.turn * TAU / 8), k = o.size / o.mesh.hint, gx = des.gx, gy = des.gy, gz = des.gz, sxk = look.sx, syk = look.sy;
    shadeSize(count);
    for (let n = 0, c = 0; c < count; n += 3, c++) {
      const mx = (gx + surf[n]) * k, my = (gy + surf[n + 1]) * k, dz = (gz + surf[n + 2]) * k;
      shadeX[c] = Math.floor(o.px + mx * ca - my * sa + dz * sxk);
      shadeY[c] = Math.floor(o.py + mx * sa + my * ca + dz * syk);
    }
    return list[look.index] = shadeFrom(count);
  }
  const shadeReady = o => o.kind === 0 ? !!o.shades : !!(o.mesh.des && o.mesh.des.surf);
  function pressShade(q, x0, y0) {
    const v0 = Math.max(0, q.y - y0), v1 = Math.min(N - 1, q.y + q.h - 1 - y0), off = q.x - x0, start = q.start, runs = q.runs;
    for (let v = v0; v <= v1; v++) {
      const row = v + y0 - q.y, at = v * N;
      for (let s = start[row], e = start[row + 1]; s < e; s += 2) {
        const a = runs[s] + off, b = runs[s + 1] + off;
        for (let u = a < 0 ? 0 : a, to = b > N ? N : b; u < to; u++) cellDark[at + u] = 1;
      }
    }
  }
  // now: wait for whatever isn't ready. Otherwise it's left out, and false comes back, so that the tile can be painted again later
  function shadowsOn(t, look, now) {
    cellDark.fill(0);
    let whole = true;
    const x0 = t.i * TS - EDGE, y0 = t.j * TS - EDGE, reach = 90;
    const ci0 = Math.max(0, Math.floor((x0 - reach - 80) / GRID)), ci1 = Math.min(GW - 1, Math.floor((x0 + N + reach + 80) / GRID)), cj0 = Math.max(0, Math.floor((y0 - reach - 80) / GRID)), cj1 = Math.min(GH - 1, Math.floor((y0 + N + reach + 80) / GRID));
    for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
      const list = grid[cj * GW + ci];
      if (!list) continue;
      for (const o of list) {
        if (o.noShadow || o.dead) continue;
        if (Math.abs(o.px - (x0 + N / 2)) > o.r + N + reach || Math.abs(o.py - (y0 + N / 2)) > o.r + N + reach) continue;
        if (!shadeReady(o)) {
          if (!now) { whole = false; continue; }
          readyNow(o);
          if (o.dead || !shadeReady(o)) continue;
        }
        const q = o.kind === 0 ? o.shades[look.index] : shadeOfCopy(o, look);
        if (q) pressShade(q, x0, y0);
      }
    }
    return whole;
  }
  // something that throws a shadow on this tile and isn't ready yet
  function casterWaiting(t) {
    const x0 = t.i * TS - EDGE, y0 = t.j * TS - EDGE, reach = 90;
    const ci0 = Math.max(0, Math.floor((x0 - reach - 80) / GRID)), ci1 = Math.min(GW - 1, Math.floor((x0 + N + reach + 80) / GRID)), cj0 = Math.max(0, Math.floor((y0 - reach - 80) / GRID)), cj1 = Math.min(GH - 1, Math.floor((y0 + N + reach + 80) / GRID));
    for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
      const list = grid[cj * GW + ci];
      if (!list) continue;
      for (const o of list) {
        if (o.noShadow || o.dead || shadeReady(o)) continue;
        if (Math.abs(o.px - (x0 + N / 2)) > o.r + N + reach || Math.abs(o.py - (y0 + N / 2)) > o.r + N + reach) continue;
        return o;
      }
    }
    return null;
  }
  // a rough idea of a tile that hasn't been painted yet: its height and colour in the middle. If it's on the screen before it can be painted, that's what shows
  function quickLook(t) {
    const Look = CP.Look;
    if (Look.openSea(t.i * TS, t.j * TS, TS)) return { sea: true, z: 0, css: null };
    Look.pixel(t.i * TS + TS / 2, t.j * TS + TS / 2, Look.roadsFor(t.i, t.j), out);
    return { sea: false, z: out.z, css: out.top ? `rgb(${out.top & 255},${out.top >> 8 & 255},${out.top >> 16 & 255})` : null };
  }
  function dropTile(t) {
    free(t.atlas);
    free(t.wet);
    tiles[t.j * TW + t.i] = undefined;
  }
  function buildTile(t, now) {
    const x0 = t.i * TS - EDGE, y0 = t.j * TS - EDGE, Look = CP.Look;
    const look = Look.lookAtPixel(t.i * TS + TS / 2, t.j * TS + TS / 2);
    if (Look.openSea(t.i * TS, t.j * TS, TS)) { t.empty = true; t.ready = true; return; }
    const roads = Look.roadsFor(t.i, t.j);
    let lo = 1e9, hi = -1e9, any = false, anyWet = false;
    for (let v = 0, c = 0; v < N; v++) for (let u = 0; u < N; u++, c++) {
      Look.pixel(x0 + u, y0 + v, roads, out);
      cellZ[c] = out.z; cellTop[c] = out.top; cellSide[c] = out.side; cellWet[c] = out.wet;
      if (out.top) { any = true; if (out.z < lo) lo = out.z; if (out.z > hi) hi = out.z; }
      if (out.wet) anyWet = true;
    }
    if (!any) { t.empty = true; t.ready = true; return; }
    const whole = shadowsOn(t, look, now);
    const tr = look.tint[0], tg = look.tint[1], tb = look.tint[2];
    for (let c = 0; c < N * N; c++) {
      if (!cellDark[c]) continue;
      const q = cellTop[c];
      if (q) cellTop[c] = (((q >>> 24) << 24) | ((q >> 16 & 255) * tb) << 16 | ((q >> 8 & 255) * tg) << 8 | ((q & 255) * tr)) >>> 0;
    }
    // The levels sit side by side on one sheet, with a clear line between each and the next (PITCH). Packed edge to edge, a level drawn with
    // the camera square to the map picked up the first line of its neighbour, which showed as faint streaks in the air along the tile's edge,
    // out over the sea by the red torii for one (0.254v)
    const n = Math.max(1, Math.round((hi - lo) / STEP) + 1), cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), aw = cols * PITCH, ah = rows * PITCH, px = pixelsFor(aw * ah);
    t.levels = new Int16Array(n);
    t.ax = new Int16Array(n);
    t.ay = new Int16Array(n);
    for (let k = 0; k < n; k++) {
      const z = lo + k * STEP, ax = (k % cols) * PITCH, ay = ((k / cols) | 0) * PITCH;
      t.levels[k] = z; t.ax[k] = ax; t.ay[k] = ay;
      for (let v = 0, c = 0; v < N; v++) {
        const row = (ay + v) * aw + ax;
        for (let u = 0; u < N; u++, c++) {
          const zc = cellZ[c];
          if (zc < z || !cellTop[c]) continue;
          px[row + u] = zc < z + STEP ? cellTop[c] : cellSide[c];
        }
      }
    }
    free(t.atlas);
    t.atlas = newCanvas(aw, ah);
    ctx2d(t.atlas).putImageData(new ImageData(new Uint8ClampedArray(px.buffer, 0, aw * ah * 4), aw, ah), 0, 0);
    t.n = n;
    // built again: the old wet picture goes too (the review of 8 December: it was kept on the graphics card's books)
    free(t.wet);
    t.wet = null;
    if (anyWet && !api.light) {
      t.wet = newCanvas(N, N);
      const g2 = ctx2d(t.wet), im = g2.createImageData(N, N);
      for (let c = 0; c < N * N; c++) if (cellWet[c]) { im.data[c * 4] = im.data[c * 4 + 1] = im.data[c * 4 + 2] = 255; im.data[c * 4 + 3] = cellWet[c]; }
      g2.putImageData(im, 0, 0);
      t.wetZ = hi;
    }
    // the tile's own marks, and its neighbours' along the edge it paints too
    for (let j = t.j - 1; j <= t.j + 1; j++) for (let i = t.i - 1; i <= t.i + 1; i++) {
      const pressed = marks.get(j * TW + i);
      if (pressed) for (let k = 0; k < pressed.length; k += 2) pressMark(t, pressed[k], pressed[k + 1]);
    }
    t.ready = true;
    if (!whole && !stale.includes(t)) stale.push(t);
  }

  // darkens one pixel on the slice of the tile that shows it
  const marks = new Map(), markOut = { z: 0, top: 0, side: 0, wet: 0 };
  function pressMark(t, x, y) {
    const u = x - t.i * TS + EDGE, v = y - t.j * TS + EDGE;
    if (u < 0 || v < 0 || u >= N || v >= N) return;
    CP.Look.pixel(x, y, CP.Look.roadsFor(t.i, t.j), markOut);
    const k = (markOut.z - t.levels[0]) / STEP;
    if (!markOut.top || k < 0 || k >= t.n) return;
    const c = markOut.top, g2 = ctx2d(t.atlas);
    g2.fillStyle = `rgb(${(c & 255) * .62 | 0},${(c >> 8 & 255) * .66 | 0},${(c >> 16 & 255) * .78 | 0})`;
    g2.fillRect(t.ax[k] + u, t.ay[k] + v, 1, 1);
    if (be) be.dirty(t.atlas);
  }

  /* ---------- light sprites ---------- */
  const SPRITES = new Map();
  function lightSprite(c) {
    const key = c.join();
    if (SPRITES.has(key)) return SPRITES.get(key);
    const size = 96, half = size / 2 - .5, sp = newCanvas(size, size), g2 = ctx2d(sp), im = g2.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - half, y - half) / (size / 2);
      if (d >= 1) continue;
      const v = Math.floor(Math.pow(1 - d, 1.35) * 7 + CP.Look.bayer(x, y)) / 7;
      if (v <= 0) continue;
      const at = (y * size + x) * 4;
      im.data[at] = c[0]; im.data[at + 1] = c[1]; im.data[at + 2] = c[2]; im.data[at + 3] = 255 * v;
    }
    g2.putImageData(im, 0, 0);
    SPRITES.set(key, sp);
    return sp;
  }

  /* ---------- the frame ---------- */
  const wires = {};
  // one pixel wide, hanging a little in the middle, drawn in runs so a long flat wire costs little
  function drawWire(x0, y0, x1, y1, sag, W, H) {
    if ((x0 < 0 && x1 < 0) || (x0 > W && x1 > W) || (y0 < -8 && y1 < -8) || (y0 > H && y1 > H)) return;
    const dx = x1 - x0, dy = y1 - y0, steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    if (steps < 1) return;
    let px = Math.round(x0), py = Math.round(y0 + 0), run = 1;
    const flat = Math.abs(dx) >= Math.abs(dy);
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, x = Math.round(x0 + dx * t), y = Math.round(y0 + dy * t + sag * 4 * t * (1 - t));
      if (flat ? y === py : x === px) { run++; continue; }
      if (flat) g.fillRect(dx > 0 ? px : px - run + 1, py, run, 1); else g.fillRect(px, dy + sag > 0 ? py : py - run + 1, 1, run);
      px = x; py = y; run = 1;
    }
    if (flat) g.fillRect(dx > 0 ? px : px - run + 1, py, run, 1); else g.fillRect(px, py, 1, run);
  }
  /* ---------- a whole stack as one picture ---------- */
  // Thousands of little slices a frame is more than a phone can keep up with. So once a stack has been drawn at some angle, it's kept as one picture on one of a
  // few big sheets, and after that it takes one draw, not forty. Angles go in steps too small to see. The sheets fill up in turn, and the oldest gets wiped.
  // Each sheet knows whose pictures are on it (users: pairs of the list and the key each is kept under), so when it's wiped they're forgotten as well.
  // Before 0.235v they were kept, though they could never be used again, and over a long game there were hundreds of thousands of them
  const SHEET = 1024, SHEETS = 12, sheets = [];
  let sheetAt = 0, sliceBudget = 0;
  function forget(s) {
    const u = s.users;
    for (let i = 0; i < u.length; i += 2) { const q = u[i].get(u[i + 1]); if (q && q.s === s) u[i].delete(u[i + 1]); }
    u.length = 0;
  }
  function sheetRoom(w, h) {
    if (w > SHEET || h > SHEET) return null;
    let s = sheets[sheetAt];
    if (!s) { const c = newCanvas(SHEET, SHEET), x = c.getContext('2d'); x.imageSmoothingEnabled = false; s = sheets[sheetAt] = { c, g: x, x: 0, y: 0, row: 0, age: 0, users: [] }; }
    if (s.x + w > SHEET) { s.x = 0; s.y += s.row; s.row = 0; }
    if (s.y + h > SHEET) {
      sheetAt = (sheetAt + 1) % SHEETS;
      if (sheets[sheetAt]) { s = sheets[sheetAt]; forget(s); s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.clearRect(0, 0, SHEET, SHEET); s.x = s.y = s.row = 0; s.age++; } else return sheetRoom(w, h);
    }
    const at = { s, x: s.x, y: s.y, age: s.age };
    s.x += w + 1;
    s.row = Math.max(s.row, h + 1);
    return at;
  }
  // m at this angle, as one picture. px, py: the point in the slice it turns about. glass: its windows, lit. from: the first slice that shows, as the land hides the
  // ones below it. If this frame's work is used up, one from a step away will do for now, which only happens while the camera's swinging round. With nothing
  // near, it gets made anyway: that's no more work than drawing the slices would be, and it's kept
  function spriteOf(m, ang, k, px, py, ddx, ddy, glass, from) {
    const reach = Math.hypot(m.w, m.d) * k / 2, steps = Math.min(256, Math.max(32, Math.ceil(TAU * reach / 1.1))), turn = ((ang / TAU) % 1 + 1) % 1, step = Math.round(turn * steps) % steps, tag = from * 1024 + Math.round(k * 64) * 2 + (glass ? 1 : 0), list = m.sprites || (m.sprites = new Map());
    const look = n => { const q = list.get(((n + steps) % steps) * 1048576 + tag); return q && q.age === q.s.age ? q : null; };
    const have = look(step);
    if (have) return have;
    // short of time, the picture a step away will do: a pixel at its edge. Up to three steps away (prompt 19) made buildings jump about while the
    // camera turned, and two side by side could be a step apart
    if (sliceBudget <= 0) { const near = look(step + 1) || look(step - 1); if (near) return near; }
    const tPic = performance.now(), before = picMs, q = step / steps * TAU, ca = Math.cos(q) * k, sa = Math.sin(q) * k, A = ca, B = sa * TILT, C = -sa, D = ca * TILT;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [cx, cy] of [[ddx, ddy], [ddx + m.w, ddy], [ddx, ddy + m.d], [ddx + m.w, ddy + m.d]]) {
      const X = A * (cx - px) + C * (cy - py), Y = B * (cx - px) + D * (cy - py);
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const left = Math.floor(x0) - 1, top = Math.floor(y0 - m.h * k) - 1, w = Math.ceil(x1) + 1 - left, h = Math.ceil(y1) + 1 - top, at = sheetRoom(w, h);
    if (!at) return null;
    const sg = at.s.g, e = at.x - left - A * px - C * py, f = at.y - top - B * px - D * py;
    for (let z = from; z < m.h; z++) {
      if (!m.used[z]) continue;
      sg.setTransform(A, B, C, D, e, f - z * k);
      // glass is the block's lit panes, to go over it, or its dark picture, which is the whole slice already
      const whole = glass && glass === m.dark && m.litZ[z];
      sg.drawImage(whole ? glass : m.atlas, m.ax[z], m.ay[z], m.bw[z], m.bh[z], ddx + m.bx[z], ddy + m.by[z], m.bw[z], m.bh[z]);
      if (glass && !whole && m.litZ[z]) sg.drawImage(glass, m.ax[z], m.ay[z], m.bw[z], m.bh[z], ddx + m.bx[z], ddy + m.by[z], m.bw[z], m.bh[z]);
    }
    sliceBudget -= m.h - from;
    at.w = w; at.h = h; at.left = left; at.top = top;
    list.set(step * 1048576 + tag, at);
    at.s.users.push(list, step * 1048576 + tag);
    picTook(tPic, before);
    return at;
  }
  // how long the last frames took, to judge how much time there is for building
  let lastFrame = 0, gap = 16.7, cost = 8;
  let be = null, keptBe = null, canvas = null, g = null, shade = null, sc = null, lightmap = null, lg = null, mirror = null, rc = null, wetLayer = null, wc = null, faded = null, fc = null;
  const stale = [], view = { ox: 0, oy: 0, cs: 1, sn: 0, cx: 0, cy: 0 }, OFF_SCREEN = 1e8;
  // builds whatever's needed next until the time's up: what's on the screen, then land that needs painting again, then the land coming up along with what stands round it, then anything else nearby
  // a tile of land, after whatever throws a shadow on it: false if there wasn't time
  function paintTile(t, until) {
    for (let c = casterWaiting(t), tries = 0; c && tries < 200; c = casterWaiting(t), tries++) if (!bakeOne(c, until)) return false;
    buildTile(t, false);
    api.stats.built++;
    return true;
  }
  function work(until, wanted, pending, cx, cy, load) {
    if (job && !advance(until)) return;
    if (performance.now() > until) return;
    wanted.sort((p, q) => p.score - q.score);
    let w = 0;
    for (; w < wanted.length && wanted[w].score < OFF_SCREEN; w++) if (!bakeOne(wanted[w].o, until)) return;
    const paint = t => paintTile(t, until);
    for (let n = 0; n < stale.length; n++) {
      const t = stale[n], dx = (t.i + .5) * TS - cx, dy = (t.j + .5) * TS - cy;
      if (tiles[t.j * TW + t.i] !== t) { stale.splice(n--, 1); continue; }
      if (dx * dx + dy * dy > load * load) { stale.splice(n--, 1); dropTile(t); continue; }
      const at = n;
      stale.splice(at, 1);
      if (!paint(t)) { stale.splice(at, 0, t); return; }
      n--;
      if (performance.now() > until) return;
    }
    pending.sort((p, q) => p.score - q.score);
    for (const q of pending) {
      if (!paint(q.t) || performance.now() > until) return;
    }
    if (atlasUsed < api.atlasLimit * .9) for (; w < wanted.length; w++) if (!bakeOne(wanted[w].o, until)) return;
  }
  /* Building ahead (0.268v). While a train or the ferry takes you somewhere, what's there is built in the time each frame has left over, and
     copied to the graphics card, so that getting off, or skipping straight there, has little left to do. api.ahead: { x, y } in map pixels,
     set by the ride and cleared when you get off. It covers a circle a screen wide, as the camera may face any way when you get there: the
     land nearest first, then what stands on it. What's built is kept from being thrown away till you arrive */
  function warm(o) {
    const m = o.model;
    if (be && m && m.atlas) be.warm(m.atlas);
  }
  function buildAhead(until) {
    const a = api.ahead;
    if (job && !advance(until)) return;
    if (!a.tiles) {
      const reach = Math.hypot(api.width / 2, api.height / TILT) + 160, x = a.x, y = a.y, near = (px, py) => Math.hypot(px - x, py - y);
      const i0 = Math.max(0, Math.floor((x - reach) / TS)), i1 = Math.min(TW - 1, Math.floor((x + reach) / TS)), j0 = Math.max(0, Math.floor((y - reach) / TS)), j1 = Math.min(TH - 1, Math.floor((y + reach) / TS));
      a.tiles = [];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const d = near((i + .5) * TS, (j + .5) * TS);
        if (d < reach) a.tiles.push({ k: j * TW + i, i, j, d });
      }
      a.tiles.sort((p, q) => p.d - q.d);
      const ci0 = Math.max(0, Math.floor((x - reach) / GRID)), ci1 = Math.min(GW - 1, Math.floor((x + reach) / GRID)), cj0 = Math.max(0, Math.floor((y - reach) / GRID)), cj1 = Math.min(GH - 1, Math.floor((y + reach) / GRID));
      a.things = [];
      for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
        const cell = grid[cj * GW + ci];
        if (cell) for (const o of cell) { const d = near(o.px, o.py); if (d < reach + o.r) a.things.push({ o, d }); }
      }
      a.things.sort((p, q) => p.d - q.d);
      a.ti = a.oi = 0;
    }
    for (; a.ti < a.tiles.length; a.ti++) {
      if (performance.now() > until) return;
      const e = a.tiles[a.ti], t = tiles[e.k] || (tiles[e.k] = { i: e.i, j: e.j, ready: false });
      if (!t.ready) {
        const q = t.quick || (t.quick = quickLook(t));
        if (q.sea) { t.empty = t.ready = true; continue; }
        if (!paintTile(t, until)) return;
      }
      if (be && t.atlas) be.warm(t.atlas);
    }
    for (; a.oi < a.things.length; a.oi++) {
      if (performance.now() > until) return;
      const o = a.things[a.oi].o;
      if (o.dead) continue;
      if (!o.model && !(o.kind === 1 && viewReady(o)) && !bakeOne(o, until)) return;
      warm(o);
    }
    // all built: kept from being thrown away until you're there
    if (frameNo % 60 === 0) for (const e of a.tiles) { const t = tiles[e.k]; if (t) t.seen = frameNo; }
  }
  // the layers a frame is put together on: shadows, lights, the rain's mirror and wet ground, and something fading out of the way. With WebGL
  // they're on the graphics card (gl.js)
  function layers(w, h) {
    g.imageSmoothingEnabled = false;
    for (const L of [shade, lightmap, mirror, wetLayer, faded]) if (L && L.free) L.free();
    const make = be ? () => { const L = be.layer(w, h); return [L, L.ctx]; } : () => { const c2 = newCanvas(w, h), x = c2.getContext('2d'); x.imageSmoothingEnabled = false; return [c2, x]; };
    [shade, sc] = make(); [lightmap, lg] = make(); [mirror, rc] = make(); [wetLayer, wc] = make(); [faded, fc] = make();
  }
  const api = {
    cam: { x: 0, y: 0, z: 0, yaw: 0, shake: 0 }, occluders: null, anchor: .66, now: 0, view, fx: {}, width: 0, height: 0, TILT, paint: 0, quality: 0, qualityCount: 1, sprites: true, spriteWork: 900, light: false, sync: false, atlasLimit: 160e6, stats: { slices: 0, tiles: 0, objects: 0, built: 0, ms: 0, build: 0, pics: 0, picN: 0, atlas: 0, draws: 0, uploaded: 0 }, canvas: null, gl: false, think: 1, frameMs: 16.7, ahead: null,
    setQuality() {}, setPitch() {},
    material(name, rgb, kind) {
      let c = mats.get(name);
      if (c) return c;
      c = pack(rgb[0], rgb[1], rgb[2]);
      if (kind === true) c = ((c & 0xffffff) | (GLOW << 24)) >>> 0;
      // the top of a road bridge: its colour is the road's number, and it's painted like the road on the land
      if (kind === 'road') c = ((c & 0xffffff) | (ROAD << 24)) >>> 0;
      if (name === 'glass') c = ((c & 0xffffff) | (WINDOW << 24)) >>> 0;
      mats.set(name, c);
      return c;
    },
    upload: mesh => mesh,
    /* WebGL draws the frame where the browser has it (gl.js, 0.267v), on a computer; ?gl=0 in the address keeps the 2D canvas, and ?gl=1 tries
       WebGL on a phone too, where it's left off until v1 (phones aren't being looked at before then). With WebGL every model is drawn slice by
       slice, which is quicker there than the ready-made pictures are on a 2D canvas, so there are none */
    init(c) {
      canvas = c;
      const ask = location.search, want = /[?&]gl=1\b/.test(ask) || (!/[?&]gl=0\b/.test(ask) && !CP.isTouch());
      be = want && CP.GL ? CP.GL.create(c) : null;
      api.gl = !!be;
      if (be) { g = be.main; api.sprites = false; } else g = c.getContext('2d', { alpha: false });
      return !!g;
    },
    // for checking WebGL against the 2D canvas (tools/gl-check.js): with c, the next frames are drawn the 2D way onto c, a canvas of the same
    // size, with or without the ready-made pictures (sprites); with nothing, back to WebGL
    useCanvas(c, sprites = true) {
      if (c) { if (be) keptBe = be; be = null; g = c.getContext('2d', { alpha: false }); api.sprites = sprites; }
      else if (keptBe) { be = keptBe; keptBe = null; g = be.main; api.sprites = false; }
      api.gl = !!be;
      layers(api.width, api.height);
    },
    // what WebGL has on the graphics card: sheets in use, pixels on them, and how the last frame went (gl.js)
    gpu: () => be && { sheets: be.sheets, live: be.live, last: be.last },
    // the context the frame's drawn with, for checking tools only
    ctx: () => g,
    // the picture is low resolution, scaled up in whole steps, and fills the window
    resize() {
      const dpr = window.devicePixelRatio || 1, iw = innerWidth, ih = innerHeight;
      if (!iw || !ih) return;
      // pulled back as far as the short side asks, as long as the picture is still big enough to fill the long side
      const k = Math.max(1 / dpr, Math.floor(Math.min(iw, ih) / (api.viewShort || CONTENT.tuning.viewShort) * dpr) / dpr, Math.ceil(Math.max(iw, ih) / MAX_SIDE * dpr) / dpr), w = clamp(Math.ceil(iw / k), 200, MAX_SIDE), h = clamp(Math.ceil(ih / k), 200, MAX_SIDE);
      api.width = w; api.height = h; api.scale = k;
      canvas.width = w; canvas.height = h;
      canvas.style.width = w * k + 'px';
      canvas.style.height = h * k + 'px';
      layers(w, h);
    },
    pose(out2, x, y, z, yaw = 0, pitch = 0, roll = 0, scale = 1) { out2[0] = x; out2[1] = y; out2[2] = z; out2[3] = yaw; out2[4] = pitch; out2[5] = roll; out2[6] = scale; },
    copies(capacity) {
      const data = new Float32Array(capacity * 8);
      return {
        data, capacity, count: 0, sorted: false,
        put(i, x, y, z, yaw = 0, size = 1, phase = 0, tone = 0, fade = 1) { const at = i * 8; data[at] = x; data[at + 1] = y; data[at + 2] = z; data[at + 3] = yaw; data[at + 4] = size; data[at + 5] = phase; data[at + 6] = tone; data[at + 7] = fade; },
        sync() {},
        settle() { this.sorted = true; },
      };
    },
    item(o) {
      const it = { casts: true, shows: true, ...o };
      if (o.set) {
        const ops = o.mesh.ops;
        if (ops.length === 1 && ops[0].t === 2 && ops[0].r === 1) { it.colour = ops[0].mat; particles.push(it); return it; }
        if (o.set.sorted) {
          const d = o.set.data;
          // its copies stand on the map, sharing its pictures, so they're never forgotten (forgetMesh)
          o.mesh.onMap = true;
          for (let n = 0; n < o.set.count; n++) {
            const at = n * 8, x = d[at], y = d[at + 1], z = d[at + 2], size = d[at + 4], turn = ((Math.round(d[at + 3] / (TAU / 8)) % 8) + 8) % 8;
            gridAdd({ kind: 1, mesh: o.mesh, px: x * U, py: y * U, base: z * U, turn, size, scale: 1, r: 24, look: CP.Look.at(x, y), model: null, fade: 1, noShadow: o.casts === false, hx: 12, hy: 12 });
          }
        } else dynamicSets.push(it);
        return it;
      }
      if (o.model) { posed.push(it); if (o.hero) hero = it; return it; }
      return it;
    },
    maps() {},
    addStatic,
    // for checking a change to the map: where every object that stands still is, in units, so a list from before can be held up against one
    // from after. Nothing in the game uses it
    census(near = null) {
      const out = [];
      for (const cell of grid) if (cell) for (const o of cell) {
        if (near && Math.hypot(o.px / U - near[0], o.py / U - near[1]) > .6) continue;
        out.push(near ? o : `${o.kind}:${Math.round(o.px / U * 4) / 4},${Math.round(o.py / U * 4) / 4}`);
      }
      return near ? out : out.sort();
    },
    // a model drawn on a small canvas of its own, the same way as in the world, for the cards: the shed's vehicles and the cargo card. yaw: which way
    // it faces. footY: how far down the canvas it stands. scale: how many canvas pixels to a voxel. Works it all out at once, so keep it to small things
    drawModel(x, mesh, w, h, yaw = .6, footY = .78, scale = 1) {
      const des = meshDesign(mesh, 1, true);
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, w, h);
      if (!des) return;
      const m = bake(des, 0, CP.Look.list[0]), ca = Math.cos(yaw) * scale, sa = Math.sin(yaw) * scale;
      x.imageSmoothingEnabled = false;
      for (let z = 0; z < m.h; z++) {
        if (!m.used[z]) continue;
        x.setTransform(ca, sa * TILT, -sa, ca * TILT, w / 2, h * footY - (m.oz + z) * scale);
        x.drawImage(m.atlas, m.ax[z], m.ay[z], m.bw[z], m.bh[z], m.dx + m.bx[z], m.dy + m.by[z], m.bw[z], m.bh[z]);
      }
      x.setTransform(1, 0, 0, 1, 0, 0);
    },
    // somebody changes the place: what's new stacks itself up slice by slice, and its shadow goes down on the land
    place(ops, grow) {
      const made = addStatic(ops);
      for (const o of made) { o.placed = true; if (grow) o.growAt = api.now; api.refresh(o.px, o.py, o.r + 100); }
      return made;
    },
    // and what's gone comes down the same way
    unplace(list, slow) {
      for (const o of list) {
        o.noShadow = true;
        if (slow) o.goneAt = api.now; else { o.dead = true; if (o.model && o.kind === 0) drop(o); }
        api.refresh(o.px, o.py, o.r + 100);
      }
    },
    // the land under a place gets painted again, a tile a frame. The old picture stays up until the new one is ready
    refresh(x, y, reach) {
      for (let j = Math.max(0, Math.floor((y - reach) / TS)); j <= Math.min(TH - 1, Math.floor((y + reach) / TS)); j++) for (let i = Math.max(0, Math.floor((x - reach) / TS)); i <= Math.min(TW - 1, Math.floor((x + reach) / TS)); i++) {
        const t = tiles[j * TW + i];
        if (t && t.ready && !t.empty && !stale.includes(t)) stale.push(t);
      }
    },
    drop(it) { const k = posed.indexOf(it); if (k >= 0) posed.splice(k, 1); },
    // a moving model that's done with, like a rider's look thrown out of moped.js's few: its pictures go, from memory and from the graphics
    // card's books (the review of 8 December: they stayed there). Not while anything posed or moving still wears it, nor one with copies
    // standing on the map. If it's ever wanted again, it's made again
    forgetMesh(mesh) {
      const des = mesh && mesh.des;
      if (!des || mesh.onMap || posed.some(it => it.mesh === mesh) || dynamicSets.some(it => it.mesh === mesh)) return false;
      for (const m of des.views) if (m) { free(m.atlas); free(m.lit); free(m.dark); free(m.sil); }
      mesh.des = null;
      return true;
    },
    // where a place on the map is on the small picture, this frame: px, py in map pixels, z in world units
    spot(px, py, z = 0) {
      const V = view, dx = px - V.cx, dy = py - V.cy;
      return { x: V.ox + dx * V.cs - dy * V.sn, y: V.oy + (dx * V.sn + dy * V.cs) * TILT - z * U };
    },
    // a mark pressed into the ground for good, like a tyre track: the pixel at (x, y), in map pixels, gets darker. It's kept for when the tile is built again
    mark(x, y) {
      x = Math.round(x); y = Math.round(y);
      const i = Math.floor(x / TS), j = Math.floor(y / TS), key = j * TW + i;
      if (i < 0 || j < 0 || i >= TW || j >= TH) return;
      const list = marks.get(key) || [];
      if (!marks.has(key)) marks.set(key, list);
      if (list.length > 1400) list.splice(0, 200);
      list.push(x, y);
      for (let tj = Math.floor((y - EDGE) / TS); tj <= Math.floor((y + EDGE) / TS); tj++) for (let ti = Math.floor((x - EDGE) / TS); ti <= Math.floor((x + EDGE) / TS); ti++) {
        const t = ti >= 0 && tj >= 0 && ti < TW && tj < TH && tiles[tj * TW + ti];
        if (t && t.ready && !t.empty) pressMark(t, x, y);
      }
    },
    // a wire between two poles, in world units. They're drawn over everything else, since nothing stands higher
    addWire(x0, y0, z0, x1, y1, z1) {
      const key = Math.floor((y0 + y1) / 2 * U / GRID) * GW + Math.floor((x0 + x1) / 2 * U / GRID);
      (wires[key] || (wires[key] = [])).push(x0 * U, y0 * U, z0 * U, x1 * U, y1 * U, z1 * U);
    },
    setup() {
      GW = Math.ceil(CP.Terrain.width / GRID) + 1;
      GH = Math.ceil(CP.Terrain.height / GRID) + 1;
      grid = new Array(GW * GH);
      TW = Math.ceil(CP.Terrain.width / TS);
      TH = Math.ceil(CP.Terrain.height / TS);
      tiles = new Array(TW * TH);
    },
    toScreen(x, y, z = 0) {
      const c = api.cam, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), dx = (x - c.x) * U, dy = (y - c.y) * U, k = api.scale, W = api.width, H = api.height;
      return { x: (innerWidth - W * k) / 2 + (W / 2 + dx * cs - dy * sn) * k, y: (innerHeight - H * k) / 2 + (H * api.anchor + c.z * U + (dx * sn + dy * cs) * TILT - z * U) * k };
    },
    // builds what a look at this place needs right away: for the start, and for going somewhere at once. What's further off follows a bit at a time
    prepare(x, y) {
      const W = api.width, H = api.height, cs = Math.cos(api.cam.yaw), sn = Math.sin(api.cam.yaw), base = Math.max(0, CP.Land.groundAt(x / U, y / U)) * U, M = 110, reach = Math.hypot(W / 2, H / TILT) + 2 * M;
      const seen = (dx, dy, z) => {
        const qx = dx * cs - dy * sn, qy = (dx * sn + dy * cs) * TILT - (z - base);
        return Math.abs(qx) < W / 2 + M && qy > -H * api.anchor - M && qy < H * (1 - api.anchor) + M;
      };
      const i0 = Math.max(0, Math.floor((x - reach) / TS)), i1 = Math.min(TW - 1, Math.floor((x + reach) / TS)), j0 = Math.max(0, Math.floor((y - reach) / TS)), j1 = Math.min(TH - 1, Math.floor((y + reach) / TS));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * TW + i, t = tiles[k] || (tiles[k] = { i, j, ready: false });
        if (t.ready) continue;
        const q = t.quick || (t.quick = quickLook(t));
        if (q.sea) { t.empty = t.ready = true; continue; }
        if (seen((i + .5) * TS - x, (j + .5) * TS - y, q.z)) { buildTile(t, true); api.stats.built++; }
      }
      const ci0 = Math.max(0, Math.floor((x - reach) / GRID)), ci1 = Math.min(GW - 1, Math.floor((x + reach) / GRID)), cj0 = Math.max(0, Math.floor((y - reach) / GRID)), cj1 = Math.min(GH - 1, Math.floor((y + reach) / GRID));
      for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
        const cell = grid[cj * GW + ci];
        if (cell) for (const o of cell) if (!o.dead && seen(o.px - x, o.py - y, o.base)) { if (!o.model) readyNow(o); warm(o); }
      }
      // with WebGL, the land goes to the graphics card now too (0.268v), while the screen's dark after a skip, not in the first frame you see
      if (be) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const t = tiles[j * TW + i]; if (t && t.atlas) be.warm(t.atlas); }
    },
    render(time) {
      if (!api.width) return;
      frameNo++;
      api.stats.slices = 0;
      picMs = 0; picN = 0;
      sliceBudget = api.sprites ? api.spriteWork : 0;
      const t0 = performance.now(), sync = api.sync;
      gap += (Math.min(100, t0 - lastFrame) - gap) * .1;
      lastFrame = t0;
      /* the time this frame can spare for building, going by how long the frames have been taking, less the drawing, the game's thinking
         (api.think, from main.js) and 4 ms kept back for the browser, and 9 at most. Up to 0.267v it was 12 at most, with 3 kept back and the
         thinking left out, so arriving somewhere new filled every frame to the brim, and a spike in the thinking tipped it over (0.268v).
         A frame lasts api.frameMs at the game's pace (main.js), or twice that if they've been taking longer: up to the review of 8 December it
         was 16.7 always, which on a 120 Hz screen drawing every refresh (8.3) gave building more than the whole frame */
      const F = api.frameMs, budget = sync ? 1e9 : clamp((gap > F * 1.32 ? F * 2 : F) - cost - Math.min(api.think, 6) - 4, 2, 9);
      let spent = 0;
      const W = api.width, H = api.height, cam = api.cam, cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), ox = W / 2 + (cam.shake ? (Math.random() - .5) * 3 : 0), oy = H * api.anchor + cam.z * U + (cam.shake ? (Math.random() - .5) * 3 : 0), cx = cam.x * U, cy = cam.y * U, stats = api.stats, Look = CP.Look;
      const R = Math.hypot(W / 2, H * api.anchor / TILT + 60) + 90, LOAD = R + (api.light ? 0 : 200);
      api.now = time;
      view.ox = ox; view.oy = oy; view.cs = cs; view.sn = sn; view.cx = cx; view.cy = cy;
      const b = sn * TILT, d = cs * TILT;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      Look.drawSea(g, cs, sn, ox, oy, cx, cy, R, time);
      /* the land, far to near */
      const near = [];
      const i0 = Math.max(0, Math.floor((cx - LOAD) / TS)), i1 = Math.min(TW - 1, Math.floor((cx + LOAD) / TS)), j0 = Math.max(0, Math.floor((cy - LOAD) / TS)), j1 = Math.min(TH - 1, Math.floor((cy + LOAD) / TS));
      const urgent = [], pending = [];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * TW + i, t = tiles[k] || (tiles[k] = { i, j, ready: false }), dx = (i + .5) * TS - cx, dy = (j + .5) * TS - cy, dist = dx * dx + dy * dy;
        if (dist > LOAD * LOAD) continue;
        const tx = ox + dx * cs - dy * sn, along = dx * sn + dy * cs, ty = oy + along * TILT;
        if (!t.ready) {
          const q = t.quick || (t.quick = quickLook(t));
          if (q.sea) { t.empty = t.ready = true; continue; }
          t.key = along;
          // on the screen it can't wait. Off it, what's ahead comes before what's behind or to the side
          if (dist <= (R + TS) * (R + TS) && tx >= -48 && tx <= W + 48 && ty + 76 - q.z >= 0 && ty - 76 - q.z <= H) { t.dist = dist; urgent.push(t); } else pending.push({ t, score: Math.abs(tx - W / 2) * 1.5 + (along < 0 ? -along * .7 : along * 1.5) });
          continue;
        }
        t.seen = frameNo;
        if (t.empty || dist > (R + TS) * (R + TS)) continue;
        // only what reaches the screen is drawn
        if (tx < -48 || tx > W + 48 || ty + 36 - t.levels[0] < 0 || ty - 36 - t.levels[t.n - 1] > H) continue;
        near.push(t);
        t.key = along;
      }
      if (urgent.length) {
        const w0 = performance.now();
        urgent.sort((p, q) => p.dist - q.dist);
        for (let n = 0; n < urgent.length; n++) {
          const t = urgent[n];
          if (n > 0 && performance.now() - w0 > budget) { near.push(t); continue; }
          buildTile(t, sync);
          stats.built++;
          if (!t.empty) near.push(t);
        }
        spent += performance.now() - w0;
      }
      near.sort((p, q) => p.key - q.key);
      for (const t of near) {
        const dx = t.i * TS - EDGE - cx, dy = t.j * TS - EDGE - cy, ex = ox + dx * cs - dy * sn, ey = oy + (dx * sn + dy * cs) * TILT;
        // not painted yet: its colour will do for a moment, rather than a hole
        if (!t.ready) {
          if (t.quick.css) { g.setTransform(cs, b, -sn, d, ex, ey - t.quick.z); g.fillStyle = t.quick.css; g.fillRect(0, 0, N, N); }
          continue;
        }
        for (let k = 0; k < t.n; k++) {
          g.setTransform(cs, b, -sn, d, ex, ey - t.levels[k]);
          g.drawImage(t.atlas, t.ax[k], t.ay[k], N, N, 0, 0, N, N);
        }
        stats.slices += t.n;
      }
      stats.tiles = near.length;
      g.setTransform(1, 0, 0, 1, 0, 0);
      /* what stands on the land */
      const facing = ((Math.round(cam.yaw / TAU * FACINGS) % FACINGS) + FACINGS) % FACINGS, list = [], decks = [], wanted = [], ci0 = Math.max(0, Math.floor((cx - R - 90) / GRID)), ci1 = Math.min(GW - 1, Math.floor((cx + R + 90) / GRID)), cj0 = Math.max(0, Math.floor((cy - R - 90) / GRID)), cj1 = Math.min(GH - 1, Math.floor((cy + R + 90) / GRID));
      let hx = cx, hy = cy, hsx = ox, hsy = oy;
      if (hero) { const q = hero.model; hx = q[0] * U; hy = q[1] * U; const dx = hx - cx, dy = hy - cy; hsx = ox + dx * cs - dy * sn; hsy = oy + (dx * sn + dy * cs) * TILT - q[2] * U; }
      for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
        const cell = grid[cj * GW + ci];
        if (!cell) continue;
        for (const o of cell) {
          // off: out of sight for now, and back later (the lift bridge's span, while its moving model is up). What's gone for good lets go of
          // its pictures, once it's come down: a block's are its own, a copy's are shared with every copy (the review of 8 December)
          if (o.dead || o.off) { if (o.dead && o.model && o.kind === 0) drop(o); continue; }
          const dx = o.px - cx, dy = o.py - cy;
          if (dx * dx + dy * dy > (R + o.r) * (R + o.r)) continue;
          const sx = ox + dx * cs - dy * sn, gy2 = (dx * sn + dy * cs) * TILT, wide = o.r + 30;
          if (!o.model && !(o.kind === 1 && viewReady(o))) {
            // on its way out, and never got as far as being drawn
            if (o.goneAt !== undefined) { o.dead = true; continue; }
            if (sync) { readyNow(o); if (!o.model) continue; } else {
              const fy = oy + gy2 - o.base, off = Math.max(-wide - sx, sx - W - wide, 0) * 3 + Math.max(-wide * TILT - fy, 0) * 3 + Math.max(fy - H - wide * TILT - 64, 0) * 8;
              wanted.push({ o, score: off > 0 ? OFF_SCREEN + off : dx * dx + dy * dy });
              continue;
            }
          }
          const m = o.model, k = o.kind === 0 ? 1 : o.size / o.mesh.hint, foot = oy + gy2 - (o.kind === 0 ? m.oz : o.base + m.oz * k);
          if (sx < -wide || sx > W + wide || foot + wide * TILT < 0 || foot - m.h * k - wide * TILT > H) continue;
          // what lies low on the ground goes down before anything standing on or beyond it, so its far edge decides. A bridge deck is up in
          // the air, so it takes its turn like anything else, with whatever's behind it first: what's riding on it is sorted out below
          const item = { o, sx, sy: oy + gy2, key: o.flat && !o.deck ? gy2 - (o.hx * Math.abs(sn) + o.hy * Math.abs(cs)) * TILT - 24 : gy2, hide: hiddenFor(o, facing) };
          list.push(item);
          o.seen = frameNo;
          if (o.deck) decks.push(item);
        }
      }
      if (!sync && (job || wanted.length || pending.length || stale.length)) {
        const w0 = performance.now(), onScreen = wanted.some(q => q.score < OFF_SCREEN);
        work(w0 + Math.max(budget - spent, onScreen ? 2 : 1), wanted, pending, cx, cy, LOAD);
        spent += performance.now() - w0;
      }
      if (!sync && api.ahead) {
        const a = api.ahead;
        if (a.since === undefined) a.since = frameNo;
        // there, near enough for the usual building to take over, or set three minutes ago and never cleared: done
        if (Math.hypot(cx - a.x, cy - a.y) < 160 || frameNo - a.since > 10800) api.ahead = null;
        else {
          const w0 = performance.now();
          buildAhead(w0 + Math.max(budget - spent, 1));
          spent += performance.now() - w0;
        }
      }
      for (const it of dynamicSets) {
        const set = it.set, data = set.data;
        for (let n = 0; n < set.count; n++) {
          const at = n * 8, px = data[at] * U, py = data[at + 1] * U, dx = px - cx, dy = py - cy;
          if (dx * dx + dy * dy > (R + 30) * (R + 30)) continue;
          const size = data[at + 4] || 1, des = meshDesign(it.mesh, size, true);
          if (!des) continue;
          const gy2 = (dx * sn + dy * cs) * TILT, qx = ox + dx * cs - dy * sn;
          if (qx < -30 || qx > W + 30 || oy + gy2 < -60 || oy + gy2 - data[at + 2] * U - 60 > H) continue;
          list.push({ dyn: true, m: bake(des, 0, Look.list[0]), yaw: data[at + 3], z: data[at + 2] * U, k: size / it.mesh.hint, sx: qx, sy: oy + gy2, key: gy2, px, py, hide: hiddenBelow(px, py, sn, cs, 120, 12) });
        }
      }
      for (const it of posed) {
        if (it.hidden) continue;
        const q = it.model, px = q[0] * U, py = q[1] * U, dx = px - cx, dy = py - cy;
        if (dx * dx + dy * dy > (R + 60) * (R + 60)) continue;
        const des = meshDesign(it.mesh, it.hint || q[6] || 1, true);
        if (!des) continue;
        const gy2 = (dx * sn + dy * cs) * TILT;
        if (it !== hero && (ox + dx * cs - dy * sn < -40 || ox + dx * cs - dy * sn > W + 40 || oy + gy2 < -60 || oy + gy2 - q[2] * U - 60 > H)) continue;
        list.push({ dyn: true, hero: it === hero, item: it, noShadow: it.casts === false, m: bake(des, 0, Look.list[0]), yaw: q[3], lean: q[5], z: q[2] * U, k: (q[6] || 1) / it.mesh.hint, sq: it === hero ? q[7] || 1 : 1, tip: it === hero ? q[8] || 0 : 0, roll: it === hero ? q[9] || 0 : 0, sx: ox + dx * cs - dy * sn, sy: oy + gy2, key: gy2, px, py, hide: it === hero ? -1e4 : hiddenBelow(px, py, sn, cs, 120, 12) });
      }
      // something that has to go down after another, wherever the two stand (over: the other item): you on the ferry's foredeck, and the lift
      // bridge's span, raised over the ferry passing under it
      for (const e of list) {
        const o = e.item && e.item.over;
        if (!o) continue;
        // one item, or a few (the ferry's hull and cabin, under the lift bridge's raised span)
        for (const q of list) if (Array.isArray(o) ? o.includes(q.item) : q.item === o) { if (e.key < q.key + 1) e.key = q.key + 1; if (!Array.isArray(o)) break; }
      }
      if (api.onList) api.onList(list, W, H, time);
      for (const it of list) if (it.mark) it.hide = hiddenBelow(it.px, it.py, sn, cs, 96, 12);
      // whatever is up on a bridge deck goes on after the part of the deck it's on, and whatever passes right under it, a boat or a car under
      // a viaduct, goes on before it
      // a spine's fifth number, if it has one, is how far out from the middle the deck reaches; a railway's is narrow
      const under = (o, px, py) => {
        const [ax, ay, bx, by, reach = 1.9] = o.spine, x = px / U, y = py / U, dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(x - ax - dx * t, y - ay - dy * t) < reach;
      };
      if (decks.length) for (const it of list) {
        if (it.o) {
          // something a job put up on a deck, a barrier across a bridge, goes on after the part of the deck it stands on, like anything riding
          // there. Not the bridge's own walls: whoever's on the bridge goes in front of the far one
          if (!it.o.deck) {
            const s0 = it.o;
            if (s0.placed && s0.low > 8) for (const q of decks) { const o = q.o; if (q.key >= it.key && Math.abs(s0.low - o.top) < 14 && Math.abs(s0.px - o.px) < o.hx + s0.hx && Math.abs(s0.py - o.py) < o.hy + s0.hy) it.key = q.key + .01; }
            continue;
          }
          // a lower deck that passes under a higher one, the railway's under the expressway, goes on before it too
          for (const q of decks) if (q !== it && q.o.spine && it.o.top < q.o.top - 30 && q.key < it.key && under(q.o, it.o.px, it.o.py)) it.key = q.key - .01;
          continue;
        }
        for (const q of decks) {
          const o = q.o;
          if (q.key >= it.key && it.z > o.top - 14 && Math.abs(it.px - o.px) < o.hx + 14 && Math.abs(it.py - o.py) < o.hy + 14) it.key = q.key + .01;
          else if (o.spine && it.z < o.top - 30 && q.key < it.key && under(o, it.px, it.py)) it.key = q.key - .01;
        }
      }
      /* shadows of things that move */
      const lookHere = Look.lookAtPixel(hx, hy), sunX = lookHere.sx * cs - lookHere.sy * sn, sunY = (lookHere.sx * sn + lookHere.sy * cs) * TILT;
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.clearRect(0, 0, W, H);
      for (const it of list) {
        if (!it.dyn || it.noShadow || it.hide > it.z + HIDE_SLACK) continue;
        const m = it.m, ang = it.yaw + cam.yaw, ca = Math.cos(ang) * it.k, sa = Math.sin(ang) * it.k, sil = silhouette(m), len = Math.min(m.h * it.k * .7, 18);
        for (let z = 0; z < len; z += api.light ? 4 : 2) {
          sc.setTransform(ca, sa * TILT, -sa, ca * TILT, it.sx + sunX * z, it.sy - it.z + sunY * z);
          sc.drawImage(sil, m.dx, m.dy);
        }
      }
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.globalCompositeOperation = 'source-in';
      sc.fillStyle = lookHere.shadeInk || '#26304a';
      sc.fillRect(0, 0, W, H);
      sc.globalCompositeOperation = 'source-over';
      g.globalAlpha = .34 * (.3 + .7 * Look.now.sun);
      g.drawImage(shade, 0, 0);
      g.globalAlpha = 1;
      list.sort((p, q) => p.key - q.key);
      /* the wet road in the rain mirrors what stands on it */
      const rain = Look.now.rain;
      if (rain > .02 && !api.light) {
        wc.setTransform(1, 0, 0, 1, 0, 0);
        wc.clearRect(0, 0, W, H);
        for (const t of near) {
          if (!t.wet) continue;
          const dx = t.i * TS - EDGE - cx, dy = t.j * TS - EDGE - cy;
          wc.setTransform(cs, b, -sn, d, ox + dx * cs - dy * sn, oy + (dx * sn + dy * cs) * TILT - t.wetZ);
          wc.drawImage(t.wet, 0, 0);
        }
        rc.setTransform(1, 0, 0, 1, 0, 0);
        rc.globalCompositeOperation = 'source-over';
        rc.clearRect(0, 0, W, H);
        for (const it of list) {
          if (it.mark || it.sy < -30 || it.sy > H + 60 || (!it.dyn && it.o.flat)) continue;
          const m = it.dyn ? it.m : it.o.model, whole = !it.dyn && it.o.kind === 0, ang = (it.dyn ? it.yaw : whole ? 0 : it.o.turn * TAU / 8) + cam.yaw, k = it.dyn ? it.k : it.o.scale || 1, ca = Math.cos(ang) * k, sa = Math.sin(ang) * k, ground = it.dyn ? it.z : it.o.base;
          let e = it.sx, f = it.sy;
          if (whole) { const dx = m.des.gx - it.o.px, dy = m.des.gy - it.o.py; e += dx * cs - dy * sn; f += (dx * sn + dy * cs) * TILT; }
          // height above the ground of the bottom slice, which for a building is below the ground
          if (it.hide > ground + 8) continue;
          const low = whole ? m.oz - ground : m.oz * k, ddx = whole ? 0 : m.dx, ddy = whole ? 0 : m.dy;
          for (let z = 0; z < m.h; z++) {
            const up = low + z * k;
            if (up > 26) break;
            if (up < 0 || !m.used[z]) continue;
            rc.setTransform(ca, sa * TILT, -sa, ca * TILT, e, f - ground + up);
            rc.drawImage(m.atlas, m.ax[z], m.ay[z], m.bw[z], m.bh[z], ddx + m.bx[z], ddy + m.by[z], m.bw[z], m.bh[z]);
          }
        }
        rc.setTransform(1, 0, 0, 1, 0, 0);
        rc.globalCompositeOperation = 'destination-in';
        rc.drawImage(wetLayer, 0, 0);
        rc.globalCompositeOperation = 'source-over';
        g.globalAlpha = .62 * Math.min(1, rain * 1.4);
        for (let y = 0; y < H; y += 2) { const q = Math.round(Math.sin(y * .7 + time * 5) * .9); g.drawImage(mirror, 0, y, W, 2, q, y, W, 2); }
        g.globalAlpha = 1;
      }
      if (api.onGround) api.onGround(g, W, H, time);
      g.setTransform(1, 0, 0, 1, 0, 0);
      /* now the stacks */
      let drawn = 0;
      const heroKey = hero ? ((hx - cx) * sn + (hy - cy) * cs) * TILT : 1e9;
      const lights = Look.now.lights;
      let newLit = 0;
      for (const it of list) {
        // a mark on the road
        if (it.mark) { if (it.hide <= it.z + 6) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(it.mark, it.sx - 8, it.sy - 8); } continue; }
        if (it.dyn) {
          // sq: squashed (below 1) or stretched, wider as it squashes; tip: rocked forward (or back), each slice a little further along its length.
          // Only the rider's own vehicle, with the arcade feel (prompt 44)
          // sq: things in a moving group (traffic, sheep, gulls) have none, which is 1. Without it, they had no place at all, which only showed
          // drawn slice by slice: the ready-made pictures don't use it (0.267v)
          const m = it.m, ang = it.yaw + cam.yaw, sq = it.sq || 1, wide = sq === 1 ? 1 : 1 / Math.sqrt(sq), k = it.k, ca = Math.cos(ang) * k * wide, sa = Math.sin(ang) * k * wide, lean = it.lean ? it.lean * .34 * Math.cos(ang) : 0, A = ca, B = sa * TILT, C = -sa, D = ca * TILT;
          // roll: a true tilt to its own right (or left), the sine of the angle: each slice goes a little further towards its side, so it shows
          // from behind too, where the follow camera sits. Only the rider's own vehicle, on two wheels (prompts 77 and 78)
          const tx = (it.tip ? it.tip * Math.cos(ang) : 0) - (it.roll ? it.roll * Math.sin(ang) : 0), ty = (it.tip ? it.tip * Math.sin(ang) * TILT : 0) + (it.roll ? it.roll * Math.cos(ang) * TILT : 0);
          if (api.sprites && !it.hero && !it.lean) {
            const from = Math.max(0, Math.ceil((it.hide - HIDE_SLACK - it.z - m.oz * k) / k));
            if (from >= m.h) continue;
            const sp = spriteOf(m, ang, k, 0, 0, m.dx, m.dy, null, from);
            if (sp) {
              g.setTransform(1, 0, 0, 1, 0, 0);
              g.drawImage(sp.s.c, sp.x, sp.y, sp.w, sp.h, Math.round(it.sx + sp.left), Math.round(it.sy - it.z - m.oz * k + sp.top), sp.w, sp.h);
              drawn++;
              continue;
            }
          }
          for (let z = 0; z < m.h; z++) {
            if (!m.used[z] || it.z + (m.oz + z) * k < it.hide - HIDE_SLACK) continue;
            g.setTransform(A, B, C, D, it.sx + z * k * (lean + tx), it.sy - it.z - (m.oz + z) * k * sq + z * k * ty);
            g.drawImage(m.atlas, m.ax[z], m.ay[z], m.bw[z], m.bh[z], m.dx + m.bx[z], m.dy + m.by[z], m.bw[z], m.bh[z]);
            drawn++;
          }
          continue;
        }
        const o = it.o, m = o.model;
        // what's just come stacks itself up, and what's going comes down, a slice at a time
        let slices = m.h;
        if (o.growAt !== undefined) {
          const t = (time - o.growAt) / .8;
          if (t >= 1 || t < 0) o.growAt = undefined; else slices = Math.ceil(m.h * CP.smooth(t));
        } else if (o.goneAt !== undefined) {
          const t = (time - o.goneAt) / .8;
          if (t >= 1 || t < 0) { o.dead = true; continue; }
          slices = Math.ceil(m.h * (1 - CP.smooth(t)));
        }
        // anything between the camera and the rider turns see-through
        let wantFade = 1, e = it.sx, f = it.sy, ang = cam.yaw, k = 1;
        if (o.kind === 0) {
          const dx = m.des.gx - o.px, dy = m.des.gy - o.py;
          e += dx * cs - dy * sn;
          f += (dx * sn + dy * cs) * TILT;
        } else { ang += o.turn * TAU / 8; k = o.scale; f -= o.base; }
        if (m.h > 14 && !o.flat && it.key > heroKey + 1 && !api.elsewhere) {
          // a building is as wide as it is. A tree or a snowman only counts if Biscuit is really behind it
          const whole = o.kind === 0, rx = hsx - it.sx, ry = hsy - 8 - (it.sy - (whole ? o.base + m.oz : o.base) - m.h * k / 2), wide = whole ? o.hx + 18 : 13, tall = m.h * k / 2 + (whole ? o.hy * TILT + 6 : 2);
          if (Math.abs(rx) < wide && Math.abs(ry) < tall) wantFade = .34;
        }
        o.fade += (wantFade - o.fade) * .14;
        const zero = o.kind === 0 ? m.oz : m.oz * k, ca = Math.cos(ang) * k, sa = Math.sin(ang) * k, A = ca, B = sa * TILT, C = -sa, D = ca * TILT, ddx = o.kind === 0 ? 0 : m.dx, ddy = o.kind === 0 ? 0 : m.dy;
        const target = o.fade < .97 ? fc : g;
        if (o.fade < .97) { fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, W, H); }
        // the lights come on a few blocks at a time, which is how it goes in a real town
        // glass: the lit panes, or the block's dark picture when that's all it has yet. dark: its dark picture, once the lights are fully on
        let glass = null, dark = null;
        if (lights > .02 && m.litPx) {
          // api.plainNight: for checking, the old way, the block and then its panes, however dark it is
          const plain = lights < 1 || api.plainNight;
          if (!plain) dark = m.dark || (newLit < 6 ? (newLit++, darkAtlas(m)) : null);
          glass = dark || m.lit || (plain && newLit < 6 ? (newLit++, litAtlas(m)) : m.dark || null);
        }
        const worldLow = o.kind === 0 ? m.oz : o.base + m.oz * k;
        // not doing anything clever: one picture. A big block turns about its middle, so that small steps of angle stay small at its corners.
        // Something long that's been cut into pieces, like a wall or a bridge, stays in slices, because its pieces have to meet exactly
        if (api.sprites && m.h > 3 && slices === m.h && !o.clip) {
          const from = Math.max(0, Math.ceil((it.hide - HIDE_SLACK - worldLow) / k));
          if (from >= m.h) continue;
          const px = o.kind === 0 ? m.w / 2 : 0, py = o.kind === 0 ? m.d / 2 : 0, day = lights < .99 || !glass ? spriteOf(m, ang, k, px, py, ddx, ddy, null, from) : null, lit = glass ? spriteOf(m, ang, k, px, py, ddx, ddy, glass, from) : null;
          if (day || lit) {
            const qx = e + A * px + C * py, qy = f - zero + B * px + D * py;
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalAlpha = o.fade < .97 ? o.fade : 1;
            if (day) g.drawImage(day.s.c, day.x, day.y, day.w, day.h, Math.round(qx + day.left), Math.round(qy + day.top), day.w, day.h);
            if (lit) { if (day) g.globalAlpha *= lights; g.drawImage(lit.s.c, lit.x, lit.y, lit.w, lit.h, Math.round(qx + lit.left), Math.round(qy + lit.top), lit.w, lit.h); }
            g.globalAlpha = 1;
            drawn++;
            continue;
          }
        }
        for (let z = 0; z < slices; z++) {
          if (!m.used[z] || worldLow + z * k < it.hide - HIDE_SLACK) continue;
          target.setTransform(A, B, C, D, e, f - zero - z * k);
          // fully dark, a slice with a window in it is one picture. Before that it's the block, and its lit panes over it as strong as the lights are
          if (dark && m.litZ[z]) target.drawImage(dark, m.ax[z], m.ay[z], m.bw[z], m.bh[z], ddx + m.bx[z], ddy + m.by[z], m.bw[z], m.bh[z]);
          else {
            target.drawImage(m.atlas, m.ax[z], m.ay[z], m.bw[z], m.bh[z], ddx + m.bx[z], ddy + m.by[z], m.bw[z], m.bh[z]);
            if (glass && m.litZ[z]) { target.globalAlpha = lights; target.drawImage(glass, m.ax[z], m.ay[z], m.bw[z], m.bh[z], ddx + m.bx[z], ddy + m.by[z], m.bw[z], m.bh[z]); target.globalAlpha = 1; }
          }
          drawn++;
        }
        if (o.fade < .97) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = o.fade; g.drawImage(faded, 0, 0); g.globalAlpha = 1; }
      }
      stats.slices += drawn;
      stats.objects = list.length;
      g.setTransform(1, 0, 0, 1, 0, 0);
      /* the wires between the poles */
      g.fillStyle = lights > .5 ? '#141826' : '#2c2a36';
      g.globalAlpha = .5;
      for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
        const list2 = wires[cj * GW + ci];
        if (!list2) continue;
        for (let n = 0; n < list2.length; n += 6) {
          const ax = list2[n] - cx, ay = list2[n + 1] - cy, bx = list2[n + 3] - cx, by = list2[n + 4] - cy;
          drawWire(ox + ax * cs - ay * sn, oy + (ax * sn + ay * cs) * TILT - list2[n + 2], ox + bx * cs - by * sn, oy + (bx * sn + by * cs) * TILT - list2[n + 5], 4, W, H);
        }
      }
      g.globalAlpha = 1;
      /* puffs, sparks and the like */
      for (const it of particles) {
        const set = it.set, data = set.data, col = it.colour, css = `rgb(${col & 255},${col >> 8 & 255},${col >> 16 & 255})`;
        g.fillStyle = css;
        for (let n = 0; n < set.count; n++) {
          const at = n * 8, dx = data[at] * U - cx, dy = data[at + 1] * U - cy, r = Math.max(.6, data[at + 4] * U), sx = ox + dx * cs - dy * sn, sy = oy + (dx * sn + dy * cs) * TILT - data[at + 2] * U;
          g.globalAlpha = data[at + 7] * .85;
          const q = Math.round(r * 2);
          g.fillRect(Math.round(sx - r), Math.round(sy - r), q, q);
        }
      }
      g.globalAlpha = 1;
      g.setTransform(1, 0, 0, 1, 0, 0);
      Look.clouds(g, W, H, time);
      Look.weather(g, W, H, cs, sn, ox, oy, cx, cy, time, hx, hy);
      /* evening worlds: everything is dimmed except where lights reach */
      const amb = Look.now.ambient;
      if (amb[0] < 250 || amb[1] < 250 || amb[2] < 250) {
        lg.setTransform(1, 0, 0, 1, 0, 0);
        lg.globalCompositeOperation = 'source-over';
        lg.globalAlpha = 1;
        lg.fillStyle = `rgb(${amb[0] | 0},${amb[1] | 0},${amb[2] | 0})`;
        lg.fillRect(0, 0, W, H);
        const halos = [], paneOn = lights > .02;
        // lights aren't hidden by what's in front of them, so a window's glow would show on a nearer building's roof. Each building of the city,
        // as a box (occluders: [x0, y0, x1, y1, foot, top] in units), and is a light at (wx, wy), at (sx, sy) in the picture, behind one? The ground
        // under that point of the picture is a line, and along it a box covers the picture from its top down to its foot: the light's hidden if
        // any of that is nearer than it is
        const boxes = [];
        if (paneOn && api.occluders) for (const b of api.occluders) {
          const mx = (b[0] + b[2]) / 2 * U - cx, my = (b[1] + b[3]) / 2 * U - cy, bx = ox + mx * cs - my * sn, r = Math.hypot(b[2] - b[0], b[3] - b[1]) * U / 2 + 2;
          if (bx < -r || bx > W + r) continue;
          boxes.push({ x0: b[0] * U, x1: b[2] * U, y0: b[1] * U, y1: b[3] * U, z0: b[4] * U, z1: b[5] * U, cx: bx, r });
        }
        /* Which boxes reach each strip of the picture, 32 pixels wide, so that a light only asks about the ones in its own strip. Asking
           about every box for every lamp and window was four hundred thousand questions a frame in the city after dark (0.252v). A box
           that isn't in a light's strip is one the first test below would have turned away, so the answer is the same */
        const STRIP = 32, strips = [], stripOf = x => Math.max(0, Math.min(strips.length - 1, Math.floor(x / STRIP))) || 0;
        if (boxes.length) {
          for (let c = Math.ceil(W / STRIP); c >= 0; c--) strips.push([]);
          for (const b of boxes) for (let c = stripOf(b.cx - b.r), e = stripOf(b.cx + b.r); c <= e; c++) strips[c].push(b);
        }
        const behind = (wx, wy, sx, sy) => {
          const tp = (wx - cx) * sn + (wy - cy) * cs, xp = cx + (sx - ox) * cs, yp = cy - (sx - ox) * sn;
          for (const b of strips[stripOf(sx)]) {
            if (Math.abs(sx - b.cx) > b.r) continue;
            let t0 = Math.max(tp + 2, (sy + b.z0 - oy) / TILT), t1 = (sy + b.z1 - oy) / TILT;
            if (Math.abs(sn) > 1e-6) { const a = (b.x0 - xp) / sn, c = (b.x1 - xp) / sn; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); } else if (xp < b.x0 || xp > b.x1) continue;
            if (Math.abs(cs) > 1e-6) { const a = (b.y0 - yp) / cs, c = (b.y1 - yp) / cs; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); } else if (yp < b.y0 || yp > b.y1) continue;
            if (t0 <= t1) return true;
          }
          return false;
        };
        // and the same for anything else that throws light, a car's headlights: at (wx, wy) in map pixels, wz up
        api.lightHidden = boxes.length ? (wx, wy, wz = 0) => { const dx = wx - cx, dy = wy - cy; return behind(wx, wy, ox + dx * cs - dy * sn, oy + (dx * sn + dy * cs) * TILT - wz); } : null;
        for (const it of list) {
          // the marks on the road show up after dark too
          if (it.mark) { if (it.hide <= it.z + 6 && !(api.lightHidden && api.lightHidden(it.px, it.py, it.z))) { lg.globalAlpha = .9; lg.drawImage(lightSprite([255, 255, 255]), it.sx - 9, it.sy - 7, 18, 14); } continue; }
          if (it.dyn) continue;
          const o = it.o, m = o.model;
          if (!m.spots.length && !(paneOn && m.panes.length)) continue;
          const yaw = o.kind === 1 ? o.turn * TAU / 8 : 0, ca = Math.cos(yaw), sa = Math.sin(yaw), k = o.scale || 1;
          const shine = (q, pool, poolK, hot, glow) => {
            const mx = o.kind === 0 ? m.des.gx + q.x - o.px : (m.dx + q.x) * k, my = o.kind === 0 ? m.des.gy + q.y - o.py : (m.dy + q.y) * k, wx = mx * ca - my * sa, wy = mx * sa + my * ca, nxW = q.nx * ca - q.ny * sa, nyW = q.nx * sa + q.ny * ca;
            const px = it.sx + wx * cs - wy * sn, py = it.sy + (wx * sn + wy * cs) * TILT, zz = (o.kind === 0 ? 0 : o.base) + (m.oz + q.z) * k, facing = nxW * sn + nyW * cs;
            if (zz < it.hide - HIDE_SLACK) return;
            // a window or a lamp behind a nearer building gives no light that can be seen
            if (o.kind === 0 && boxes.length && behind(o.px + wx, o.py + wy, px, py - zz)) return;
            const gx2 = px + (nxW * cs - nyW * sn) * 12, gy2 = py + (nxW * sn + nyW * cs) * 12 * TILT - o.base;
            const warm = Look.glowOf(q.c);
            // a window on the far side of a building throws its light behind it, where the building hides it: lights aren't hidden by what's
            // in front of them, so its pool would show on the roof
            // and its pool on the ground, unless that's where a nearer building stands in the way
            if (poolK && (facing > 0 || (!q.nx && !q.ny)) && !(o.kind === 0 && boxes.length && behind(o.px + wx + nxW * 12, o.py + wy + nyW * 12, gx2, gy2))) {
              lg.globalAlpha = poolK;
              lg.drawImage(lightSprite(warm.pool), gx2 - pool, gy2 - pool * TILT, pool * 2, pool * 2 * TILT);
            }
            if (facing > -.2 || (!q.nx && !q.ny)) {
              lg.globalAlpha = hot;
              lg.drawImage(lightSprite(warm.hot), px - 6, py - zz - 6, 12, 12);
              if (glow && o.kind === 1) halos.push([px, py - zz, lightSprite(warm.pool)]);
            }
          };
          for (const q of m.spots) shine(q, 22, .34, 1, true);
          // windows give a little light. Only one in three throws any on the ground, which is plenty, and keeps a whole town cheap
          if (paneOn) m.panes.forEach((q, n) => shine(q, 13, n % 3 ? 0 : .26 * lights, lights, false));
        }
        if (api.onLight) api.onLight(lg, lightSprite, W, H, time);
        if (hero) {
          const q = hero.model, fx2 = Math.cos(q[3]), fy2 = Math.sin(q[3]), dx = q[0] * U + fx2 * 28 - cx, dy = q[1] * U + fy2 * 28 - cy, sx = ox + dx * cs - dy * sn, sy = oy + (dx * sn + dy * cs) * TILT - q[2] * U, sp = lightSprite([255, 232, 180]);
          lg.globalAlpha = .7;
          lg.drawImage(sp, sx - 28, sy - 28 * TILT, 56, 56 * TILT);
          lg.globalAlpha = .9;
          lg.drawImage(sp, hsx - 26, hsy - 26 - 7, 52, 52);
        }
        lg.globalAlpha = 1;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'multiply';
        g.drawImage(lightmap, 0, 0);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = .34;
        for (const h of halos) g.drawImage(h[2], h[0] - 13, h[1] - 13, 26, 26);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
      Look.afterLight(g, W, H, cs, sn, ox, oy, cx, cy, time);
      if (api.onTop) { g.setTransform(1, 0, 0, 1, 0, 0); api.onTop(g, W, H, time); }
      // keep memory in check: drop what's far away now and then
      if (frameNo % 240 === 0) {
        for (let k = 0; k < tiles.length; k++) {
          const t = tiles[k];
          if (t && t.ready && !t.empty && frameNo - (t.seen || 0) > 1200) dropTile(t);
        }
      }
      if (frameNo % 30 === 0 && atlasUsed > api.atlasLimit) evict(cx, cy, api.atlasLimit);
      // with WebGL, everything written down this frame is drawn now. Copying pictures to the graphics card counts as making them
      if (be) { be.end(); picMs += be.last.ms; stats.draws = be.last.draws; stats.uploaded = be.last.uploaded; }
      // for the frame meter: the whole frame, the building in it, and the pictures made in it (all in milliseconds), and the models' pictures (in pixels)
      const took = performance.now() - t0;
      stats.ms = took; stats.build = spent; stats.pics = picMs; stats.picN = picN; stats.atlas = atlasUsed;
      if (!sync) cost += (took - spent - cost) * .1;
    },
  };
  return api;
})();
