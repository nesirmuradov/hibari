/* The small round map in the corner. It turns with the camera, so what's up on it is what's up on the screen. Each delivery is a dot in its
   own colour, kept to the rim when it's too far to show, with its trail on the way there. The ring round it is the time of day: the sun goes
   over the top through the daylight, and the moon under the bottom through the night. */
'use strict';
CP.Minimap = (() => {
  const INK = '#2b2430', DAY_BAND = '#f6cf6a', NIGHT_BAND = '#3a4274', SEA = '#3a9fd6', SHALLOW = '#6fcfe2', M = CONTENT.tuning.minimap;
  let canvas = null, g = null, size = 0, base = null, mask = null, ring = null, inner = 0, band = 0, baseBridges = '';
  // which of the roads that start broken (a bridge that's down) are still shut: the maps are drawn again when that changes
  const bridges = () => CP.Land.roads.lines.filter(r => r.closedKey).map(r => (CP.Land.roads.closed.has(r.closedKey) ? 0 : 1)).join('');
  // the stretch of a road over the water that isn't there yet, from one bank to the other
  const broken = (road, n) => road.closedKey && CP.Land.roads.closed.has(road.closedKey) && CP.Land.roads.bridges.some(b => b.road === road && n >= b.from && n <= b.to);
  // you, on any map: Biscuit seen from above with the parcel crate on the back, so nothing else could be mistaken for it. It points along +x
  const RIDER_SIZE = 19, riders = new Map(), RIDER = { red: '#e23a2e', dark: '#a62c28', crate: '#f0c660', helmet: '#ffffff', tyre: '#1e1a24' };
  const css = c => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  const riderAt = (x, y) => {
    const side = Math.abs(y);
    if (Math.hypot(x + .6, y) < 2.1) return RIDER.helmet;
    if (x > 3 && x < 4.3 && side < 3.9) return INK;
    if (x > 3.6 && x < 7.2 && side < 1.2) return RIDER.tyre;
    if (x > -3.4 && x < 3.8 && side < 2.3) return side > 1.5 ? RIDER.dark : RIDER.red;
    if (x > -7.2 && x < -3 && side < 2.8) return RIDER.crate;
    return null;
  };
  function riderSprite(angle) {
    const TURNS = 32, turn = ((Math.round(angle / (Math.PI * 2) * TURNS) % TURNS) + TURNS) % TURNS;
    let c = riders.get(turn);
    if (c) return c;
    c = newCanvas(RIDER_SIZE, RIDER_SIZE);
    const x = c.getContext('2d'), a = turn / TURNS * Math.PI * 2, cs = Math.cos(-a), sn = Math.sin(-a), full = [], mid = (RIDER_SIZE - 1) / 2;
    for (let j = 0; j < RIDER_SIZE; j++) for (let i = 0; i < RIDER_SIZE; i++) {
      const px = i - mid, py = j - mid, colour = riderAt(px * cs - py * sn, px * sn + py * cs);
      if (colour) { full[j * RIDER_SIZE + i] = colour; }
    }
    // a white edge, then a dark one, so it stands out on anything
    const near = (i, j, r) => { for (let b = -r; b <= r; b++) for (let e = -r; e <= r; e++) if (Math.abs(e) + Math.abs(b) <= r && full[(j + b) * RIDER_SIZE + i + e]) return true; return false; };
    for (let j = 0; j < RIDER_SIZE; j++) for (let i = 0; i < RIDER_SIZE; i++) {
      if (full[j * RIDER_SIZE + i]) { x.fillStyle = full[j * RIDER_SIZE + i]; x.fillRect(i, j, 1, 1); } else if (near(i, j, 1)) { x.fillStyle = '#ffffff'; x.fillRect(i, j, 1, 1); } else if (near(i, j, 2)) { x.fillStyle = INK; x.fillRect(i, j, 1, 1); }
    }
    riders.set(turn, c);
    return c;
  }
  const paint = s => { const v = parseInt(s.slice(1), 16); return (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; };
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // the island from above, in plain colours, two pixels to a unit, with the roads drawn on
  function buildBase() {
    const L = CP.Land, Look = CP.Look, VX = L.VX, VY = L.VY, c = newCanvas(VX, VY), x = c.getContext('2d'), im = x.createImageData(VX, VY), px = new Uint32Array(im.data.buffer), G = L.ground, F = PLAN.fuji;
    const sea = paint(SEA), shallow = paint(SHALLOW), snow = paint('#ffffff'), slope = paint('#7c88ba'), ice = paint('#b9e3f4');
    for (let r = 0, k = 0; r < VY; r++) for (let q = 0; q < VX; q++, k++) {
      const s = L.S[k], ux = q / 2, uy = r / 2;
      if (L.WET[k]) { px[k] = shallow; continue; }
      if (L.iceAt(q * 8, r * 8)) { px[k] = ice; continue; }
      if (s <= 0) { px[k] = s > -2.5 ? shallow : sea; continue; }
      const look = Look.at(ux, uy), near = F ? Math.hypot(ux - F.x, uy - F.y) / F.r : 9;
      if (near < 1) px[k] = near < .54 ? snow : slope;
      else if (s < .6) px[k] = look.sand[1];
      else if (G.decal[Math.min(G.GH - 1, r * 3) * G.GW + Math.min(G.GW - 1, q * 3)] === 1) px[k] = look.verge[0];
      else if (L.MT[k] > .9) px[k] = look.rock[0];
      else px[k] = L.FOR[k] > .4 ? look.forest[1] : look.grass[1];
    }
    x.putImageData(im, 0, 0);
    x.lineJoin = x.lineCap = 'round';
    const pass = (extra, colour) => {
      for (const road of L.roads.lines) {
        x.lineWidth = road.half / 4 + extra;
        x.strokeStyle = road.kind === 'pier' ? '#b8834c' : colour;
        x.beginPath();
        road.line.forEach((p, n) => { if (n && !(broken(road, n) && broken(road, n - 1))) x.lineTo(p[0] / 8, p[1] / 8); else x.moveTo(p[0] / 8, p[1] / 8); });
        x.stroke();
      }
    };
    pass(1.6, 'rgba(40,34,48,.6)');
    pass(0, '#fff4d6');
    // the railway: a line in its own colour, softened as on the paper map (prompt 18), with pale dashes. Its stations are drawn on top, upright
    for (const rail of L.rails.lines) {
      x.beginPath();
      rail.line.forEach((p, n) => (n ? x.lineTo : x.moveTo).call(x, p[0] / 8, p[1] / 8));
      if (rail.loop) x.closePath();
      x.lineWidth = 2.2;
      x.strokeStyle = `rgb(${CP.softColour(rail.colour || [90, 78, 88]).join(',')})`;
      x.stroke();
      x.lineWidth = .9;
      x.strokeStyle = '#fff4d6';
      x.setLineDash([2, 2]);
      x.stroke();
      x.setLineDash([]);
    }
    return c;
  }
  // what's fixed about the round frame, made again when the size changes
  function buildFrame() {
    const Sky = CP.Sky, C = size / 2, y0 = Sky.DAY / Sky.CYCLE;
    band = Math.max(4, Math.round(size * .055));
    inner = C - band - 1;
    mask = newCanvas(size, size);
    ring = newCanvas(size, size);
    const a = mask.getContext('2d'), b = ring.getContext('2d');
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const dx = x + .5 - C, dy = y + .5 - C, r = Math.hypot(dx, dy);
      if (r > C - .2) continue;
      a.fillRect(x, y, 1, 1);
      if (r < inner) continue;
      // noon at the top, so the daylight fills the top of the ring and the night the bottom
      const f = ((Math.atan2(dx, -dy) / (Math.PI * 2) + y0 / 2) % 1 + 1) % 1;
      b.fillStyle = r > C - 1.3 || r < inner + 1 ? INK : f < y0 ? DAY_BAND : NIGHT_BAND;
      b.fillRect(x, y, 1, 1);
    }
  }
  return {
    rider: riderSprite,
    bridges,
    // you on the map are the same colours as you on the road
    paintRider(body, dark, shell) {
      // asked on every lean and pedal step: the little pictures are only thrown away when a colour has really changed (0.277v)
      const a = css(body), b = css(dark), c = css(shell);
      if (RIDER.red === a && RIDER.dark === b && RIDER.helmet === c) return;
      RIDER.red = a;
      RIDER.dark = b;
      RIDER.helmet = c;
      riders.clear();
    },
    init(parent) {
      canvas = CP.UI.el('canvas', '', parent);
      canvas.id = 'minimap';
      canvas.onclick = () => CP.UI.toggleMap();
      g = canvas.getContext('2d');
    },
    // the same size of pixel as the picture
    fit() {
      if (!canvas || !CP.Stack.scale) return;
      const want = Math.max(64, Math.round(M.size * CP.view.u / CP.Stack.scale / 2) * 2);
      if (want === size) return;
      size = want;
      canvas.width = canvas.height = size;
      buildFrame();
    },
    draw(world) {
      if (!size) return;
      if (!base || baseBridges !== bridges()) { base = buildBase(); baseBridges = bridges(); }
      const m = world.moped, Sky = CP.Sky, post = CP.Post, folk = world.folk, cam = CP.Stack.cam, cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), C = size / 2, z = inner / M.reach, k = z / CP.U, q = z / 2, e = C - (m.x * cs - m.y * sn) * k, f = C - (m.x * sn + m.y * cs) * k;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      g.fillStyle = SEA;
      g.fillRect(0, 0, size, size);
      g.imageSmoothingEnabled = true;
      g.setTransform(q * cs, q * sn, -q * sn, q * cs, e, f);
      g.drawImage(base, 0, 0);
      // a little darker after dark, the same as everything else
      g.setTransform(1, 0, 0, 1, 0, 0);
      const dark = 1 - Sky.sun();
      if (dark > .02) { g.fillStyle = `rgba(14, 18, 54, ${dark * .34})`; g.fillRect(0, 0, size, size); }
      // the trails
      g.setTransform(k * cs, k * sn, -k * sn, k * cs, e, f);
      g.lineJoin = g.lineCap = 'round';
      // the one you're following in full, over the others, which are thin (the audit of 10 November, 3.1)
      if (post.trailsOn()) for (const full of [false, true]) for (const t of world.guide.trails) {
        if (!!t.full !== full) continue;
        const { xs, ys, n } = t.line;
        g.beginPath();
        g.moveTo(xs[t.at], ys[t.at]);
        for (let a = t.at + 6; a < n; a += 6) g.lineTo(xs[a], ys[a]);
        g.lineTo(xs[n - 1], ys[n - 1]);
        g.lineWidth = (full ? 2.6 : 1.6) / k;
        g.strokeStyle = full ? INK : 'rgba(43, 36, 48, .45)';
        g.stroke();
        g.lineWidth = (full ? 1.2 : .7) / k;
        g.strokeStyle = t.colour;
        g.stroke();
      }
      // the trains, each a short bar in its line's colour, so you can see one coming
      for (const run of world.railway.runs) for (const t of run.live()) {
        const a = t.items[0] && t.items[0].at, b = t.items[t.items.length - 1].at;
        if (!a || !b || Math.abs(a.x - m.x) > M.reach * CP.U * 1.5 || Math.abs(a.y - m.y) > M.reach * CP.U * 1.5) continue;
        for (const [w, colour] of [[5, INK], [3, `rgb(${CP.softColour(run.rail.colour).join(',')})`]]) {
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.lineWidth = w / k;
          g.strokeStyle = colour;
          g.stroke();
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      // a dot: square, in keeping with the rest. held: it stays on the rim when it's too far to show
      const dot = (x, y, colour, r, held, img = null) => {
        const dx = (x - m.x) * k, dy = (y - m.y) * k, limit = inner - r - 1;
        let sx = dx * cs - dy * sn, sy = dx * sn + dy * cs;
        const d = Math.hypot(sx, sy);
        if (d > limit) { if (!held) return; sx *= limit / d; sy *= limit / d; }
        const X = Math.round(C + sx), Y = Math.round(C + sy);
        // the waypoint is its pin instead (prompt 84)
        if (img) { g.drawImage(img, X - (img.width >> 1), Y - (img.height >> 1)); return; }
        g.fillStyle = INK;
        g.fillRect(X - r - 1, Y - r - 1, r * 2 + 3, r * 2 + 3);
        g.fillStyle = colour;
        g.fillRect(X - r, Y - r, r * 2 + 1, r * 2 + 1);
      };
      // what you could pick up, small. Then where you're going, on top
      if (post.inBox().length) for (const b of folk.openBoxes()) dot(b.x, b.y, '#d8432c', 1, false);
      for (const job of post.heldByAnyone()) { const p = folk.people[job.source]; dot(p.x, p.y, '#fff7e0', 1, false); }
      if (post.canSpend()) dot(folk.shed.x, folk.shed.y, CONTENT.tuning.trail.shed, 1, false);
      for (const t of world.guide.trails) if (t.key === 'pin') dot(t.x, t.y, t.colour, 6, true, CP.Icons.get('pin')); else dot(t.x, t.y, t.colour, 2, true);
      // a waypoint no road goes to yet has no trail, but its pin still shows
      const pin = post.state.waypoint;
      if (pin && !world.guide.trails.some(t => t.key === 'pin')) dot(pin.x, pin.y, CONTENT.tuning.trail.pin, 6, true, CP.Icons.get('pin'));
      // the stations, each a little train in its line's colour, and the ferry's open ports, a white anchor on blue, upright as the map turns
      // (prompt 20: before, a station was a tiny square, and the ports weren't there at all)
      const icon = (x, y, paint) => {
        const dx = (x - m.x) * k, dy = (y - m.y) * k, sx = dx * cs - dy * sn, sy = dx * sn + dy * cs;
        if (Math.hypot(sx, sy) > inner - 6) return;
        paint(Math.round(C + sx), Math.round(C + sy));
      };
      for (const run of world.railway.runs) {
        const body = `rgb(${run.rail.colour.join(',')})`;
        for (const st of run.rail.stations) icon(st.mid[0], st.mid[1], (X, Y) => {
          g.fillStyle = INK; g.fillRect(X - 4, Y - 4, 9, 9);
          g.fillStyle = body; g.fillRect(X - 3, Y - 3, 7, 6);
          g.fillStyle = '#fff4d6'; g.fillRect(X - 2, Y - 2, 2, 2); g.fillRect(X + 1, Y - 2, 2, 2);
          g.fillStyle = '#f6cf6a'; g.fillRect(X - 2, Y + 1, 1, 1); g.fillRect(X + 2, Y + 1, 1, 1);
        });
      }
      for (const p of world.ferry.ports) if (world.ferry.isOpen(p)) icon(p.x, p.y, (X, Y) => {
        g.fillStyle = INK; g.fillRect(X - 4, Y - 4, 9, 9);
        g.fillStyle = '#2f5f9e'; g.fillRect(X - 3, Y - 3, 7, 7);
        g.fillStyle = '#fff4d6';
        g.fillRect(X, Y - 3, 1, 5); g.fillRect(X - 1, Y - 2, 3, 1);
        g.fillRect(X - 2, Y + 1, 1, 1); g.fillRect(X + 2, Y + 1, 1, 1); g.fillRect(X - 1, Y + 2, 3, 1);
      });
      // a torii you haven't ridden through yet, when you're close enough to go and look
      for (const q2 of CP.Props.gates) {
        if (post.gateFound(q2.id)) continue;
        const dx = (q2.x - m.x) * k, dy = (q2.y - m.y) * k, sx = dx * cs - dy * sn, sy = dx * sn + dy * cs;
        if (Math.hypot(sx, sy) > inner - 4) continue;
        const X = Math.round(C + sx), Y = Math.round(C + sy);
        g.fillStyle = INK;
        g.fillRect(X - 4, Y - 3, 9, 7);
        g.fillStyle = '#e23a2e';
        g.fillRect(X - 3, Y - 2, 7, 1);
        g.fillRect(X - 2, Y - 1, 1, 3);
        g.fillRect(X + 2, Y - 1, 1, 3);
      }
      // and a lost page, if you're nearly on top of it
      for (const q2 of world.pages.list) {
        if (post.pageFound(q2.id)) continue;
        const dx = (q2.x - m.x) * k, dy = (q2.y - m.y) * k, sx = dx * cs - dy * sn, sy = dx * sn + dy * cs;
        if (Math.hypot(sx, sy) > inner * .6) continue;
        const X = Math.round(C + sx), Y = Math.round(C + sy);
        g.fillStyle = INK;
        g.fillRect(X - 2, Y - 3, 5, 7);
        g.fillStyle = '#fbf5e6';
        g.fillRect(X - 1, Y - 2, 3, 5);
      }
      // and a camera you haven't used yet, when you're close enough to go and look
      for (const q2 of world.photos.list) {
        if (post.stickerOf(q2.id)) continue;
        const dx = (q2.x - m.x) * k, dy = (q2.y - m.y) * k, sx = dx * cs - dy * sn, sy = dx * sn + dy * cs;
        if (Math.hypot(sx, sy) > inner * .8) continue;
        const X = Math.round(C + sx), Y = Math.round(C + sy);
        g.fillStyle = INK;
        g.fillRect(X - 4, Y - 3, 9, 7);
        g.fillStyle = '#d9a13e';
        g.fillRect(X - 3, Y - 2, 7, 5);
        g.fillStyle = '#8fb7dc';
        g.fillRect(X - 1, Y - 1, 3, 3);
      }
      // only what's inside the frame stays, and the frame goes on top
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(mask, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.drawImage(ring, 0, 0);
      g.imageSmoothingEnabled = false;
      // you in the middle, with a ring going out from you so the eye finds you at once, and the sun or the moon on its way round
      const pulse = (performance.now() / 1400) % 1;
      g.imageSmoothingEnabled = true;
      g.strokeStyle = `rgba(255, 255, 255, ${(1 - pulse) * .85})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(C, C, 7 + pulse * 9, 0, 6.283);
      g.stroke();
      g.imageSmoothingEnabled = false;
      const you = riderSprite(m.heading + cam.yaw);
      g.drawImage(you, Math.round(C - you.width / 2), Math.round(C - you.height / 2));
      const a = (Sky.into() / Sky.CYCLE - Sky.DAY / Sky.CYCLE / 2) * Math.PI * 2, mid = inner + band / 2, im = CP.Icons.get(Sky.night() ? 'moon' : 'sun');
      g.drawImage(im, Math.round(C + Math.sin(a) * mid - im.width / 2), Math.round(C - Math.cos(a) * mid - im.height / 2));
    },
  };
})();
