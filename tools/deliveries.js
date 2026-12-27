/* Every delivery on one page, for reading the game's jobs and words through and marking edits (prompts 39 and 40). It has to run in the
   game's own page, because the rides are measured on the game's own roads and the pictures are the game's own: its icons, its people, its
   places and its map. With the picture saver writing into the design folder:
     python3 tools/save-pictures.py design 5331
   open the game on a test address (not the user's own save), close the title card, and paste:
     (0, eval)(await (await fetch('tools/deliveries.js?' + Date.now())).text()); window.__d = Deliveries.make();
   It takes up to a minute (it photographs every place), so wait on the promise: `await window.__d`. That writes design/deliveries.html.
   The page: a ledger of all the jobs down the left, one delivery laid out in the middle (who, what, where, how far, how long, what it pays,
   and every line as a speech bubble), and the map with the real road on the right. "Compare" puts all 76 side by side, "Everyone" is who's
   who, "Scenes" is the story's own cards. Every line can be changed where it stands, and "Copy edits" lists the changes for content.js.
   Nothing in the game uses this file. */
'use strict';
window.Deliveries = {
  port: 5331,
  time: 1000,
  // what's known about every job, with its ride measured on the roads
  gather() {
    const L = CP.Land, U = CP.U, R = CP.Route, T = CONTENT.tuning, jobs = CONTENT.jobs, byId = new Map(jobs.map(j => [j.id, j])), pace = T.pilot.pace;
    // every job that has to be done before this one opens
    const before = new Map();
    const need = id => {
      if (before.has(id)) return before.get(id);
      const s = new Set(); before.set(id, s);
      for (const n of (byId.get(id) || {}).needs || []) { s.add(n); for (const m of need(n)) s.add(m); }
      return s;
    };
    // where somebody is when this job opens: a few people move once an earlier job is done
    const spot = (who, job) => { const p = PLAN.people[who]; if (!p) return null; const s = p.sit && need(job.id).has(p.sit.after) ? p.sit : p; return { x: s.x, y: s.y }; };
    // four places have no name of their own in the game's words
    const OTHER = { postoffice: 'the post office', pond: 'the duck pond', mill: 'the mill', cabin: 'the cabin' }, named = id => CONTENT.ui.places[id] || OTHER[id] || id;
    const placeOf = (x, y) => {
      let best = null;
      for (const q of PLAN.places) { const d = Math.hypot(q.x - x, q.y - y) - (q.r || 0); if (!best || d < best.d) best = { d, id: q.id }; }
      return best ? (best.d <= 3 ? '' : 'near ') + named(best.id) : '';
    };
    const REGION = { west: 'Farmlands', desert: 'Tea Hills', snow: 'White Hills', city: 'Old Town and Minato' };
    const regionOf = (x, y) => { const l = L.landAt(x, y); return (l && REGION[l.id]) || 'The isles'; };
    const secs = (a, b) => { const s = R.seconds(a.x * U, a.y * U, b.x * U, b.y * U); return Number.isFinite(s) ? s : Math.hypot(a.x - b.x, a.y - b.y) * U / pace; };
    // the road itself, from one to the other, in units, with a point every unit or so
    const r1 = v => Math.round(v * 10) / 10;
    const road = (a, b) => {
      const pts = [[a.x, a.y]];
      let way = [];
      try { way = R.way(a.x * U, a.y * U, b.x * U, b.y * U) || []; } catch (e) { way = []; }
      for (const p of way) { const q = [r1(p[0] / U), r1(p[1] / U)], l = pts[pts.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= 1.2) pts.push(q); }
      pts.push([b.x, b.y]);
      return pts;
    };
    const key = p => p.x.toFixed(1) + ',' + p.y.toFixed(1);
    const office = { x: PLAN.boxes[0][0], y: PLAN.boxes[0][1] }, out = [];
    jobs.forEach((j, k) => {
      const drop = spot(j.to, j), parcel = CONTENT.parcels[j.parcel] || {}, size = parcel.size || [1, 1], boxes = parcel.slots || 1;
      if (!drop) return;
      let pick = null, how = 'person', farthest = 0;
      if (j.source === 'box') {
        how = 'box';
        // any open post box hands over any open letter, so the shortest ride is from the box nearest the address, and the longest from the
        // one furthest off
        let best = Infinity;
        for (const b of PLAN.boxes) { if (b[2] && !need(j.id).has(b[2])) continue; const s = secs({ x: b[0], y: b[1] }, drop); if (s < best) { best = s; pick = { x: b[0], y: b[1] }; } if (s > farthest) farthest = s; }
      } else if (j.source === 'blue') how = 'bag';
      // the puppy isn't handed over: he's found where he's hiding, and then follows you back
      else if (parcel.puppy && PLAN.mochi) { how = 'find'; pick = { x: PLAN.mochi.x, y: PLAN.mochi.y }; }
      else pick = spot(j.source, j);
      // a spoken line is its words, or { text, choices } since 0.278v: here only the words
      const words = list => (list ? list.map(l => (typeof l === 'string' ? l : l.text)) : null);
      const from = pick || office, s = secs(from, drop), extra = j.extra || 0, pay = T.coins + Math.max(0, boxes - 1) * T.coinsPerBox;
      out.push({
        n: k + 1, id: j.id, parcel: j.parcel, icon: parcel.icon || j.parcel, parcelName: parcel.name || j.parcel, size, boxes, meter: parcel.meter || '', bulky: !!parcel.bulky, passenger: !!parcel.passenger, puppy: !!parcel.puppy,
        letter: /letter/i.test(j.parcel), source: j.source, how, from: j.from, to: j.to, toName: (CONTENT.people[j.to] || {}).name || j.to, needs: j.needs || [], until: j.until || '',
        flags: ['stops', 'scene', 'hands'].filter(f => j[f]), extra,
        pick, drop, pickSnap: pick ? key(pick) : '', dropSnap: key(drop), pickPlace: pick ? placeOf(pick.x, pick.y) : '', dropPlace: placeOf(drop.x, drop.y), region: regionOf(drop.x, drop.y),
        seconds: s, metres: s * pace / U, metresFar: farthest * pace / U, swiftFar: Math.max(T.swiftLeast, (farthest + extra) * T.swiftFactor), straight: Math.hypot(from.x - drop.x, from.y - drop.y), ride: s * pace / 208, swift: Math.max(T.swiftLeast, (s + extra) * T.swiftFactor), pay: [pay, pay + 2 * T.coinsPerStamp],
        route: road(from, drop),
        address: j.address, give: words(j.give), read: j.read || null, note: j.note || null, thanks: words(j.thanks), hurt: words(j.hurt),
      });
    });
    const people = {};
    for (const [id, p] of Object.entries(CONTENT.people)) { const at = PLAN.people[id]; people[id] = { name: p.name || id, lines: p.lines || [], after: p.after || {}, place: at ? placeOf(at.x, at.y) : '', region: at ? regionOf(at.x, at.y) : '' }; }
    return {
      version: CONTENT.ui.version, made: new Date().toISOString().slice(0, 10), size: [PLAN.width, PLAN.height], jobs: out, people, crowd: CONTENT.crowdLines, story: CONTENT.story,
      places: PLAN.places.map(q => ({ name: named(q.id).replace(/^the /, ''), x: q.x, y: q.y })),
    };
  },
  // the line of content.js each job starts on, so it's quick to find by hand
  async lines() {
    const text = await (await fetch('content.js?' + Date.now())).text(), out = {};
    for (const j of CONTENT.jobs) { const at = text.indexOf(`{ id: '${j.id}',`); if (at >= 0) out[j.id] = text.slice(0, at).split('\n').length; }
    return out;
  },
  /* ---------- the game's own pictures ---------- */
  // the little pictures of what's carried
  icons() {
    const out = {};
    for (const name of new Set([...Object.values(CONTENT.parcels).map(p => p.icon), 'letter'])) { const c = name && CP.Icons.get(name); if (c && c.toDataURL) out[name] = c.toDataURL('image/png'); }
    return out;
  },
  // everybody, standing, as the game builds them: drawn big, then cut close
  faces(yaw = 1.1) {
    const out = {}, folk = CP.world.folk, W = 120, H = 150, big = document.createElement('canvas');
    big.width = W; big.height = H;
    const g = big.getContext('2d', { willReadFrequently: true });
    const draw = mesh => {
      CP.Stack.drawModel(g, mesh, W, H, yaw, .94, 3);
      const d = g.getImageData(0, 0, W, H).data;
      let l = W, r = -1, t = H, b = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
      if (r < 0) return null;
      const c = document.createElement('canvas');
      c.width = r - l + 3; c.height = b - t + 3;
      c.getContext('2d').drawImage(big, l - 1, t - 1, c.width, c.height, 0, 0, c.width, c.height);
      return c.toDataURL('image/png');
    };
    for (const [id, p] of Object.entries(folk.people)) { if (!p.stand) continue; try { const u = draw(p.stand); if (u) out[id] = u; } catch (e) { /* no picture of this one */ } }
    if (folk.mochi && folk.mochi.sitMesh) try { const u = draw(folk.mochi.sitMesh); if (u) out.mochi = u; } catch (e) { /* no picture of him */ }
    return out;
  },
  // a photograph of a place, with the camera where the game usually has it. x, y in units
  snap(x, y, w = 156, h = 104) {
    const S = CP.Stack, U = CP.U;
    CP.world.look(x * U, y * U, -Math.PI / 2 + .42);
    CP.Look.now.rain = 0;
    S.sync = true; S.render(this.time); S.sync = false;
    const at = S.spot(x * U, y * U, CP.Land.heightAt(x * U, y * U)), c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(S.canvas, Math.round(at.x - w / 2), Math.round(at.y - h * .64), w, h, 0, 0, w, h);
    return c.toDataURL('image/webp', .9);
  },
  // the islands from straight above in the colours each part really has, the way the game's own paper map is made, `scale` pixels to a unit
  map(scale = 3) {
    const L = CP.Land, Look = CP.Look, U = CP.U, W = PLAN.width, H = PLAN.height, c = document.createElement('canvas'), o = { z: 0, top: 0, side: 0, wet: 0 };
    c.width = W * scale; c.height = H * scale;
    const g = c.getContext('2d'), img = g.createImageData(c.width, c.height), px = new Uint32Array(img.data.buffer), step = U / scale, SEA = 0xFFC8A02A;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
      const x = Math.floor((i + .5) * step), y = Math.floor((j + .5) * step);
      Look.pixel(x, y, Look.roadsFor(Math.floor(x / 64), Math.floor(y / 64)), o);
      px[j * c.width + i] = o.top ? (o.top | 0xFF000000) >>> 0 : SEA;
    }
    g.putImageData(img, 0, 0);
    const k = scale / U;
    g.lineCap = 'round'; g.lineJoin = 'round';
    // the road bridges, which the ground doesn't show
    for (const { road, from, to } of L.roads.bridges) {
      if (road.kind === 'pier') continue;
      g.strokeStyle = road.kind === 'lane' ? '#c8b48c' : road.bridge === 'stone' ? '#b94a3c' : '#6a6672';
      g.lineWidth = road.half * 2 * k;
      g.beginPath();
      for (let n = from; n <= to; n++) (n > from ? g.lineTo : g.moveTo).call(g, road.line[n][0] * k, road.line[n][1] * k);
      g.stroke();
    }
    // the railway, each line in its own colour, with a faint dark edge so a light one shows on the grass
    for (const rail of L.rails.lines) {
      g.beginPath();
      rail.line.forEach((p, n) => (n ? g.lineTo : g.moveTo).call(g, p[0] * k, p[1] * k));
      if (rail.loop) g.closePath();
      g.strokeStyle = 'rgba(52, 44, 58, .35)'; g.lineWidth = 2.6 * scale / 2; g.stroke();
      const col = rail.colour || [78, 70, 80];
      g.strokeStyle = `rgb(${(CP.softColour ? CP.softColour(col) : col).join(',')})`; g.lineWidth = 1.5 * scale / 2; g.stroke();
    }
    return c.toDataURL('image/jpeg', .9);
  },
  html(data) {
    const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(new RegExp('[' + String.fromCharCode(8232, 8233) + ']', 'g'), '');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Delivery Artist: every delivery</title>\n'
      + '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
      + '<link href="https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&family=DotGothic16&family=Klee+One:wght@400;600&display=swap" rel="stylesheet">\n'
      + '<style>' + this.css + '</style>\n</head>\n<body>\n<div id="app"></div>\n<script>(function ' + this.page.toString() + ')(' + json + ');</' + 'script>\n</body>\n</html>\n';
  },
  async make(name = 'deliveries.html') {
    const t0 = performance.now(), data = this.gather(), clock = CP.Post.state.clock;
    data.lines = await this.lines();
    data.icons = this.icons();
    data.faces = this.faces();
    data.map = this.map();
    // one photograph of every place something is picked up or handed over, in the middle of a dry day
    CP.Post.state.clock = 100;
    for (let k = 0; k < 8; k++) CP.step(1 / 30);
    data.snaps = {};
    for (const j of data.jobs) for (const [k, p] of [[j.pickSnap, j.pick], [j.dropSnap, j.drop]]) if (k && p && !data.snaps[k]) data.snaps[k] = this.snap(p.x, p.y);
    CP.world.look(null);
    CP.Post.state.clock = clock;
    const html = this.html(data), r = await fetch(`http://127.0.0.1:${this.port}/${name}`, { method: 'POST', body: 'data:text/html;base64,' + btoa(unescape(encodeURIComponent(html))) });
    return { saved: r.status, jobs: data.jobs.length, faces: Object.keys(data.faces).length, snaps: Object.keys(data.snaps).length, icons: Object.keys(data.icons).length, kb: Math.round(html.length / 1024), seconds: Math.round((performance.now() - t0) / 1000) };
  },
  css: `
:root {
  --paper: #fbf5e6; --ink: #2b2430; --muted: #7c7064; --red: #d8432c; --gold: #f6cf6a; --sea: #2a9ad2;
  --desk: color-mix(in oklch, var(--paper) 78%, #a58a5c);
  --sheet: color-mix(in oklch, var(--paper) 94%, #fff8e0);
  --hair: color-mix(in oklch, var(--ink) 16%, var(--paper));
  --wash: color-mix(in oklch, var(--ink) 6%, var(--paper));
  --px: 2px;
  --frame: 0 calc(var(--px) * -1) 0 var(--ink), 0 var(--px) 0 var(--ink), calc(var(--px) * -1) 0 0 var(--ink), var(--px) 0 0 var(--ink);
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 24px; --s6: 32px; --s7: 48px;
  --display: 'DotGothic16', ui-monospace, Menlo, monospace;
  --body: 'BIZ UDPGothic', 'Hiragino Sans', 'Yu Gothic UI', 'Helvetica Neue', sans-serif;
  --hand: 'Klee One', 'Hiragino Maru Gothic ProN', 'Bradley Hand', cursive;
}
* { box-sizing: border-box; }
html { background: var(--desk); }
body { margin: 0; color: var(--ink); font: 14px/1.5 var(--body); -webkit-font-smoothing: antialiased; }
img { image-rendering: pixelated; }
button, select, input { font: inherit; color: inherit; }
[hidden] { display: none !important; }
button:focus-visible, select:focus-visible, .tab:focus-visible { outline: 2px solid var(--red); outline-offset: 2px; }
#app { min-height: 100vh; display: flex; flex-direction: column; }

/* the top: the name, and the four ways of looking */
.top { display: flex; align-items: center; gap: var(--s5); padding: var(--s3) var(--s5); background: var(--ink); color: var(--paper); position: sticky; top: 0; z-index: 4; }
.top h1 { font: 400 20px/1 var(--display); margin: 0; display: flex; align-items: center; gap: var(--s3); white-space: nowrap; }
.top h1 img { width: 24px; height: 24px; }
.top .ver { font-size: 12px; color: color-mix(in oklch, var(--paper) 70%, var(--ink)); white-space: nowrap; }
.tabs { display: flex; gap: var(--s2); margin-left: auto; }
.tab { font: 400 16px/1 var(--display); background: none; border: 0; color: var(--paper); padding: var(--s2) var(--s3); cursor: pointer; }
.tab:hover { background: color-mix(in oklch, var(--paper) 16%, var(--ink)); }
.tab[aria-selected=true] { background: var(--gold); color: var(--ink); }

/* the desk: the ledger, the delivery in front of you, and the map on the wall */
.desk { display: grid; grid-template-columns: 300px minmax(0, 1fr) minmax(360px, 34%); gap: var(--s5); padding: var(--s5); align-items: start; flex: 1; }
.ledger { position: sticky; top: 64px; max-height: calc(100vh - 88px); display: flex; flex-direction: column; background: var(--paper); box-shadow: var(--frame); }
.find { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s2); padding: var(--s3); border-bottom: 2px solid var(--ink); }
.find input { grid-column: 1 / -1; }
.find input, .find select { background: var(--sheet); border: 1px solid var(--ink); border-radius: 0; padding: 6px 8px; min-width: 0; }
.find input:focus, .find select:focus { outline: 2px solid var(--gold); outline-offset: 0; }
.tally { grid-column: 1 / -1; font-size: 12px; color: var(--muted); }
.rows { list-style: none; margin: 0; padding: 0 0 var(--s2); overflow-y: auto; overscroll-behavior: contain; }
.rows .head { font: 400 12px/1 var(--display); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); padding: var(--s4) var(--s3) var(--s1); display: flex; align-items: center; gap: var(--s2); }
.rows .head i { width: 8px; height: 8px; background: var(--tone); display: block; }
.row { width: 100%; display: grid; grid-template-columns: 28px minmax(0, 1fr) 64px; gap: var(--s2); align-items: center; text-align: left; background: none; border: 0; padding: 6px var(--s3); cursor: pointer; }
.row:hover { background: var(--gold); }
.row[aria-current=true] { background: var(--ink); color: var(--paper); }
.row .ico { width: 24px; height: 24px; }
.row .what { font: 400 16px/1.2 var(--display); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row .who { font-size: 12px; opacity: .72; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
.row .far { text-align: right; font-size: 12px; font-variant-numeric: tabular-nums; }
.row .bar, .cmp .bar { display: block; height: 4px; background: color-mix(in oklch, currentColor 14%, transparent); margin-top: 3px; position: relative; }
.row .bar i, .cmp .bar i { position: absolute; inset: 0 auto 0 0; background: currentColor; }
.cmp .bar b { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 4px); opacity: .55; }

/* one delivery */
.sheet { background: var(--sheet); box-shadow: var(--frame); padding: var(--s5) var(--s6) var(--s7); min-width: 0; }
.sheet > * + * { margin-top: var(--s5); }
.crumb { display: flex; align-items: center; gap: var(--s3); font-size: 12px; color: var(--muted); }
.crumb .region { display: inline-flex; align-items: center; gap: 6px; }
.crumb .region i { width: 8px; height: 8px; background: var(--tone); display: block; }
.crumb .step { margin-left: auto; display: flex; gap: var(--s2); }
.title { display: flex; align-items: center; gap: var(--s4); margin-top: var(--s2); }
.title .ico { width: 48px; height: 48px; flex: none; }
.title h2 { font: 400 32px/1.1 var(--display); margin: 0; }
.title .flag { font-size: 12px; background: var(--ink); color: var(--paper); padding: 2px 8px; margin-left: var(--s2); vertical-align: middle; font-family: var(--body); }
.jid { font: 400 12px/1 var(--display); background: var(--ink); color: var(--paper); padding: 3px 6px; }

.route { display: grid; grid-template-columns: 150px minmax(80px, 1fr) 150px; align-items: end; gap: var(--s3); }
.end { text-align: center; min-width: 0; }
.end .face { height: 96px; width: auto; display: block; margin: 0 auto var(--s2); }
.end .face.small { height: 60px; }
.end .ico.big { width: 60px; height: 60px; display: block; margin: 0 auto var(--s4); }
.end b { font: 400 20px/1.2 var(--display); display: block; }
.end span { font-size: 12px; color: var(--muted); display: block; }
.road { position: relative; height: 96px; align-self: center; }
.road::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 4px; background: repeating-linear-gradient(90deg, var(--ink) 0 8px, transparent 8px 16px); }
.road::after { content: ''; position: absolute; right: -2px; top: calc(50% - 6px); width: 12px; height: 16px; background: var(--ink); clip-path: polygon(0 0, 100% 50%, 0 100%); }
.road .ico { position: absolute; left: 50%; top: 50%; width: 36px; height: 36px; margin: -18px 0 0 -24px; background: var(--sheet); padding: 0 6px; box-sizing: content-box; }
.road .dist { position: absolute; left: 0; right: 0; top: 0; text-align: center; font: 400 20px/1 var(--display); }
.road .took { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font-size: 12px; color: var(--muted); }

.cards { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s4); }
.cards figure { margin: 0; }
.cards img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; display: block; box-shadow: var(--frame); background: var(--sea); }
.cards figcaption { font-size: 12px; color: var(--muted); margin-top: var(--s2); }
.cards figcaption b { color: var(--ink); font: 400 14px var(--display); }
.cards .blank { aspect-ratio: 3 / 2; display: grid; place-items: center; text-align: center; padding: var(--s4); color: var(--muted); border: 2px dashed var(--hair); }

.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); gap: var(--s4) var(--s5); margin: 0; padding: var(--s4) 0; border-top: 2px dashed var(--ink); border-bottom: 2px dashed var(--ink); }
.facts div { min-width: 0; }
.facts dt { font: 400 12px/1.2 var(--display); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
.facts dd { margin: 2px 0 0; font: 700 16px/1.3 var(--body); }
.facts dd small { display: block; font-weight: 400; font-size: 12px; color: var(--muted); }
.grid { display: inline-grid; gap: 2px; vertical-align: -3px; margin-right: 6px; }
.grid i { width: 10px; height: 10px; background: var(--ink); display: block; }
.link { font: 400 12px/1 var(--display); background: var(--paper); box-shadow: var(--frame); border: 0; padding: 4px 6px; margin: 0 6px 6px 2px; cursor: pointer; }
.link:hover { background: var(--gold); }

.words > * + * { margin-top: var(--s5); }
.part > h3 { font: 400 12px/1 var(--display); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 0 0 var(--s2); }
.addr { display: inline-block; background: var(--gold); padding: var(--s2) var(--s3); font: 400 16px/1.4 var(--display); max-width: 60ch; }
.talk { display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: var(--s3); align-items: start; }
.talk + .talk { margin-top: var(--s3); }
.talk > .face { width: 44px; height: auto; margin-top: 2px; }
.face.none { display: grid; place-items: center; width: 44px; aspect-ratio: 1; background: var(--wash); outline: 2px dashed var(--hair); outline-offset: -2px; font: 400 20px/1 var(--display); color: var(--muted); }
.one > .face.none { width: 64px; }
.end .face.none { width: 72px; height: 72px; margin: 0 auto var(--s2); }
.bubble { justify-self: start; background: var(--paper); box-shadow: var(--frame); padding: var(--s2) var(--s3) var(--s3); max-width: 62ch; }
.bubble b { display: block; font: 400 13px/1.4 var(--display); color: var(--red); }
.bubble p { margin: 0; font: 400 16px/1.55 var(--display); }
.bubble.hurt { box-shadow: none; outline: 2px dashed var(--ink); outline-offset: -2px; background: var(--wash); }
.letter { background: #fffdf4; border: 1px solid var(--hair); box-shadow: 5px 5px 0 var(--hair); padding: var(--s4) var(--s5); max-width: 50ch; }
.letter p { margin: 0; font: 400 17px/1.75 var(--hand); }
.letter .hand { font: 400 12px/1.4 var(--body); color: var(--muted); margin: 0 0 var(--s2); }
.say { outline: none; padding: 1px 3px; margin: 0 -3px; white-space: pre-wrap; cursor: text; }
.say:hover { background: color-mix(in oklch, var(--gold) 45%, transparent); }
.say:focus { background: var(--gold); }
.say.changed { background: var(--gold); box-shadow: inset 0 -2px 0 var(--red); }
.foot { font-size: 12px; color: var(--muted); }

/* the map on the wall */
.wall { position: sticky; top: 64px; }
.wall svg { display: block; width: 100%; height: auto; background: #2aa0c8; box-shadow: var(--frame); }
.wall image { image-rendering: pixelated; }
.wall .spot { fill: var(--ink); opacity: .55; cursor: pointer; }
.wall .spot:hover { opacity: 1; fill: var(--red); }
.wall .all { fill: none; stroke: var(--ink); opacity: .22; }
.wall .case { fill: none; stroke: #fff8e8; stroke-linecap: round; stroke-linejoin: round; }
.wall .line { fill: none; stroke: var(--red); stroke-linecap: round; stroke-linejoin: round; }
.wall .place { font-family: var(--display); fill: var(--ink); paint-order: stroke; stroke: #fff8e8; stroke-linejoin: round; pointer-events: none; }
.wall.no-names .place { display: none; }
.wallbar { display: flex; flex-wrap: wrap; gap: var(--s3); align-items: center; margin-top: var(--s4); }
.btn { font: 400 14px/1 var(--display); background: var(--paper); box-shadow: var(--frame); border: 0; padding: 7px 10px; cursor: pointer; }
.btn:hover { background: var(--gold); }
.btn[aria-pressed=true] { background: var(--ink); color: var(--paper); }
.legend { font-size: 12px; color: color-mix(in oklch, var(--ink) 78%, var(--desk)); margin: var(--s3) 0 0; max-width: 46ch; }

/* everything side by side */
.wide { padding: var(--s5); flex: 1; }
.wide > p { max-width: 70ch; margin: 0 0 var(--s4); }
.cmpbox { background: var(--sheet); box-shadow: var(--frame); overflow-x: auto; }
.cmp { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }
.cmp th { position: sticky; top: 0; text-align: left; font: 400 12px/1.2 var(--display); letter-spacing: .06em; text-transform: uppercase; background: var(--ink); color: var(--paper); padding: var(--s3); white-space: nowrap; cursor: pointer; user-select: none; }
.cmp th[aria-sort] { background: var(--gold); color: var(--ink); }
.cmp td { padding: 6px var(--s3); border-bottom: 1px solid var(--hair); white-space: nowrap; vertical-align: middle; }
.cmp tr { cursor: pointer; }
.cmp tbody tr:hover { background: var(--gold); }
.cmp .ico { width: 24px; height: 24px; vertical-align: middle; margin-right: var(--s2); }
.cmp .name { font: 400 16px/1 var(--display); }
.cmp .dist { min-width: 220px; }
.cmp .dist span { display: inline-block; min-width: 64px; }
.cmp .dist .bar { display: inline-block; width: 150px; height: 6px; vertical-align: middle; margin: 0; }
.cmp .tone { display: inline-block; width: 8px; height: 8px; background: var(--tone); margin-right: 6px; }
.cmp .num { text-align: right; }

/* who's who, and the story */
.roster { display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: var(--s6) var(--s5); }
.one { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: var(--s4); align-items: start; }
.one > .face { width: 64px; height: auto; }
.one h3 { font: 400 20px/1.2 var(--display); margin: 0; }
.one .where { font-size: 12px; color: var(--muted); margin: 0 0 var(--s2); }
.one p { margin: 0 0 2px; font: 400 16px/1.55 var(--display); max-width: 60ch; }
.one .jobs { margin-top: var(--s2); }
.scenes { display: grid; gap: var(--s6); max-width: 900px; }
.scene { background: var(--sheet); box-shadow: var(--frame); padding: var(--s5) var(--s6); }
.scene h3 { font: 400 20px/1.2 var(--display); margin: 0 0 var(--s3); }
.scene h4 { font: 400 12px/1 var(--display); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: var(--s4) 0 var(--s2); }
.scene p.tell { margin: 0 0 var(--s1); font: 400 16px/1.55 var(--display); max-width: 66ch; }
.scene p.tell span.k { color: var(--muted); font: 12px var(--body); margin-right: 6px; }
.scene .talk { margin-top: var(--s2); }

/* the changes waiting to be copied out */
.edits { position: fixed; right: var(--s5); bottom: var(--s5); z-index: 5; background: var(--ink); color: var(--paper); box-shadow: 6px 6px 0 color-mix(in oklch, var(--ink) 30%, transparent); padding: var(--s3) var(--s4); width: min(560px, calc(100vw - 48px)); }
.edits .bar2 { display: flex; align-items: center; gap: var(--s3); }
.edits .bar2 span { font: 400 16px/1 var(--display); margin-right: auto; }
.edits .btn { box-shadow: none; }
.edits textarea { display: block; width: 100%; height: 40vh; margin-top: var(--s3); font: 12px/1.5 ui-monospace, Menlo, monospace; color: var(--ink); background: var(--paper); border: 0; padding: var(--s3); }
.edits .said { font-size: 12px; margin-top: var(--s2); color: var(--gold); }

@media (max-width: 1240px) {
  .desk { grid-template-columns: 280px minmax(0, 1fr); }
  .wall { position: static; grid-column: 2; }
}
@media (max-width: 760px) {
  .top { flex-wrap: wrap; gap: var(--s2); padding: var(--s3); position: static; }
  .tabs { margin-left: 0; flex-wrap: wrap; }
  .desk { grid-template-columns: minmax(0, 1fr); padding: var(--s3); }
  .ledger { position: static; max-height: 44vh; }
  .wall { grid-column: 1; }
  .sheet { padding: var(--s4); }
  .route { grid-template-columns: 96px minmax(40px, 1fr) 96px; }
  .cards { grid-template-columns: 1fr; }
  .roster { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: no-preference) {
  .sheet.swap > * { animation: rise .22s cubic-bezier(.16, 1, .3, 1) both; }
  .wall .line.draw { animation: draw .5s cubic-bezier(.16, 1, .3, 1) both; }
}
@keyframes rise { from { opacity: 0; transform: translateY(6px); } }
@keyframes draw { from { stroke-dashoffset: var(--len); } to { stroke-dashoffset: 0; } }
`,
  /* ---------- everything below runs in the saved page, not in the game ---------- */
  page(D) {
    const $ = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const SVG = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const pic = (src, cls, alt) => { const i = new Image(); i.src = src; i.className = cls || ''; i.alt = alt || ''; i.draggable = false; return i; };
    const app = document.getElementById('app'), KEY = 'delivery-artist-deliveries-edits';
    const TONE = { 'Farmlands': '#4a8f3c', 'Tea Hills': '#9a8a1e', 'White Hills': '#4f86b8', 'Old Town and Minato': '#c0563f', 'The isles': '#7d5aa6' };
    const num = n => Math.round(n).toLocaleString('en'), byId = {}, unlocks = {};
    for (const j of D.jobs) byId[j.id] = j;
    for (const j of D.jobs) for (const n of j.needs) (unlocks[n] || (unlocks[n] = [])).push(j.id);
    const most = Math.max.apply(null, D.jobs.map(j => Math.max(j.metres, j.metresFar || 0))), rank = {};
    D.jobs.slice().sort((a, b) => b.metres - a.metres).forEach((j, k) => { rank[j.id] = k + 1; });
    const nameOf = id => (D.people[id] && D.people[id].name) || (id === 'pip' ? 'You' : id ? id.charAt(0).toUpperCase() + id.slice(1) : '');
    const face = (id, cls) => D.faces[id] ? pic(D.faces[id], 'face ' + (cls || ''), nameOf(id)) : $('span', 'face none ' + (cls || ''), (nameOf(id) || '?').charAt(0));
    const icon = (name, cls) => D.icons[name] ? pic(D.icons[name], 'ico ' + (cls || ''), '') : $('span', 'ico ' + (cls || ''));
    const ordinal = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
    const fromLabel = j => j.how === 'box' ? j.from + ', by post box' : j.how === 'bag' ? j.from + ', in your bag' : j.how === 'find' ? 'Find him' : nameOf(j.source);

    /* ---------- every line of words, by where it lives in content.js ---------- */
    const orig = new Map(), reg = (path, text) => { if (typeof text === 'string') orig.set(path, text); };
    const isTalk = node => Array.isArray(node) && node.length === 2 && typeof node[0] === 'string' && typeof node[1] === 'string' && /^[a-z][A-Za-z]{1,14}$/.test(node[0]);
    const walk = (node, path, fn) => {
      if (typeof node === 'string') fn('line', path, node);
      else if (isTalk(node)) fn('talk', path + '[1]', node[1], node[0]);
      else if (Array.isArray(node)) node.forEach((v, i) => walk(v, path + '[' + i + ']', fn));
      else if (node && typeof node === 'object') for (const k in node) { fn('key', path + '.' + k, k, node[k]); walk(node[k], path + '.' + k, fn); }
    };
    for (const j of D.jobs) { const p = 'jobs.' + j.id + '.'; reg(p + 'address', j.address); reg(p + 'note', j.note); for (const f of ['give', 'read', 'thanks', 'hurt']) (j[f] || []).forEach((t, i) => reg(p + f + '[' + i + ']', t)); }
    for (const id in D.people) { D.people[id].lines.forEach((t, i) => reg('people.' + id + '.lines[' + i + ']', t)); for (const k in D.people[id].after) D.people[id].after[k].forEach((t, i) => reg('people.' + id + '.after.' + k + '[' + i + ']', t)); }
    for (const place in D.crowd) D.crowd[place].forEach((entry, e) => entry[1].forEach((t, i) => reg('crowdLines.' + place + '[' + e + '][1][' + i + ']', t)));
    walk(D.story, 'story', (kind, path, text) => { if (kind !== 'key') reg(path, text); });
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
    for (const p in saved) if (!orig.has(p) || saved[p] === orig.get(p)) delete saved[p];
    // a line that can be changed where it stands
    const say = path => {
      const s = $('span', 'say', saved[path] != null ? saved[path] : orig.get(path));
      if (saved[path] != null) s.classList.add('changed');
      s.contentEditable = 'plaintext-only';
      if (s.contentEditable !== 'plaintext-only') s.contentEditable = 'true';
      s.spellcheck = true; s.dataset.path = path;
      return s;
    };
    // somebody speaking: their picture, their name in red, and their lines
    const talk = (who, name, paths, cls) => {
      const t = $('div', 'talk'), b = $('div', 'bubble ' + (cls || ''));
      t.append(who === 'crowd' ? $('span', 'face none', '…') : face(who));
      b.append($('b', '', name));
      for (const p of paths) { const q = $('p'); q.append(say(p)); b.append(q); }
      t.append(b);
      return t;
    };
    const pathsOf = (base, list) => (list || []).map((t, i) => base + '[' + i + ']');
    const jump = id => { const b = $('button', 'link', id); b.type = 'button'; b.title = byId[id] ? byId[id].parcelName + ', to ' + byId[id].toName : id; b.onclick = () => { go('deliveries'); select(id, true); }; return b; };

    /* ---------- the top ---------- */
    const top = $('header', 'top'), h1 = $('h1'), tabs = $('nav', 'tabs'), views = {}, tabOf = {}, built = {};
    h1.append(icon('letter'), document.createTextNode('Every delivery'));
    top.append(h1, $('span', 'ver', D.version + ' · ' + D.jobs.length + ' jobs · made ' + D.made), tabs);
    app.append(top);
    const go = view => {
      for (const k in views) { views[k].hidden = k !== view; tabOf[k].setAttribute('aria-selected', k === view); }
      if (!built[view] && build[view]) { build[view](); built[view] = true; }
      window.scrollTo(0, 0);
    };
    for (const [id, label] of [['deliveries', 'Deliveries'], ['compare', 'Compare'], ['everyone', 'Everyone'], ['scenes', 'Scenes']]) {
      const b = $('button', 'tab', label); b.type = 'button'; b.onclick = () => go(id);
      tabs.append(b); tabOf[id] = b;
      views[id] = $('main', id === 'deliveries' ? 'desk' : 'wide'); views[id].hidden = true;
      app.append(views[id]);
    }

    /* ---------- the ledger ---------- */
    const ledger = $('aside', 'ledger'), find = $('div', 'find'), search = $('input'), sort = $('select'), kind = $('select'), tally = $('div', 'tally'), rowsBox = $('ol', 'rows'), rows = {}, hay = {};
    search.type = 'search'; search.placeholder = 'Find a name, a place, a word';
    for (const [v, t] of [['story', 'Story order'], ['far', 'Longest first'], ['near', 'Shortest first'], ['swift', 'Least time first'], ['pay', 'Best paid first']]) { const o = $('option', '', t); o.value = v; sort.append(o); }
    for (const [v, t] of [['', 'Everything'], ['letter', 'Letters'], ['parcel', 'Parcels']]) { const o = $('option', '', t); o.value = v; kind.append(o); }
    find.append(search, sort, kind, tally);
    ledger.append(find, rowsBox);
    for (const j of D.jobs) {
      const li = $('li'), b = $('button', 'row'), mid = $('span'), far = $('span', 'far', num(j.metres) + ' m'), bar = $('span', 'bar'), fill = $('i');
      b.type = 'button'; b.onclick = () => select(j.id);
      mid.append($('span', 'what', j.parcelName), $('span', 'who', fromLabel(j) + ' → ' + j.toName));
      fill.style.width = Math.max(2, j.metres / most * 100) + '%'; bar.append(fill); far.append(bar);
      b.append(icon(j.icon), mid, far); li.append(b);
      rows[j.id] = li;
      hay[j.id] = [j.id, j.parcelName, j.from, j.toName, nameOf(j.source), j.pickPlace, j.dropPlace, j.region, j.address, j.note || ''].concat(j.give || [], j.read || [], j.thanks || [], j.hurt || []).join(' ').toLowerCase();
    }
    let shown = [];
    const drawRows = () => {
      const q = search.value.trim().toLowerCase();
      shown = D.jobs.filter(j => (!kind.value || (kind.value === 'letter') === j.letter) && (!q || hay[j.id].includes(q)));
      if (sort.value === 'far') shown.sort((a, b) => b.metres - a.metres); else if (sort.value === 'near') shown.sort((a, b) => a.metres - b.metres); else if (sort.value === 'swift') shown.sort((a, b) => a.swift - b.swift); else if (sort.value === 'pay') shown.sort((a, b) => b.pay[1] - a.pay[1]);
      rowsBox.textContent = '';
      let last = null;
      for (const j of shown) {
        if (sort.value === 'story' && j.region !== last) { const h = $('li', 'head'), dot = $('i'); dot.style.setProperty('--tone', TONE[j.region]); h.append(dot, document.createTextNode(j.region)); rowsBox.append(h); last = j.region; }
        rowsBox.append(rows[j.id]);
      }
      tally.textContent = shown.length === D.jobs.length ? 'All ' + shown.length + '. Up and down arrows step through them.' : shown.length ? shown.length + ' of ' + D.jobs.length : 'Nothing matches. Try a name, a place or a word from a line.';
    };
    search.oninput = drawRows; sort.onchange = drawRows; kind.onchange = drawRows;

    /* ---------- the map on the wall ---------- */
    const W = D.size[0], H = D.size[1], wall = $('aside', 'wall'), svg = SVG('svg', { viewBox: '0 0 ' + W + ' ' + H }), allRides = SVG('g', {}), spots = SVG('g', {}), ride = SVG('g', {}), names = SVG('g', {});
    svg.append(SVG('image', { href: D.map, x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }), allRides, spots, ride, names);
    const d = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('');
    for (const j of D.jobs) {
      allRides.append(SVG('path', { class: 'all', d: d(j.route), 'stroke-width': .7 }));
      const c = SVG('circle', { class: 'spot', cx: j.drop.x, cy: j.drop.y, r: 1.5 }), t = SVG('title', {});
      t.textContent = j.id + ': ' + j.parcelName + ' for ' + j.toName; c.append(t);
      c.addEventListener('click', () => select(j.id, true));
      spots.append(c);
    }
    for (const p of D.places) { const t = SVG('text', { class: 'place', x: p.x, y: p.y - 3, 'text-anchor': 'middle' }); t.textContent = p.name; names.append(t); }
    allRides.style.display = 'none';
    const wallbar = $('div', 'wallbar'), close = $('button', 'btn', 'Close in on the ride'), every = $('button', 'btn', 'Every ride'), label = $('button', 'btn', 'Place names'), legend = $('p', 'legend');
    close.type = every.type = label.type = 'button';
    close.setAttribute('aria-pressed', 'true'); every.setAttribute('aria-pressed', 'false'); label.setAttribute('aria-pressed', 'true');
    const flip = b => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); return on; };
    close.onclick = () => { flip(close); frame(); };
    every.onclick = () => { allRides.style.display = flip(every) ? '' : 'none'; };
    label.onclick = () => { wall.classList.toggle('no-names', !flip(label)); };
    wallbar.append(close, every, label);
    wall.append(svg, wallbar, legend);
    let picked = null;
    // the picture on the wall, closed in on the ride or showing all the islands, with everything drawn on it kept the same size on the screen
    const frame = () => {
      const j = byId[picked];
      let x0 = 0, y0 = 0, w = W, h = H;
      if (j && close.getAttribute('aria-pressed') === 'true') {
        let x1 = -1e9, y1 = -1e9; x0 = 1e9; y0 = 1e9;
        for (const p of j.route) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
        const pad = 16; x0 -= pad; y0 -= pad; w = Math.max(x1 - x0 + pad, 84); h = Math.max(y1 - y0 + pad, 84 * H / W);
        const cx = (x0 + x0 + (x1 - x0 + pad)) / 2, cy = (y0 + y0 + (y1 - y0 + pad)) / 2;
        if (w / h > W / H) h = w * H / W; else w = h * W / H;
        x0 = cx - w / 2; y0 = cy - h / 2;
      }
      svg.setAttribute('viewBox', [x0, y0, w, h].map(v => Math.round(v * 10) / 10).join(' '));
      const k = w / W;   // how much of the map is showing: 1 is all of it
      for (const t of names.children) { t.setAttribute('font-size', 9.5 * k); t.setAttribute('stroke-width', 2.2 * k); }
      for (const c of spots.children) c.setAttribute('r', 3.2 * k);
      for (const p of allRides.children) p.setAttribute('stroke-width', 1.6 * k);
      ride.textContent = '';
      if (!j) return;
      const path = d(j.route), line = SVG('path', { class: 'line draw', d: path, 'stroke-width': 3.4 * k });
      ride.append(SVG('path', { class: 'case', d: path, 'stroke-width': 7 * k }), line);
      const len = line.getTotalLength ? line.getTotalLength() : 0;
      line.style.setProperty('--len', len); line.setAttribute('stroke-dasharray', len);
      if (j.pick) ride.append(SVG('circle', { cx: j.pick.x, cy: j.pick.y, r: 5 * k, fill: '#fff8e8', stroke: '#2b2430', 'stroke-width': 2 * k }));
      ride.append(SVG('circle', { cx: j.drop.x, cy: j.drop.y, r: 5.4 * k, fill: '#d8432c', stroke: '#fff8e8', 'stroke-width': 2 * k }));
    };

    /* ---------- one delivery ---------- */
    const sheet = $('section', 'sheet');
    const part = (title, ...kids) => { const p = $('div', 'part'); p.append($('h3', '', title)); for (const k of kids) if (k) p.append(k); return p; };
    const drawSheet = j => {
      sheet.textContent = '';
      sheet.style.setProperty('--tone', TONE[j.region] || '#777');
      // where it sits in the story, and stepping to the ones either side
      const crumb = $('div', 'crumb'), region = $('span', 'region'), step = $('span', 'step'), at = shown.indexOf(j), prev = $('button', 'btn', '↑ Before'), next = $('button', 'btn', '↓ Next');
      region.append($('i'), document.createTextNode(j.region));
      prev.type = next.type = 'button'; prev.disabled = at <= 0; next.disabled = at < 0 || at >= shown.length - 1;
      prev.onclick = () => move(-1); next.onclick = () => move(1);
      step.append(prev, next);
      crumb.append($('span', 'jid', j.id), $('span', '', 'Job ' + j.n + ' of ' + D.jobs.length), region, step);
      const title = $('div', 'title'), h2 = $('h2', '', j.parcelName);
      for (const f of [j.meter, j.bulky && 'bulky', j.passenger && 'a passenger', j.puppy && 'follows you']) if (f) h2.append($('span', 'flag', f));
      title.append(icon(j.icon), h2);
      const headBox = $('div'); headBox.append(crumb, title);
      // who hands it to whom, with the road between them
      const route = $('div', 'route'), a = $('div', 'end'), b = $('div', 'end'), road = $('div', 'road');
      if (j.how === 'person') a.append(face(j.source), $('b', '', nameOf(j.source)), $('span', '', j.pickPlace));
      else if (j.how === 'find') a.append(face('mochi', 'small'), $('b', '', 'Mochi'), $('span', '', 'hiding ' + (j.pickPlace.indexOf('near ') === 0 ? '' : 'at ') + j.pickPlace));
      else if (j.how === 'box') a.append(icon('letter', 'big'), $('b', '', 'Any post box'), $('span', '', 'written by ' + j.from));
      else a.append(icon(j.icon, 'big'), $('b', '', 'Your bag'), $('span', '', 'from ' + j.from + ', since day one'));
      b.append(face(j.to), $('b', '', j.toName), $('span', '', j.dropPlace));
      road.append($('span', 'dist', num(j.metres) + ' m'), icon(j.icon), $('span', 'took', 'about ' + num(j.ride) + ' s on Biscuit'));
      route.append(a, road, b);
      // the two places
      const cards = $('div', 'cards'), card = (snap, head, text) => { const f = $('figure'), c = $('figcaption'); f.append(snap && D.snaps[snap] ? pic(D.snaps[snap], '', head) : $('div', 'blank', 'It\'s in your bag from the first day, so there\'s nowhere to pick it up.')); c.append($('b', '', head), document.createTextNode(' ' + text)); f.append(c); return f; };
      cards.append(card(j.pickSnap, j.how === 'box' ? 'The nearest post box' : j.how === 'find' ? 'Where he hides' : j.how === 'bag' ? 'No pickup' : 'Picked up', j.pickPlace ? '· ' + j.pickPlace : ''), card(j.dropSnap, 'Handed over', '· ' + j.dropPlace));
      // the numbers
      const facts = $('dl', 'facts'), fact = (k, v, small) => { const box = $('div'), dd = $('dd'); if (typeof v === 'string') dd.textContent = v; else dd.append(v); if (small) dd.append($('small', '', small)); box.append($('dt', '', k), dd); facts.append(box); return dd; };
      if (j.how === 'box') fact('By road', num(j.metres) + ' to ' + num(j.metresFar) + ' m', 'nearest box to furthest');
      else fact('By road', num(j.metres) + ' m', j.how === 'bag' ? 'from the post office' : j.how === 'find' ? 'back, after finding him' : ordinal(rank[j.id]) + ' longest of ' + D.jobs.length);
      fact('Swift stamp', j.how === 'box' ? num(j.swift) + ' to ' + num(j.swiftFar) + ' s' : 'within ' + num(j.swift) + ' s', j.extra ? 'with ' + j.extra + ' s extra' : 'on Biscuit');
      fact('Pay', j.pay[0] + ' to ' + j.pay[1] + ' coins', 'one stamp to three');
      { const g = $('span', 'grid'); g.style.gridTemplateColumns = 'repeat(' + j.size[0] + ', 10px)'; for (let k = 0; k < j.size[0] * j.size[1]; k++) g.append($('i')); const v = $('span'); v.append(g, document.createTextNode(j.size[0] + ' by ' + j.size[1])); fact('Room it takes', v, j.boxes > 1 ? 'counts as ' + j.boxes + ' boxes' : 'one box'); }
      { const v = $('span'); if (j.needs.length) j.needs.forEach(n => v.append(jump(n))); else v.textContent = 'The start'; fact('Opens after', v); }
      if (unlocks[j.id]) { const v = $('span'); unlocks[j.id].forEach(n => v.append(jump(n))); fact('Then opens', v); }
      if (j.until) fact('Closes after', (() => { const v = $('span'); v.append(jump(j.until)); return v; })());
      // the words, in the order they're met
      const words = $('div', 'words'), p = 'jobs.' + j.id + '.';
      { const a2 = $('div', 'addr'); a2.append(say(p + 'address')); words.append(part('On the label, in your bag', a2)); }
      if (j.give) words.append(part('Handing it over', talk(j.source, nameOf(j.source), pathsOf(p + 'give', j.give))));
      if (j.read || j.note) { const l = $('div', 'letter'); if (j.note) { const n = $('p', 'hand'); n.append(say(p + 'note')); l.append(n); } pathsOf(p + 'read', j.read).forEach(q => { const line = $('p'); line.append(say(q)); l.append(line); }); words.append(part(j.read ? 'The letter reads' : 'What it looks like', l)); }
      if (j.thanks) words.append(part('Taking it', talk(j.to, j.toName, pathsOf(p + 'thanks', j.thanks))));
      if (j.hurt) words.append(part('If it arrives damaged', talk(j.to, j.toName, pathsOf(p + 'hurt', j.hurt), 'hurt')));
      const after = [];
      for (const id in D.people) if (D.people[id].after[j.id]) after.push(talk(id, D.people[id].name, pathsOf('people.' + id + '.after.' + j.id, D.people[id].after[j.id])));
      for (const place in D.crowd) D.crowd[place].forEach((entry, e) => { if (entry[0] === j.id) after.push(talk('crowd', 'The crowd at ' + place, pathsOf('crowdLines.' + place + '[' + e + '][1]', entry[1]))); });
      if (after.length) words.append(part('Afterwards, round the island', ...after));
      const foot = $('p', 'foot', (D.lines[j.id] ? 'content.js, line ' + D.lines[j.id] + '. ' : '') + (j.flags.length ? 'Also set on it: ' + j.flags.join(', ') + '. ' : '') + 'Click any line to change it.');
      sheet.append(headBox, route, cards, facts, words, foot);
      sheet.classList.remove('swap'); void sheet.offsetWidth; sheet.classList.add('swap');
    };
    function select(id, show) {
      if (!byId[id]) return;
      if (picked && rows[picked]) rows[picked].firstChild.removeAttribute('aria-current');
      picked = id;
      rows[id].firstChild.setAttribute('aria-current', 'true');
      { const r = rows[id]; if (r.isConnected) { const box = rowsBox.getBoundingClientRect(), me = r.getBoundingClientRect(); if (me.top < box.top || me.bottom > box.bottom) rowsBox.scrollTop += me.top - box.top - box.height / 2 + me.height / 2; } }
      const j = byId[id];
      drawSheet(j);
      frame();
      legend.textContent = (j.how === 'box' ? 'The red line is the road from the post box nearest the address. ' : j.how === 'bag' ? 'The red line is the road from the post office. ' : 'The red line is the road the game reckons you\'ll take. ') + 'Dots are where the other jobs end: click one to open it.';
      try { history.replaceState(null, '', '#' + id); } catch (e) { /* no address bar to keep it in */ }
    }
    const move = by => { const at = shown.findIndex(j => j.id === picked), to = shown[Math.max(0, Math.min(shown.length - 1, (at < 0 ? 0 : at + by)))]; if (to && to.id !== picked) select(to.id, true); };
    document.addEventListener('keydown', e => {
      if (views.deliveries.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName));
      if (typing) { if (e.key === 'Enter' && t.classList.contains('say')) { e.preventDefault(); t.blur(); } return; }
      if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); move(-1); }
    });
    views.deliveries.append(ledger, sheet, wall);

    /* ---------- everything side by side ---------- */
    const build = {};
    build.compare = () => {
      const v = views.compare, box = $('div', 'cmpbox'), table = $('table', 'cmp'), thead = $('thead'), tbody = $('tbody'), hr = $('tr');
      v.append($('p', '', 'All ' + D.jobs.length + ' on one sheet, to spot the odd ones out. Click a heading to sort by it, and a row to open that delivery. A letter\'s bar is solid as far as its nearest post box and dotted as far as the furthest.'));
      const cols = [['#', j => j.n, 'num'], ['What', j => j.parcelName], ['From', j => fromLabel(j)], ['To', j => j.toName], ['Where', j => j.region + ' ' + j.dropPlace], ['By road', j => j.metres], ['On Biscuit', j => j.ride, 'num'], ['Swift within', j => j.swift, 'num'], ['Pay', j => j.pay[1], 'num'], ['Boxes', j => j.boxes, 'num'], ['Opens after', j => j.needs.length]];
      let by = 0, dir = 1;
      const draw = () => {
        const list = D.jobs.slice().sort((a, b) => { const x = cols[by][1](a), y = cols[by][1](b); return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * dir || a.n - b.n; });
        tbody.textContent = '';
        for (const j of list) {
          const tr = $('tr'), td = (cls, ...kids) => { const c = $('td', cls || ''); for (const k of kids) c.append(k); tr.append(c); return c; };
          tr.onclick = () => { go('deliveries'); select(j.id, true); };
          td('num', String(j.n));
          td('', icon(j.icon), $('span', 'name', j.parcelName));
          td('', fromLabel(j));
          td('', j.toName);
          { const dot = $('i', 'tone'); dot.style.setProperty('--tone', TONE[j.region]); td('', dot, j.dropPlace || j.region); }
          { const bar = $('span', 'bar'), fill = $('i'); fill.style.width = j.metres / most * 100 + '%'; bar.append(fill); if (j.how === 'box') { const far = $('b'); far.style.left = j.metres / most * 100 + '%'; far.style.width = Math.max(0, j.metresFar - j.metres) / most * 100 + '%'; bar.append(far); } td('dist', $('span', '', num(j.metres) + ' m'), bar); }
          td('num', num(j.ride) + ' s'); td('num', num(j.swift) + ' s'); td('num', j.pay[0] + '–' + j.pay[1]); td('num', String(j.boxes)); td('', j.needs.join(', ') || 'the start');
          tbody.append(tr);
        }
        [...hr.children].forEach((th, k) => { if (k === by) th.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
      };
      cols.forEach((c, k) => { const th = $('th', c[2] || '', c[0]); th.onclick = () => { if (by === k) dir = -dir; else { by = k; dir = k === 5 || k === 6 || k === 7 || k === 8 || k === 9 ? -1 : 1; } draw(); }; hr.append(th); });
      thead.append(hr); table.append(thead, tbody); box.append(table); v.append(box);
      draw();
    };

    /* ---------- who's who ---------- */
    build.everyone = () => {
      const v = views.everyone, roster = $('div', 'roster');
      v.append($('p', '', 'Everybody on the islands, with what they say when you just stop and talk. What they say after a job is on that job\'s sheet. The little buttons are the jobs they give or get.'));
      for (const id in D.people) {
        const p = D.people[id], one = $('div', 'one'), body = $('div'), jobs = $('div', 'jobs'), mine = D.jobs.filter(j => j.source === id || j.to === id), extra = Object.keys(p.after).filter(k => !byId[k]);
        const h = $('h3', '', p.name + ' '); h.append($('span', 'jid', id));
        body.append(h, $('p', 'where', [p.place, p.region].filter(Boolean).join(' · ')));
        p.lines.forEach((t, i) => { const q = $('p'); q.append(say('people.' + id + '.lines[' + i + ']')); body.append(q); });
        for (const k of extra) p.after[k].forEach((t, i) => { const q = $('p'); q.append($('span', 'foot', 'After ' + k + ': '), say('people.' + id + '.after.' + k + '[' + i + ']')); body.append(q); });
        mine.forEach(j => jobs.append(jump(j.id)));
        body.append(jobs);
        one.append(face(id), body);
        roster.append(one);
      }
      v.append(roster);
      const before = [];
      for (const place in D.crowd) D.crowd[place].forEach((entry, e) => { if (!entry[0] || !byId[entry[0]]) before.push(talk('crowd', 'The crowd at ' + place + (entry[0] ? ', after ' + entry[0] : ', before anything has happened'), pathsOf('crowdLines.' + place + '[' + e + '][1]', entry[1]))); });
      if (before.length) { const s = $('div', 'scene'); s.style.marginTop = '48px'; s.append($('h3', '', 'The crowds, before you\'ve done anything for them')); before.forEach(b => s.append(b)); v.append(s); }
    };

    /* ---------- the story's own cards and talks ---------- */
    build.scenes = () => {
      const v = views.scenes, scenes = $('div', 'scenes');
      v.append($('p', '', 'The cards, cut scenes and talks that aren\'t part of one delivery, in the order the game\'s file lists them. The small grey word before a line is its name in that file.'));
      for (const k in D.story) {
        const s = $('div', 'scene');
        s.append($('h3', '', k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())));
        // one bubble for as long as the same person goes on talking
        let lastKey = '', lastWho = null, bubble = null;
        walk(D.story[k], 'story.' + k, (kind2, path, text, who) => {
          if (kind2 === 'key') { lastKey = text; lastWho = null; return; }
          if (kind2 === 'talk') {
            if (who === lastWho && bubble) { const q = $('p'); q.append(say(path)); bubble.append(q); }
            else { const t = talk(who, nameOf(who), [path]); s.append(t); lastWho = who; bubble = t.querySelector('.bubble'); }
            return;
          }
          lastWho = null;
          const p = $('p', 'tell'); if (lastKey) { p.append($('span', 'k', lastKey)); lastKey = ''; } p.append(say(path)); s.append(p);
        });
        scenes.append(s);
      }
      v.append(scenes);
    };

    /* ---------- the changes, kept and copied out ---------- */
    const edits = $('div', 'edits'), bar2 = $('div', 'bar2'), countOf = $('span'), copy = $('button', 'btn', 'Copy edits'), undo = $('button', 'btn', 'Undo all'), area = $('textarea'), said = $('div', 'said');
    copy.type = undo.type = 'button'; area.hidden = true; area.readOnly = true; edits.hidden = true;
    bar2.append(countOf, copy, undo); edits.append(bar2, said, area); document.body.append(edits);
    const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* it just won't be remembered */ } const n = Object.keys(saved).length; countOf.textContent = n + (n === 1 ? ' line changed' : ' lines changed'); edits.hidden = n === 0; if (!n) { area.hidden = true; said.textContent = ''; } };
    document.addEventListener('input', e => {
      const s = e.target.closest && e.target.closest('.say'); if (!s) return;
      const path = s.dataset.path, now = s.textContent.replace(/\n+/g, ' ');
      if (now !== orig.get(path)) { saved[path] = now; s.classList.add('changed'); } else { delete saved[path]; s.classList.remove('changed'); }
      area.hidden = true; said.textContent = '';
      keep();
    });
    copy.onclick = () => {
      const paths = Object.keys(saved).sort(), text = 'Edits for content.js (Delivery Artist ' + D.version + '). Each one says where the words live, what they were and what they should be.\n\n' + paths.map((p, i) => (i + 1) + '. ' + p + '\n   was: ' + orig.get(p) + '\n   now: ' + saved[p]).join('\n\n') + '\n';
      area.value = text; area.hidden = false; area.focus(); area.select();
      said.textContent = 'Here they are. Copy this and paste it into a chat.';
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => { said.textContent = 'Copied. Paste it into a chat. It\'s below too, in case the copy didn\'t take.'; }, () => {});
    };
    undo.onclick = () => { if (!confirm('Put every changed line back as it was?')) return; saved = {}; for (const s of document.querySelectorAll('.say.changed')) { s.textContent = orig.get(s.dataset.path); s.classList.remove('changed'); } keep(); };
    keep();

    /* ---------- off we go ---------- */
    drawRows();
    go('deliveries');
    const first = (location.hash || '').slice(1);
    select(byId[first] ? first : D.jobs[0].id);
    window.addEventListener('hashchange', () => { const id = (location.hash || '').slice(1); if (byId[id] && id !== picked) { go('deliveries'); select(id, true); } });
  },
};
