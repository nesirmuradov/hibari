/* Your helmet, in a card of its own, with every sticker on it. Nothing else in the game is made like this: the world is piles of slices, which only turn one way,
   and a helmet has to turn every way. So it's worked out a pixel at a time, as an egg-shaped shell with a place cut out for your face. Its colours are
   the ones you paint it in Genzo's shed. x is forward, y is to its left, and z is up, the same as Biscuit. */
'use strict';
CP.Helmet = (() => {
  const N = 128, REACH = 1.28, LIFT = .14; // how many pixels across the picture is, how much of the helmet's own size that takes in, and how far up its middle is
  const A = 1, B = .93, C = .9, AA = A * A, BB = B * B, CC = C * C;   // the shell
  const FACE = .88, BROW = .34, HEM = -.62;                            // where it stops: how far round the face goes, and how high, and the bottom edge
  const V = { x: .82, z: .38, a: .42, b: .6, c: .045, from: .56 };     // the peak over your eyes
  const LIGHT = (() => { const l = [-.5, .62, .6], n = Math.hypot(...l); return l.map(v => v / n); })();
  const SHINE = (() => { const h = [LIGHT[0], LIGHT[1], LIGHT[2] + 1], n = Math.hypot(...h); return h.map(v => v / n); })();
  const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), TONES = 6;
  const INK = 0xFF30242B, PAPER = [255, 252, 244], TRIM = [62, 54, 70], LINER = [66, 52, 50], LINER2 = [84, 66, 58], SNAP = [216, 176, 92];
  // where a sticker goes: how far round from the front, how far up, how big, and a little crooked, the way a person sticks one on. In a set place, so it never looks a mess
  const place = (lon, lat, size) => {
    const a = lon * Math.PI / 180, b = lat * Math.PI / 180, tilt = (CP.hash(lon, lat) - .5) * .18, c = [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)], e = [-Math.sin(a), Math.cos(a), 0];
    const n = [c[1] * e[2] - c[2] * e[1], c[2] * e[0] - c[0] * e[2], c[0] * e[1] - c[1] * e[0]], ct = Math.cos(tilt), st = Math.sin(tilt);
    return { lon: a, lat: b, size, c, u: e.map((v, k) => v * ct + n[k] * st), v: n.map((w, k) => w * ct - e[k] * st) };
  };
  const SLOTS = [];
  for (const side of [1, -1]) for (const [lon, lat, size] of [[68, 8, .28], [107, 8, .28], [146, 8, .28], [40, 46, .25], [90, 46, .25], [140, 46, .25]]) SLOTS.push(place(side * lon, lat, size));
  const OLD = place(180, 26, .3);
  const clamp8 = v => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
  const colour = (r, g, b, light) => ((255 << 24) | (clamp8(b * light) << 16) | (clamp8(g * light) << 8) | clamp8(r * light)) >>> 0;
  // the old sticker: the shrine under Fuji, drawn the way somebody's cheap film would have seen it, and then forty years of weather
  function oldPicture(clear) {
    const size = 64, c = document.createElement('canvas'), g = c.getContext('2d'), box = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    c.width = c.height = size;
    box('#7fb6de', 0, 0, size, size);
    g.fillStyle = '#5f7898';
    g.beginPath(); g.moveTo(2, 46); g.lineTo(34, 8); g.lineTo(62, 46); g.fill();
    g.fillStyle = '#f4f6fa';
    g.beginPath(); g.moveTo(25, 19); g.lineTo(34, 8); g.lineTo(43, 19); g.lineTo(39, 23); g.lineTo(36, 19); g.lineTo(32, 24); g.lineTo(29, 19); g.fill();
    box('#eef2f6', 0, 44, size, 20);
    box('#2f6a58', 44, 40, 4, 8); box('#2f6a58', 56, 38, 5, 10); box('#2f6a58', 3, 39, 4, 9);
    // the gate, and the little hall behind it
    box('#c8402c', 12, 32, 22, 3); box('#c8402c', 14, 37, 18, 2); box('#c8402c', 16, 34, 3, 20); box('#c8402c', 27, 34, 3, 20);
    box('#3f5f50', 37, 37, 18, 5); box('#efe6d6', 40, 42, 12, 8); box('#c8402c', 44, 44, 4, 6);
    const im = g.getImageData(0, 0, size, size), d = im.data, fade = clear ? .46 : .86;
    for (let y = 0, n = 0; y < size; y++) for (let x = 0; x < size; x++, n += 4) {
      const f = Math.min(1, fade + (CP.fbm(x * .11, y * .11, 2) - .5) * .28 + (CP.hash(x, y) - .5) * .08);
      d[n] += (232 - d[n]) * f; d[n + 1] += (222 - d[n + 1]) * f; d[n + 2] += (198 - d[n + 2]) * f;
    }
    g.putImageData(im, 0, 0);
    return c;
  }
  const pixelsOf = c => ({ data: c.getContext('2d').getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height });
  // works it all out for one way round. look: the helmet's colours. pics: what's on it, slot by slot
  function draw(ctx, img, buf, yaw, pitch, look, pics, old) {
    const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch), Fx = cb * ca, Fy = cb * sa, Fz = sb, Rx = -sa, Ry = ca, Ux = -sb * ca, Uy = -sb * sa, Uz = cb, dx = -Fx, dy = -Fy, dz = -Fz;
    const a = dx * dx / AA + dy * dy / BB + dz * dz / CC, av = dx * dx / (V.a * V.a) + dy * dy / (V.b * V.b) + dz * dz / (V.c * V.c), half = N / 2;
    const [sr, sg, sb2] = look.shell, [tr, tg, tb] = look.stripe;
    // how much light a way of facing gets, in steps, with the dots between one step and the next
    const lit = (nx, ny, nz, gain, dither) => {
      const vx = nx * Rx + ny * Ry, vy = nx * Ux + ny * Uy + nz * Uz, vz = nx * Fx + ny * Fy + nz * Fz, diff = Math.max(0, vx * LIGHT[0] + vy * LIGHT[1] + vz * LIGHT[2]);
      let l = Math.floor((.6 + .52 * diff) * TONES + dither) / TONES;
      if (vz < .26) l *= .84;
      return l * gain;
    };
    buf.fill(0);
    for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) {
      const sx = (i + .5 - half) / half * REACH, sy = -(j + .5 - half) / half * REACH, ox = Rx * sx + Ux * sy + Fx * 4, oy = Ry * sx + Uy * sy + Fy * 4, oz = Uz * sy + Fz * 4 + LIFT;
      // the peak, and the shell
      let tv = Infinity;
      {
        const qx = (ox - V.x) / V.a, qy = oy / V.b, qz = (oz - V.z) / V.c, b = 2 * (qx * dx / V.a + qy * dy / V.b + qz * dz / V.c), c = qx * qx + qy * qy + qz * qz - 1, disc = b * b - 4 * av * c;
        if (disc > 0) { const t = (-b - Math.sqrt(disc)) / (2 * av); if (ox + dx * t > V.from) tv = t; }
      }
      const b = 2 * (ox * dx / AA + oy * dy / BB + oz * dz / CC), c = ox * ox / AA + oy * oy / BB + oz * oz / CC - 1, disc = b * b - 4 * a * c;
      let t1 = Infinity, t2 = Infinity;
      if (disc > 0) { const r = Math.sqrt(disc); t1 = (-b - r) / (2 * a); t2 = (-b + r) / (2 * a); }
      if (tv === Infinity && t1 === Infinity) continue;
      const dither = DITHER[(j & 3) * 4 + (i & 3)];
      // it's in front of the shell. Or the shell has a hole just here, and it's in front of whatever's inside
      if (tv < t1) {
        const hy = oy + dy * tv, hz = oz + dz * tv, qx = (ox + dx * tv - V.x) / (V.a * V.a), qy = hy / (V.b * V.b), qz = (hz - V.z) / (V.c * V.c), n = Math.hypot(qx, qy, qz);
        buf[p] = colour(tr, tg, tb, lit(qx / n, qy / n, qz / n, 1, dither));
        continue;
      }
      const hx = ox + dx * t1, hy = oy + dy * t1, hz = oz + dz * t1, part = cutAt(hx, hy, hz);
      if (part === 0) {
        // the underside of the peak
        if (tv < t2) { buf[p] = colour(tr * .6, tg * .6, tb * .6, lit(0, 0, -1, 1, dither)); continue; }
        // inside: the far wall, unless you're looking straight out through the other hole
        const ix = ox + dx * t2, iy = oy + dy * t2, iz = oz + dz * t2;
        if (cutAt(ix, iy, iz) === 0) continue;
        const check = (Math.floor(Math.atan2(iy, ix) * 5) + Math.floor(iz * 7)) & 1 ? LINER : LINER2, nn = Math.hypot(ix / AA, iy / BB, iz / CC);
        buf[p] = colour(check[0], check[1], check[2], lit(-ix / AA / nn, -iy / BB / nn, -iz / CC / nn, .78, dither));
        continue;
      }
      const qx = hx / AA, qy = hy / BB, qz = hz / CC, nn = Math.hypot(qx, qy, qz), nx = qx / nn, ny = qy / nn, nz = qz / nn, ux = hx / A, uy = hy / B, uz = hz / C;
      let r = sr, g = sg, bl = sb2, gloss = true, shadow = 1;
      if (part === 1) { r = TRIM[0]; g = TRIM[1]; bl = TRIM[2]; gloss = false; } else {
        // a stripe down the middle, and the press-studs for the strap
        if (Math.abs(hy) < .125) { r = tr; g = tg; bl = tb; }
        if (Math.abs(ux) < .1 && Math.abs(uz + .42) < .11 && Math.hypot(ux, uz + .42) < .1) { r = SNAP[0]; g = SNAP[1]; bl = SNAP[2]; }
        // what's stuck on it
        for (let k = -1; k < SLOTS.length; k++) {
          const q = k < 0 ? OLD : SLOTS[k], pic = k < 0 ? old : pics[k];
          if (!pic || ux * q.c[0] + uy * q.c[1] + uz * q.c[2] < .6) continue;
          const du = (ux * q.u[0] + uy * q.u[1] + uz * q.u[2]) / q.size, dv = (ux * q.v[0] + uy * q.v[1] + uz * q.v[2]) / q.size, au = Math.abs(du), av2 = Math.abs(dv);
          if (au > 1.09 || av2 > 1.09) continue;
          const round = au > .84 && av2 > .84 && (au - .84) * (au - .84) + (av2 - .84) * (av2 - .84) > .0256;
          if (au > 1 || av2 > 1 || round) { shadow = .84; continue; }
          gloss = false;
          shadow = 1;
          if (au > .86 || av2 > .86) { r = PAPER[0]; g = PAPER[1]; bl = PAPER[2]; } else {
            const ix = Math.min(pic.w - 1, (du / .86 * .5 + .5) * pic.w | 0), iy = Math.min(pic.h - 1, (.5 - dv / .86 * .5) * pic.h | 0), at = (iy * pic.w + ix) * 4;
            r = pic.data[at]; g = pic.data[at + 1]; bl = pic.data[at + 2];
          }
          break;
        }
      }
      const vx = nx * Rx + ny * Ry, vy = nx * Ux + ny * Uy + nz * Uz, vz = nx * Fx + ny * Fy + nz * Fz, shine = vx * SHINE[0] + vy * SHINE[1] + vz * SHINE[2], l = lit(nx, ny, nz, shadow, dither);
      if (gloss && shine > .975) { const w = shine > .988 ? .9 : .5; r += (255 - r) * w; g += (255 - g) * w; bl += (255 - bl) * w; buf[p] = colour(r, g, bl, 1); } else buf[p] = colour(r, g, bl, l);
    }
    // a dark line round the edge, the same as everything else on the card
    for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) {
      if (buf[p] !== 0) continue;
      const solid = v => v !== 0 && v !== INK;
      if ((i > 0 && solid(buf[p - 1])) || (i < N - 1 && solid(buf[p + 1])) || (j > 0 && solid(buf[p - N])) || (j < N - 1 && solid(buf[p + N]))) buf[p] = INK;
    }
    ctx.putImageData(img, 0, 0);
  }
  // 0: nothing there, 1: the dark edging, 2: the shell
  function cutAt(x, y, z) {
    if (z < HEM) return 0;
    const phi = Math.atan2(Math.abs(y) / B, x / A), r = phi / FACE, brow = BROW - .1 * r * r * r * r;
    if (phi < FACE && z < brow) return 0;
    if (z < HEM + .08) return 1;
    if (phi < FACE + .09 && z < brow + .08) return 1;
    return 2;
  }
  return {
    // fromBag: it goes back to the bag afterwards
    open(fromBag) {
      const UI = CP.UI, { el, button } = UI, Post = CP.Post, S = CONTENT.ui.stickers, G = CONTENT.garage, look = G.helmets.find(q => q.id === Post.state.helmet) || G.helmets[0], clear = Post.did('h1');
      const done = () => { UI.closePanel(); if (fromBag) UI.openBag(); };
      let yaw = 2.5, pitch = .34, aim = null, still = 0, spin = 0, dragging = false, lastX = 0, lastY = 0, stale = true;
      const keys = e => {
        if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'KeyH') done();
        // the keys nudge it round
        if (e.code === 'ArrowLeft') aim = { yaw: yaw - .5, pitch };
        if (e.code === 'ArrowRight') aim = { yaw: yaw + .5, pitch };
        if (e.code === 'ArrowUp') aim = { yaw, pitch: CP.clamp(pitch + .35, -1.2, 1.2) };
        if (e.code === 'ArrowDown') aim = { yaw, pitch: CP.clamp(pitch - .35, -1.2, 1.2) };
      };
      const box = UI.openPanel(S.title, keys), wrap = el('div', 'helmetwrap', box), left = el('div', 'helmetleft', wrap), right = el('div', 'helmetright', wrap), canvas = document.createElement('canvas');
      box.classList.add('helmetpanel');
      canvas.id = 'helmetview';
      canvas.width = canvas.height = N;
      left.append(canvas);
      el('small', 'muted', left, S.drag);
      const ctx = canvas.getContext('2d'), img = ctx.createImageData(N, N), buf = new Uint32Array(img.data.buffer), oldCanvas = oldPicture(clear), old = pixelsOf(oldCanvas), pics = [];
      // the pictures, once they've loaded
      PLAN.photos.forEach((q, k) => {
        const picture = Post.stickerOf(q.id);
        if (!picture) return;
        const im = new Image();
        im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); pics[k] = pixelsOf(c); stale = true; };
        im.src = picture;
      });
      // every sticker there is to find, and the one you've picked
      const grid = el('div', 'stickergrid', right), about = el('div', 'stickerlook', right), tiles = [];
      const pick = (k, turn) => {
        tiles.forEach((t, n) => t.classList.toggle('on', n === k + 1));
        about.textContent = '';
        const slot = k < 0 ? OLD : SLOTS[k], id = k < 0 ? null : PLAN.photos[k].id, picture = k < 0 ? oldCanvas.toDataURL() : Post.stickerOf(id), words = el('div', 'words', null);
        if (picture) { const im = new Image(); im.src = picture; im.className = 'stickerimg'; about.append(im); }
        about.append(words);
        if (k < 0) { el('span', '', words, clear ? S.names.fuji : S.old.name); el('small', 'muted', words, clear ? S.old.after : S.old.before); } else if (picture) el('span', '', words, S.names[id]);
        else el('small', 'muted', words, S.unknown);
        if (turn) aim = { yaw: slot.lon, pitch: slot.lat * .75 };
      };
      for (let k = -1; k < PLAN.photos.length; k++) {
        const picture = k < 0 ? oldCanvas.toDataURL() : Post.stickerOf(PLAN.photos[k].id), tile = button(grid, picture ? '' : '?', () => pick(k, true), 'stickertile');
        tile.tabIndex = -1;
        if (picture) { const im = new Image(); im.src = picture; tile.append(im); }
        tiles.push(tile);
      }
      pick(-1, false);
      const row = el('div', 'gap wrap', box);
      el('small', 'muted', row, S.count(Post.stickersFound(), PLAN.photos.length));
      button(row, fromBag ? CONTENT.ui.bag.back : CONTENT.ui.close, done);
      if (!Post.stickersFound()) el('small', 'muted', box, S.help);
      // turn it with a finger or the mouse. Let go, and after a moment it goes back to turning slowly on its own
      canvas.addEventListener('pointerdown', e => { dragging = true; aim = null; lastX = e.clientX; lastY = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch { /* it still turns without it */ } e.preventDefault(); });
      canvas.addEventListener('pointermove', e => {
        if (!dragging) return;
        const k = 6 / canvas.getBoundingClientRect().width;
        yaw -= (e.clientX - lastX) * k;
        pitch = CP.clamp(pitch + (e.clientY - lastY) * k, -1.2, 1.2);
        lastX = e.clientX; lastY = e.clientY;
        stale = true;
      });
      const release = () => { dragging = false; still = 1.6; };
      canvas.addEventListener('pointerup', release);
      canvas.addEventListener('pointercancel', release);
      let last = performance.now();
      const frame = now => {
        if (!canvas.isConnected) return;
        requestAnimationFrame(frame);
        const dt = Math.min(.05, (now - last) / 1000);
        last = now;
        api.turn(dt);
      };
      const api = {
        turn(dt) {
          if (aim) {
            const off = Math.atan2(Math.sin(aim.yaw - yaw), Math.cos(aim.yaw - yaw)), k = 1 - Math.exp(-dt * 7);
            yaw += off * k;
            pitch += (aim.pitch - pitch) * k;
            stale = true;
            if (Math.abs(off) < .004 && Math.abs(aim.pitch - pitch) < .004) { aim = null; still = 3; }
          } else if (!dragging) {
            still -= dt;
            spin += (still > 0 ? -spin : .42 - spin) * Math.min(1, dt * 3);
            if (spin > .001) { yaw += spin * dt; stale = true; }
          }
          if (stale) { draw(ctx, img, buf, yaw, pitch, look, pics, old); stale = false; }
        },
        show(y, p) { yaw = y; pitch = p; aim = null; still = 1e9; spin = 0; stale = true; api.turn(0); },
      };
      this.view = api;
      api.turn(0);
      requestAnimationFrame(frame);
      CP.Audio.page();
    },
  };
})();
