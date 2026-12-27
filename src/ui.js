/* The screen around the picture: where you are, the paper map, and the end of the game with what it opens up: a choice of camera, and
   free riding if you found every collectible. The post's own screens are in post-ui.js. */
'use strict';
CP.UI = (() => {
  const W = CONTENT.ui, root = document.getElementById('ui');
  let here = null, bannerTimer = 0, mapBox = null, mapCanvas = null, mapPaper = null, panel = null, panelKeys = null, panelShut = null, mapStation = null;
  // what a file of a saved game says it is
  // FILE is written inside every saved file and checked when one is loaded, so it stays as it was; the file's own name is the game's (0.275v)
  const FILE = 'delivery-artist', FILE_NAME = 'letters-from-hibari';
  // on the station map: the stations you can go to from the one you're at. Those on your own line first, in order along it from the next one,
  // then the other lines', each in its own order
  const stopsOf = ({ here, stops, ferry }) => {
    // on the ferry's map, the ports in order round its loop from the next one
    if (ferry) { const P = PLAN.ports.length, rank = q => (q.i - here.i + P) % P; return [...stops].sort((a, b) => rank(a) - rank(b)); }
    const N = here.run.N, runs = CP.world.railway.runs, rank = q => (q.run === here.run ? (here.run.rail.loop ? (q.i - here.i + N) % N : Math.abs(q.i - here.i)) : 1000 * (1 + runs.indexOf(q.run)) + q.i);
    return [...stops].sort((a, b) => rank(a) - rank(b));
  };
  const el = (tag, className, parent, text) => {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (parent) parent.append(n);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const button = (parent, text, onclick, className = 'btn') => {
    const b = el('button', className, parent, text);
    b.tabIndex = -1;
    b.onclick = () => { b.blur(); onclick(); };
    return b;
  };
  const placeName = id => W.places[id] || W.signs[id] || id;
  /* ---------- what you've ridden past: one cell is four units of map, and it's what the paper map draws ---------- */
  const CELLS = 4, CW = Math.ceil(PLAN.width / CELLS), CH = Math.ceil(PLAN.height / CELLS), seen = new Uint8Array(CW * CH);
  const saved = CP.Post.state.explored;
  if (saved && saved.length === seen.length) for (let k = 0; k < seen.length; k++) seen[k] = saved.charCodeAt(k) - 48;
  let unsaved = false;
  function explore(x, y) {
    const cx = Math.floor(x / CP.U / CELLS), cy = Math.floor(y / CP.U / CELLS);
    let fresh = false;
    for (let j = cy - 4; j <= cy + 4; j++) for (let i = cx - 4; i <= cx + 4; i++) {
      if (i < 0 || j < 0 || i >= CW || j >= CH || (i - cx) * (i - cx) + (j - cy) * (j - cy) > 16) continue;
      if (!seen[j * CW + i]) { seen[j * CW + i] = 1; fresh = true; }
    }
    if (fresh) unsaved = true;
  }
  const known = (x, y) => seen[Math.floor(y / CELLS) * CW + Math.floor(x / CELLS)] === 1;
  /* The places you've ridden into, by name. Only those have their names on the paper map (prompt 28: a name used to show as soon as the middle
     of the place was drawn, which was from a little way off, before you'd been there). You've been somewhere once its name has come up on the
     screen. A game saved before this keeps every name its map already had */
  const beenTo = () => {
    const st = CP.Post.state;
    if (!st.been || typeof st.been !== 'object') { st.been = {}; for (const p of CP.Props.places) if (known(p.x, p.y)) st.been[p.id] = true; }
    return st.been;
  };
  /* ---------- the paper map's view ---------- */
  // EDGE: the open sea all round the map, in units, where the ferry sails. z: how many times closer than the whole map, up to ZOOM_MOST.
  // x, y: the middle of what shows, in units. t: when it was last drawn, for moving it with the keys
  const EDGE = 9, ZOOM_MOST = 4, ZOOM_STEP = 1.5, mapView = { z: 1, x: PLAN.width / 2, y: PLAN.height / 2, t: 0 };
  // how close the paper map was when it was last shut
  let keptZoom = 1;
  const mapSpan = () => [(PLAN.width + EDGE * 2) / mapView.z, (PLAN.height + EDGE * 2) / mapView.z];
  // what shows: its top left, in units, and how many canvas pixels to a unit. It never goes past the open sea round the edge
  function mapFrame() {
    const [sw, sh] = mapSpan();
    mapView.x = CP.clamp(mapView.x, sw / 2 - EDGE, PLAN.width + EDGE - sw / 2);
    mapView.y = CP.clamp(mapView.y, sh / 2 - EDGE, PLAN.height + EDGE - sh / 2);
    return { left: mapView.x - sw / 2, top: mapView.y - sh / 2, k: 2 * mapView.z };
  }
  // the kinds of mark in the key, each of which can be hidden
  const LAYERS = ['places', 'jobs', 'boxes', 'shed', 'rail', 'ferry', 'torii', 'cameras'];
  const hidden = id => !!(CP.Post.state.mapHide && CP.Post.state.mapHide[id]);
  // tiny pictures, the same way as CP.Icons: rows, a letter a pixel. C is the colour it's given
  const INKS = { k: '#2b2430', w: '#fbf5e6', r: '#d8432c', g: '#ffd23c' };
  function pixels(rows, colour) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.max(...rows.map(r => r.length));
    c.height = rows.length;
    rows.forEach((row, y) => [...row].forEach((ch, x) => { const ink = ch === 'C' ? colour : INKS[ch]; if (ink) { g.fillStyle = ink; g.fillRect(x, y, 1, 1); } }));
    return c;
  }
  // a station: the front of a little train, on a square of its line's colour
  const STATION = ['kkkkkkkkk', 'kCCCCCCCk', 'kCwwwwwCk', 'kCwkkkwCk', 'kCwwwwwCk', 'kCgwwwgCk', 'kCwwwwwCk', 'kCCkCkCCk', 'kkkkkkkkk'], stationIcons = {};
  const stationIcon = rgb => stationIcons[rgb.join()] || (stationIcons[rgb.join()] = pixels(STATION, `rgb(${rgb.join(',')})`));
  // the picture on each row of the key, scaled up by the stylesheet like any other
  function keyIcon(id) {
    const from = id === 'places' ? pixels(['kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwkkwkkkwkwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk'])
      : id === 'boxes' ? pixels(['kkkkkkkk', 'krrrrrrk', 'krkkkkrk', 'krrrrrrk', 'krrrrrrk', 'krrrrrrk', 'krrrrrrk', 'kkkkkkkk'])
        : id === 'rail' ? stationIcon(CP.softColour(PLAN.rails[0].colour))
          : CP.Icons.get({ jobs: 'letter', shed: 'wrench', ferry: 'anchor', torii: 'torii', cameras: 'camera' }[id]);
    const c = document.createElement('canvas');
    c.width = from.width;
    c.height = from.height;
    c.className = 'pix';
    c.getContext('2d').drawImage(from, 0, 0);
    return c;
  }
  // the ferry on the map: its way round, dashed, once it runs; an anchor at each port, grey till it opens; and the boats where they are. bold:
  // for the ferry's own map, where the way round is wider. Only the ports you've been near show on the paper map
  function drawFerry(g, at, onCanvas, bold) {
    const ferry = CP.world.ferry, U = CP.U;
    if (!ferry) return;
    if (ferry.running()) {
      // its sea road, and the way into any port that's off it
      g.beginPath();
      for (const path of ferry.paths) path.line.forEach(([x, y], n) => (n ? g.lineTo : g.moveTo).call(g, ...at(x * U, y * U)));
      g.setLineDash([]);
      g.lineWidth = bold ? 7 : 5;
      g.strokeStyle = bold ? 'rgba(251, 245, 230, .85)' : 'rgba(251, 245, 230, .45)';
      g.stroke();
      g.setLineDash(bold ? [10, 7] : [7, 6]);
      g.lineWidth = bold ? 4 : 2.6;
      // in full on the ferry's own map, and softer on the paper map, like the railway (prompt 18)
      g.strokeStyle = bold ? '#1f5fae' : `rgb(${CP.softColour([31, 95, 174]).join(',')})`;
      g.stroke();
      g.setLineDash([]);
    }
    if (bold) return;
    for (const p of ferry.ports) {
      if (!known(p.x / U, p.y / U)) continue;
      const [x, y] = at(p.x, p.y), icon = CP.Icons.get(ferry.isOpen(p) ? 'anchor' : 'anchorNone');
      if (onCanvas(x, y)) g.drawImage(icon, x - 9, y - 9, 18, 18);
    }
    drawShips(g, at, onCanvas);
  }
  // Minato's own ferry, and yours while it's out, where they are
  function drawShips(g, at, onCanvas) {
    const world = CP.world, U = CP.U, icon = CP.Icons.get('ship');
    for (const item of [world.life.ferry.item, world.ferry.item]) {
      if (item.hidden || !known(item.at[0], item.at[1])) continue;
      const [x, y] = at(item.at[0] * U, item.at[1] * U);
      if (onCanvas(x, y)) g.drawImage(icon, x - 12, y - 8, 24, 16);
    }
  }
  // every train where it is, on the map: a short bar along its track in its line's colour, with a pale stripe of windows. Never too short to see.
  // full: in its full colour, for the station map; on the paper map it's softer, like the lines
  function drawTrains(g, at, onCanvas, full = false) {
    for (const run of CP.world.railway.runs) for (const t of run.live()) {
      const a = t.items[0] && t.items[0].at, b = t.items[t.items.length - 1].at;
      if (!a || !b || !known(a.x / CP.U, a.y / CP.U)) continue;
      const [ax, ay] = at(a.x, a.y), [bx, by] = at(b.x, b.y);
      if (!onCanvas(ax, ay)) continue;
      const len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len, mx = (ax + bx) / 2, my = (ay + by) / 2, half = Math.max(len, 12) / 2;
      g.lineCap = 'round';
      for (const [w, colour, cut] of [[9, full ? '#2b2430' : 'rgba(43, 36, 48, .55)', 0], [6, `rgb(${(full ? run.rail.colour : CP.softColour(run.rail.colour)).join(',')})`, 0], [2, '#fff4d6', 3]]) {
        g.lineWidth = w;
        g.strokeStyle = colour;
        g.beginPath();
        g.moveTo(mx - ux * (half - cut), my - uy * (half - cut));
        g.lineTo(mx + ux * (half - cut), my + uy * (half - cut));
        g.stroke();
      }
    }
  }
  // the island as seen from straight above, one pixel to a unit, in the colours each part really has
  function buildMap() {
    const L = CP.Land, Look = CP.Look, U = CP.U, width = L.NX, height = L.NY, c = document.createElement('canvas'), o = { z: 0, top: 0, side: 0, wet: 0 };
    c.width = width;
    c.height = height;
    const g = c.getContext('2d'), img = g.createImageData(width, height), px = new Uint32Array(img.data.buffer), SEA = 0xFFC8A02A;
    for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
      const x = i * U + 8, y = j * U + 8;
      Look.pixel(x, y, Look.roadsFor(Math.floor(x / 64), Math.floor(y / 64)), o);
      px[j * width + i] = o.top || SEA;
    }
    g.putImageData(img, 0, 0);
    // the road bridges, which the ground doesn't show, as the road going on over the water
    g.lineCap = 'round';
    for (const { road, from, to } of L.roads.bridges) {
      if (road.kind === 'pier' || (road.closedKey && L.roads.closed.has(road.closedKey))) continue;
      g.strokeStyle = road.kind === 'lane' ? '#c8b48c' : road.bridge === 'stone' ? '#b94a3c' : '#6a6672';
      g.lineWidth = road.half * 2 / U;
      g.beginPath();
      for (let n = from; n <= to; n++) (n > from ? g.lineTo : g.moveTo).call(g, road.line[n][0] / U, road.line[n][1] / U);
      g.stroke();
    }
    // the railway, as a line in its own colour, softened so it sits on the land (prompt 18). Its stations are drawn over it on the paper map,
    // as icons, and the station map draws what's open of each line over it, bold and in full
    for (const rail of L.rails.lines) {
      g.beginPath();
      rail.line.forEach((p, n) => (n ? g.lineTo : g.moveTo).call(g, p[0] / U, p[1] / U));
      if (rail.loop) g.closePath();
      // a faint dark edge, so a light line still shows on the grass
      g.strokeStyle = 'rgba(52, 44, 58, .3)';
      g.lineWidth = 2.4;
      g.stroke();
      g.strokeStyle = `rgb(${CP.softColour(rail.colour || [78, 70, 80]).join(',')})`;
      g.lineWidth = 1.4;
      g.stroke();
    }
    return c;
  }
  // blank paper, with the colour showing only where you've been, its edge rough like something drawn in a hurry, and EDGE units of open sea
  // all round, where the ferry sails
  function paperMap() {
    const width = mapCanvas.width, height = mapCanvas.height, PW = width + EDGE * 2, PH = height + EDGE * 2, c = mapPaper || (mapPaper = document.createElement('canvas'));
    c.width = PW;
    c.height = PH;
    const g = c.getContext('2d'), from = mapCanvas.getContext('2d').getImageData(0, 0, width, height), im = g.createImageData(PW, PH), a = from.data, b = im.data;
    for (let j = 0, n = 0; j < PH; j++) for (let i = 0; i < PW; i++, n += 4) {
      const x = i - EDGE, y = j - EDGE, inside = x >= 0 && y >= 0 && x < width && y < height, wob = (CP.hash(x, y) - .5) * 7, wob2 = (CP.hash(y, x + 9) - .5) * 7;
      if (inside && known(CP.clamp(x + wob, 0, width - 1), CP.clamp(y + wob2, 0, height - 1))) { const m = (y * width + x) * 4; b[n] = a[m]; b[n + 1] = a[m + 1]; b[n + 2] = a[m + 2]; } else {
        // what you haven't seen is just the shape of the island, the way an old map would have it
        const land = inside && CP.Land.shoreAt(x * CP.U + 8, y * CP.U + 8) > 0, q = land ? ((x + y) % 3 === 0 ? 30 : 22) : (x + y) % 7 === 0 ? 8 : 0;
        b[n] = 238 - q; b[n + 1] = 226 - q; b[n + 2] = 196 - q;
      }
      b[n + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }
  // a card over the picture. Biscuit waits while it's open. keys: what it does with key presses. shut: called once it's gone, however it went
  function openPanel(title, keys, shut = null) {
    closePanel();
    panelShut = shut;
    CP.Input.held++;
    panelKeys = keys || (e => { if (e.code === 'Escape' || e.code === 'Enter') closePanel(); });
    CP.Input.pushModal(panelKeys);
    const veil = el('div', 'veil', root), box = el('div', 'panel box', veil);
    veil.id = 'panelveil';
    root.classList.add('carded');
    el('h2', '', box, title);
    panel = veil;
    return box;
  }
  function closePanel() {
    if (!panel) return;
    panel.remove();
    panel = null;
    root.classList.remove('carded');
    CP.Input.popModal(panelKeys);
    CP.Input.held--;
    const shut = panelShut;
    panelShut = null;
    if (shut) shut();
  }
  return {
    el, button, openPanel, closePanel, placeName,
    // the map goes in with everything else that's remembered
    keepMap() {
      if (unsaved) CP.Post.state.explored = String.fromCharCode(...seen.map(v => v + 48));
      unsaved = false;
    },
    // the whole island at once, for riding through every torii
    revealMap() {
      seen.fill(1);
      for (const p of CP.Props.places) beenTo()[p.id] = true;
      unsaved = true;
      this.keepMap();
      CP.Post.save();
    },
    // everything worth remembering, put away: where you are, and what you've seen of the map
    keepGame() {
      const m = CP.world.moped;
      if (!CP.world.adrift()) CP.Post.state.where = { x: Math.round(m.x), y: Math.round(m.y), heading: +m.heading.toFixed(2) };
      this.keepMap();
      CP.Post.save();
    },
    /* ---------- a copy of your game in a file (the audit of 10 November, 1.5: a save lived in one browser and nowhere else) ---------- */
    // sends the game as it is to the downloads folder, and gives the file's name
    saveFile() {
      this.keepGame();
      const d = new Date(), two = n => String(n).padStart(2, '0'), name = `${FILE_NAME}-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`;
      const text = JSON.stringify({ game: FILE, version: W.version, saved: d.toISOString(), post: CP.Post.state, unlocks: CP.Unlocks.state }), a = el('a', '', document.body);
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = name;
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return name;
    },
    // what's in a file somebody chose: the game in it, and a few words about it to show before it's loaded. Nothing, if it isn't one of ours
    readSave(text) {
      const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), count = v => (Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);
      let data = null;
      try { data = JSON.parse(text); } catch { return null; }
      if (!isObject(data) || data.game !== FILE || !isObject(data.post)) return null;
      const p = data.post, when = new Date(typeof data.saved === 'string' ? data.saved : NaN);
      return {
        post: p,
        unlocks: isObject(data.unlocks) ? data.unlocks : null,
        when: Number.isNaN(when.getTime()) ? '' : when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
        version: typeof data.version === 'string' ? data.version.slice(0, 60) : '',
        done: isObject(p.done) ? Object.keys(p.done).filter(id => CP.Post.job(id)).length : 0,
        stamps: count(p.stamps),
        coins: count(p.coins),
      };
    },
    /* ---------- the title card (the audit of 10 November, 3.2) ---------- */
    /* Up when the game loads, and whenever you press Esc or Menu. Nothing moves while it's up, so it's the pause too. From here: carry on, a
       new game, the sound, what every key does, and a copy of your game in a file. Up and down move between the buttons, Enter presses one,
       and Esc goes back. first: the game has only just loaded, so the rest of the screen keeps out of the way */
    showTitle(first = false) {
      if (mapBox || (panel && !first)) return;
      const T = W.menu, post = CP.Post, st = post.state;
      let view = 'main', cursor = 0, acts = [], file = null, said = first && CP.cameBack ? T.cameBack : '';
      const keys = e => {
        const c = e.code, down = c === 'ArrowDown' || c === 'KeyS', up = c === 'ArrowUp' || c === 'KeyW';
        if ((down || up) && acts.length) { cursor = (cursor + (down ? 1 : acts.length - 1)) % acts.length; mark(); return; }
        // left and right turn a volume bar up or down
        const left = c === 'ArrowLeft' || c === 'KeyA', right = c === 'ArrowRight' || c === 'KeyD';
        if ((left || right) && acts[cursor] && acts[cursor].step) { acts[cursor].step(right ? 1 : -1); return; }
        // a button that has the keyboard's eye answers to Space by itself
        if (c === 'Enter' || (c === 'Space' && !(e.target && e.target.closest && e.target.closest('button')))) { if (acts[cursor]) acts[cursor].click(); return; }
        if (c === 'Escape') { if (view === 'main') closePanel(); else show('main'); }
      };
      const box = openPanel(W.title, keys, () => {
        CP.paused = false;
        root.classList.remove('titled');
        CP.world.showcase(null);
        if (first) CP.world.story.welcome();
      });
      // the camera shows the island off behind the first card: a tour for a new game, a slow turn round you otherwise (prompt 80)
      if (first) CP.world.showcase(st.opened ? 'orbit' : 'tour');
      CP.paused = true;
      CP.Audio.setEngine(0, false);
      if (first) root.classList.add('titled');
      box.classList.add('titlepanel');
      // the user's logo (prompt 105), standing a little way out of the top of the card. The name's still there for a screen reader, and
      // shows as words if the picture can't be had
      const name = box.querySelector('h2'), logo = el('img', 'titlelogo', null);
      logo.alt = '';
      logo.draggable = false;
      logo.onload = () => name.classList.add('unseen');
      logo.onerror = () => logo.remove();
      logo.src = 'assets/logo.webp';
      name.before(logo);
      const body = el('div', 'titlebody', box);
      const mark = () => acts.forEach((b, k) => b.classList.toggle('cursor', k === cursor));
      const act = (parent, text, fn, cls = 'btn') => {
        const b = button(parent, text, fn, cls);
        b.addEventListener('pointerenter', () => { cursor = acts.indexOf(b); mark(); });
        acts.push(b);
        return b;
      };
      /* a volume bar: ten blocks and how loud it is. Click a block, or press left and right while it has the cursor. Enter goes up a step,
         and round to nothing after the top (prompt 80) */
      const bar = (parent, which) => {
        const U = CP.Unlocks, b = act(parent, '', null, 'btn small vol'), blocks = [], said = el('b', '', null);
        for (let k = 0; k < 10; k++) blocks.push(el('i', '', b));
        b.append(said);
        const draw = () => { const n = Math.round(U.state[which] * 10); blocks.forEach((q, k) => q.classList.toggle('on', k < n)); said.textContent = n ? n * 10 + '%' : T.off; };
        b.step = d => { U.setLevel(which, U.state[which] + d / 10); draw(); };
        b.onclick = e => {
          const hit = e.target.closest && e.target.closest('i'), k = blocks.indexOf(hit);
          if (k >= 0) U.setLevel(which, U.state[which] === (k + 1) / 10 ? k / 10 : (k + 1) / 10);
          else U.setLevel(which, U.state[which] >= 1 ? 0 : U.state[which] + .1);
          draw();
        };
        draw();
        return b;
      };
      const show = (to, at = 0) => {
        view = to;
        acts = [];
        body.textContent = '';
        views[to]();
        cursor = Math.min(at, acts.length - 1);
        mark();
      };
      // the file chooser is the browser's own. What comes back is looked at first, and loaded only on a yes
      const input = this.fileInput || (this.fileInput = el('input', '', root));
      input.type = 'file';
      input.accept = '.json,application/json';
      input.hidden = true;
      input.onchange = async () => {
        const f = input.files && input.files[0];
        if (!f || !box.isConnected) return;
        let found = null;
        try { if (f.size < 4e6) found = this.readSave(await f.text()); } catch { /* not one of ours */ }
        input.value = '';
        if (!box.isConnected) return;
        file = found ? { ...found, name: f.name } : null;
        show('load', file && st.opened ? 1 : 0);
      };
      const views = {
        main: () => {
          const col = el('div', 'stack', body);
          act(col, st.opened ? T.go : T.start, closePanel);
          if (st.opened) act(col, T.fresh, () => show('fresh', 1));
          act(col, T.keys, () => show('keys'));
          act(col, T.sound, () => show('sound'));
          // once the game's been finished: the play-again card, with the camera and free ride
          // only once this game's ending has been, so it can't wipe a second time through in one click. The menu's own closing (back to the
          // game) waits for the play-again card's, so nothing moves while it's up
          // since 0.277v it's there whenever this browser has finished the game once, and Start again asks first
          if (post.did('z2') || CP.Unlocks.state.finished) act(col, T.again, () => { const shut = panelShut; panelShut = null; this.showPlayAgain(shut, true); });
          const files = el('div', 'titlefiles', body);
          el('small', 'muted', files, said || T.where);
          const row = el('div', 'gap wrap', files);
          if (st.opened) act(row, T.save, () => { const at = cursor; said = T.saved(this.saveFile()); show('main', at); }, 'btn small');
          act(row, T.load, () => input.click(), 'btn small');
          el('small', 'muted', body, W.version);
        },
        // what every key does
        keys: () => {
          if (CP.isTouch()) el('p', '', body, T.touch);
          else {
            const list = el('div', 'keylist', body);
            for (const [key, what] of [...T.keyList, ...(CP.Unlocks.state.freeRide ? [T.keyFree] : [])]) { el('b', '', list, key); el('span', '', list, what); }
            for (const line of T.keyNotes) el('small', 'muted', body, line);
          }
          act(body, T.back, () => show('main'));
        },
        // the sound: all of it on or off, how loud the sound and the music are, and which music (prompt 80; the switches were on the main card)
        sound: () => {
          const list = el('div', 'settings', body), U = CP.Unlocks;
          const set = el('div', 'setting', list);
          el('span', 'name', set, T.allSound);
          const sound = act(el('div', 'choice', set), st.sound ? T.on : T.off, () => {
            st.sound = !st.sound;
            post.save();
            CP.Audio.setMuted(!st.sound);
            sound.textContent = st.sound ? T.on : T.off;
          }, 'btn small');
          for (const [which, name] of [['soundLevel', T.soundLevel], ['musicLevel', T.musicLevel]]) {
            const row = el('div', 'setting', list);
            el('span', 'name', row, name);
            bar(el('div', 'choice', row), which);
          }
          const set2 = el('div', 'setting', list);
          el('span', 'name', set2, T.music);
          const music = act(el('div', 'choice', set2), U.state.recorded ? T.recorded : T.coded, () => {
            U.setRecorded(!U.state.recorded);
            CP.Music.setRecorded(U.state.recorded);
            music.textContent = U.state.recorded ? T.recorded : T.coded;
          }, 'btn small');
          if (!CP.isTouch()) el('small', 'muted', body, T.levelNote);
          act(body, T.back, () => show('main', st.opened ? 3 : 2));
        },
        // a new game: asked twice, with Back as the button you land on
        fresh: () => {
          el('p', '', body, T.freshSure);
          const col = el('div', 'stack', body);
          act(col, T.freshYes, () => this.startOver());
          act(col, T.back, () => show('main'));
        },
        // a file's been chosen: what's in it, and what loading it would replace
        load: () => {
          if (!file) { el('p', '', body, T.notOurs); act(body, T.back, () => show('main')); return; }
          el('p', '', body, T.loadHas(file.done, file.stamps, file.coins));
          el('small', 'muted', body, T.loadWhat(file.name, file.when, file.version));
          if (st.opened) el('p', 'warn', body, T.loadOver(Object.keys(st.done).length));
          const col = el('div', 'stack', body);
          act(col, T.loadYes, () => {
            if (!post.restore(file.post)) { said = T.noRoom; show('main'); return; }
            if (file.unlocks) CP.Unlocks.restore(file.unlocks);
            // nothing may save over it before the game has loaded again
            CP.leaving = true;
            post.save = () => {};
            location.reload();
          });
          act(col, T.back, () => show('main'));
        },
      };
      show('main');
    },
    /* The small map on the post box card (0.281v): the paper map as far as you know it, all of it at once, with you on it, where what's
       aboard is going (round), and where each thing in the box would send you (square, in its kind's colour). focusId: the one that's
       pointed at, ringed, with a dashed line to it from where you are. fresh: paint the paper again first (once, as the card opens) */
    drawDispatchMap(c, pins, focusId, fresh = false) {
      if (!mapCanvas || mapCanvas.bridges !== CP.Minimap.bridges()) { mapCanvas = buildMap(); mapCanvas.bridges = CP.Minimap.bridges(); fresh = true; }
      if (fresh || !mapPaper) paperMap();
      const g = c.getContext('2d'), k = c.width / PLAN.width, U = CP.U, at = (x, y) => [Math.round(x / U * k), Math.round(y / U * k)], m = CP.world.moped, [mx, my] = at(m.x, m.y);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, c.width, c.height);
      g.drawImage(mapPaper, EDGE, EDGE, PLAN.width, PLAN.height, 0, 0, c.width, Math.round(PLAN.height * k));
      const INK = '#2b2430', focus = pins.find(p => p.id === focusId);
      if (focus) {
        const [x, y] = at(focus.x, focus.y), beat = (performance.now() / 300) % 2 < 1 ? 7 : 9;
        g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 3]);
        g.beginPath(); g.moveTo(mx, my); g.lineTo(x, y); g.stroke();
        g.setLineDash([]);
        g.lineWidth = 3; g.beginPath(); g.arc(x, y, beat, 0, 6.283); g.stroke();
        g.strokeStyle = '#fffbe6'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, beat, 0, 6.283); g.stroke();
      }
      for (const p of pins) {
        const [x, y] = at(p.x, p.y);
        g.fillStyle = INK;
        if (p.aboard) { g.beginPath(); g.arc(x, y, 5, 0, 6.283); g.fill(); g.fillStyle = p.colour; g.beginPath(); g.arc(x, y, 3.4, 0, 6.283); g.fill(); }
        else { g.fillRect(x - 5, y - 5, 10, 10); g.fillStyle = p.colour; g.fillRect(x - 3, y - 3, 6, 6); }
      }
      // you: a white dot with a red middle
      g.fillStyle = INK; g.beginPath(); g.arc(mx, my, 6, 0, 6.283); g.fill();
      g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(mx, my, 4.4, 0, 6.283); g.fill();
      g.fillStyle = '#d8432c'; g.beginPath(); g.arc(mx, my, 2.2, 0, 6.283); g.fill();
    },
    // the title card itself, not just any card while the game waits (a note from N pauses it over the bag, say)
    // (the play-again card opened from the Menu counts: the game's still waiting, and the menu's music plays on)
    titleUp: () => !!panel && !!CP.paused && !!panel.querySelector('.titlepanel, .frommenu'),
    panelOpen: () => !!panel,
    // the station or port map that's open, if one is: { here, stops, go, ferry }. For the test robot
    mapPick: () => mapStation,
    init() {
      root.setAttribute('aria-label', W.title);
      document.title = W.title;
      // down the right-hand side: the map and the time, then what you've earned, then the buttons
      const side = el('div', '', root);
      side.id = 'side';
      CP.Minimap.init(side);
      this.side = side;
      const clock = el('div', 'box gap', side);
      clock.id = 'clock';
      this.clock = { icon: null, name: '', day: el('span', '', clock), time: el('span', 'muted', clock), box: clock };
      const tools = el('div', 'box gap', side);
      tools.id = 'tools';
      // each button says its key underneath, so there's always somewhere to look one up (the audit of 10 November, 3.2)
      const keyed = (b, key) => { if (!CP.isTouch()) el('small', 'key', b, key); return b; };
      keyed(button(tools, W.bagButton, () => this.openBag(), 'btn small'), 'B');
      keyed(button(tools, W.mapButton, () => this.toggleMap(), 'btn small'), 'M');
      // Auto: whatever you're riding takes you to the next address
      const auto = keyed(button(tools, W.pilotButton, () => CP.world.pilot.toggle(), 'btn small'), 'G');
      // on the train: straight to your stop
      const skip = keyed(button(tools, W.rail.skip, () => (CP.world.ferry.aboard ? CP.world.ferry.skip() : CP.world.railway.skip()), 'btn small'), 'Space');
      skip.hidden = true;
      // the title card: the game waits, and the keys, the sound and a copy of your game in a file are all there
      keyed(button(tools, W.menu.button, () => this.showTitle(), 'btn small'), 'Esc');
      CP.bus.on('key', e => { if (e.code === 'Escape') this.showTitle(); });
      CP.bus.on('aboard', () => { skip.hidden = !CP.world.railway.aboard && !CP.world.ferry.aboard; });
      CP.bus.on('pilot', () => auto.classList.toggle('on', CP.world.pilot.on));
      if (CP.isTouch()) {
        this.fly = button(tools, W.flyButton, () => CP.world.toggleFreeRide(), 'btn small');
        this.fly.hidden = true;
        const honk = el('button', 'btn', root, W.honkButton);
        honk.id = 'honk';
        honk.addEventListener('pointerdown', e => { e.preventDefault(); CP.world.honk(); });
        // the stick: press anywhere on the left, and drag
        const zone = el('div', '', root), knob = el('div', '', root);
        zone.id = 'stickzone';
        knob.id = 'stick';
        knob.hidden = true;
        let id = null, cx = 0, cy = 0;
        zone.addEventListener('pointerdown', e => {
          id = e.pointerId; cx = e.clientX; cy = e.clientY;
          try { zone.setPointerCapture(id); } catch { /* the stick still works without it */ }
          knob.hidden = false;
          knob.style.transform = `translate(${cx}px, ${cy}px)`;
          e.preventDefault();
        });
        zone.addEventListener('pointermove', e => {
          if (e.pointerId !== id) return;
          const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), r = 46, k = Math.min(1, d / r);
          CP.Input.joy.x = k < .12 ? 0 : dx / (d || 1) * k;
          CP.Input.joy.y = k < .12 ? 0 : dy / (d || 1) * k;
          knob.style.transform = `translate(${cx + dx / (d || 1) * Math.min(d, r)}px, ${cy + dy / (d || 1) * Math.min(d, r)}px)`;
        });
        const end = e => { if (e.pointerId === id) { id = null; CP.Input.joy.x = CP.Input.joy.y = 0; knob.hidden = true; } };
        zone.addEventListener('pointerup', end);
        zone.addEventListener('pointercancel', end);
      }
      this.initPost();
    },
    fatal(text) { el('div', 'box', root, text).id = 'fatal'; },
    loading() { const b = el('div', 'box', root, W.loading); b.id = 'loading'; return b; },
    // a few words at the bottom of the screen, for a few seconds. The seconds only count while they can be read: not while the window's out
    // of sight or the title card is up. A lesson used to be gone for good if you looked away while it was up (the audit of 10 November, 3.3)
    note(text, seconds = 3) {
      const old = document.getElementById('note');
      if (old) old.remove();
      const n = el('div', 'box', root, text);
      n.id = 'note';
      let left = seconds;
      const tick = setInterval(() => {
        if (!n.isConnected) { clearInterval(tick); return; }
        if (document.hidden || CP.paused) return;
        left -= .25;
        if (left <= 0) { clearInterval(tick); n.remove(); }
      }, 250);
    },
    hint(text, seconds = 3.6) { this.note(text, seconds); },
    honked(told) {
      const old = document.getElementById('honked');
      if (old) old.remove();
      if (!told) return;
      const b = el('div', 'box', root, W.honked);
      b.id = 'honked';
      setTimeout(() => b.remove(), 1100);
    },
    // names the place you're riding into, and keeps everything that follows the picture up to date
    track(world, dt) {
      const m = world.moped, x = m.x / CP.U, y = m.y / CP.U;
      let now = null;
      for (const p of CP.Props.places) if (Math.hypot(x - p.x, y - p.y) < p.r && (!now || p.r < now.r)) now = p;
      if (now && now.id !== here) {
        here = now.id;
        beenTo()[here] = true;
        const old = document.getElementById('banner');
        if (old) old.remove();
        const b = el('div', 'box', root, placeName(here));
        b.id = 'banner';
        clearTimeout(bannerTimer);
        bannerTimer = setTimeout(() => b.remove(), 2800);
      }
      explore(m.x, m.y);
      this.trackPost(world, dt);
      this.trackClock();
      if (this.fly) {
        const can = !!CP.Unlocks.state.freeRide, on = can && CP.Terrain.flying;
        if (this.fly.hidden === can) this.fly.hidden = !can;
        if (this.fly.classList.contains('on') !== on) this.fly.classList.toggle('on', on);
      }
      CP.Minimap.draw(world);
      if (mapBox) this.drawMap();
    },
    // the day, the time, and what the weather's doing
    trackClock() {
      const Sky = CP.Sky, c = this.clock, day = W.clock.day(Sky.day()), time = Sky.time(), icon = Sky.wet() > .5 && CP.Look.now.snow < .5 ? 'rain' : CP.Look.now.snow > .5 ? 'snow' : Sky.night() ? 'moon' : 'sun';
      if (c.day.textContent !== day) c.day.textContent = day;
      if (c.time.textContent !== time) c.time.textContent = time;
      if (c.name !== icon) {
        if (c.icon) c.icon.remove();
        c.name = icon;
        c.icon = CP.Icons.node(icon, 'small');
        c.box.prepend(c.icon);
      }
    },
    /* The paper map. On a platform it's the station map instead: station is { run, i, go }, the line, the station you're at, and what happens
       when you pick another. The ones you can go to are lit up and numbered. It zooms in where you point, with the wheel, + and - or the
       buttons, and drags about. A click that isn't a drag picks a station, or, for testing, takes you there */
    toggleMap(station = null) {
      if (mapBox) {
        if (!mapStation) keptZoom = mapView.z;
        // a station's map shut without a stop chosen: a "not now", which the train lesson needs to hear about
        const shut = mapStation && !mapStation.ferry && !mapStation.picked;
        mapBox.remove();
        mapBox = null;
        mapStation = null;
        if (shut) CP.bus.emit('stationShut');
        this.keyBox = null;
        CP.Input.popModal(this.mapKeys);
        CP.Input.held--;
        return;
      }
      if (panel) return;
      // not over a story scene (0.277v). A station's or a port's own map still opens: the train lesson needs it
      if (!station && CP.world && CP.world.story && CP.world.story.moment) return;
      // the map key on a platform opens the station map
      const railway = CP.world && CP.world.railway, platform = !station && railway && railway.picker();
      if (platform) { railway.offered = platform; railway.pick(platform); return; }
      // drawn again once a broken bridge has been mended, so the map shows it
      if (!mapCanvas || mapCanvas.bridges !== CP.Minimap.bridges()) { mapCanvas = buildMap(); mapCanvas.bridges = CP.Minimap.bridges(); }
      paperMap();
      CP.Input.held++;
      mapStation = station;
      // it opens as close as it was last time, round you. The station map opens on the whole map, so every station shows
      const m = CP.world.moped;
      mapView.z = station ? 1 : keptZoom;
      mapView.x = m.x / CP.U;
      mapView.y = m.y / CP.U;
      mapView.t = 0;
      const R = W.rail, go = stop => { station.picked = true; this.toggleMap(); station.go(stop); };
      this.mapKeys = e => {
        if (station && e.code.startsWith('Digit')) { const n = +e.code.slice(5) || 10, stop = stopsOf(station)[n - 1]; if (stop) go(stop); return; }
        if (e.code === 'KeyM' || e.code === 'Escape' || e.code === 'Enter') this.toggleMap();
        else if (e.code === 'Equal' || e.code === 'NumpadAdd') this.zoomMap(ZOOM_STEP);
        else if (e.code === 'Minus' || e.code === 'NumpadSubtract') this.zoomMap(1 / ZOOM_STEP);
        else if (e.code === 'KeyK' && !mapStation) this.foldKey();
      };
      CP.Input.pushModal(this.mapKeys);
      mapBox = el('div', 'veil', root);
      mapBox.id = 'mapveil';
      // a tap outside the map closes it too, which is the only way on a phone
      mapBox.onpointerdown = e => { if (e.target === mapBox) this.toggleMap(); };
      const box = el('div', 'panel box', mapBox);
      el('h2', '', box, !station ? W.mapTitle : station.ferry ? W.ferry.title(W.ferry.ports[station.here.port.id]) : R.title(R.stations[station.here.run.stations[station.here.i].id]));
      const wrap = el('div', 'mapwrap', box), c = el('canvas', '', wrap);
      c.id = 'mapview';
      c.width = (PLAN.width + EDGE * 2) * 2;
      c.height = (PLAN.height + EDGE * 2) * 2;
      c.style.setProperty('--shape', c.width / c.height);
      if (station) c.classList.add('stations');
      const zoom = el('div', 'mapzoom', wrap);
      button(zoom, '+', () => this.zoomMap(ZOOM_STEP), 'btn small');
      button(zoom, '−', () => this.zoomMap(1 / ZOOM_STEP), 'btn small');
      button(zoom, W.map.whole, () => this.zoomMap(0), 'btn small');
      if (!station) this.mapKey(wrap);
      const foot = el('div', 'gap', box);
      el('small', 'muted', foot, station ? CP.words(station.ferry ? W.ferry.pick : R.pick) : W.mapHelp + (CP.testing ? ' ' + W.mapHelpTest : ''));
      if (station) button(foot, R.notNow, () => this.toggleMap(), 'btn small');
      // dragging moves it about, and a press that hardly moves is a click
      let press = null;
      const end = () => { press = null; c.classList.remove('dragging'); };
      c.onpointerdown = e => {
        if (e.button !== 0) return;
        press = { x: e.clientX, y: e.clientY, vx: mapView.x, vy: mapView.y, moved: false };
        try { c.setPointerCapture(e.pointerId); } catch { /* it still drags */ }
      };
      c.onpointermove = e => {
        if (!press) return;
        const dx = e.clientX - press.x, dy = e.clientY - press.y;
        if (!press.moved && Math.hypot(dx, dy) < 6) return;
        press.moved = true;
        const r = c.getBoundingClientRect(), [sw, sh] = mapSpan();
        mapView.x = press.vx - dx / r.width * sw;
        mapView.y = press.vy - dy / r.height * sh;
        c.classList.add('dragging');
        this.drawMap();
      };
      c.onpointerup = e => { const p = press; end(); if (p && !p.moved) this.mapClick(c, e, station, go); };
      c.onpointercancel = end;
      c.onwheel = e => {
        e.preventDefault();
        const r = c.getBoundingClientRect();
        this.zoomMap(Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 30 : 1)), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      };
      this.drawMap();
    },
    // a click on the map: the nearest station you can go to, if it's close enough, or, for testing, there
    mapClick(c, e, station, go) {
      const r = c.getBoundingClientRect(), V = mapFrame(), U = CP.U, ux = V.left + (e.clientX - r.left) / r.width * c.width / V.k, uy = V.top + (e.clientY - r.top) / r.height * c.height / V.k;
      if (station) {
        let best = null, far = 20 / V.k;
        for (const stop of stopsOf(station)) { const [sx, sy] = station.ferry ? [stop.port.x, stop.port.y] : stop.run.stations[stop.i].mid, d = Math.hypot(sx / U - ux, sy / U - uy); if (d < far) { far = d; best = stop; } }
        if (best) go(best);
        return;
      }
      if (ux < 0 || uy < 0 || ux > PLAN.width || uy > PLAN.height) return;
      if (CP.testing && e.shiftKey) { CP.world.teleport(ux * U, uy * U); this.toggleMap(); return; }
      // a waypoint (prompt 84): a click puts it there, or moves it there. A click on it takes it away. Its pin's head is 12 pixels above its tip
      const pin = CP.Post.state.waypoint, on = pin && Math.hypot(pin.x / U - ux, pin.y / U - 12 / V.k - uy) < 16 / V.k;
      CP.world.guide.setPin(on ? null : ux * U, uy * U);
      this.drawMap();
    },
    // f: how many times closer, about the point fx, fy of the way across the map (0 to 1). 0 goes back to the whole map
    zoomMap(f, fx = .5, fy = .5) {
      const V = mapFrame(), [sw, sh] = mapSpan(), px = V.left + fx * sw, py = V.top + fy * sh;
      mapView.z = f ? CP.clamp(mapView.z * f, 1, ZOOM_MOST) : 1;
      const [sw2, sh2] = mapSpan();
      mapView.x = px + (.5 - fx) * sw2;
      mapView.y = py + (.5 - fy) * sh2;
      this.drawMap();
    },
    // the key: what each mark means. Clicking a row hides that kind of mark, or shows it again. The key folds away to a small button, and K
    // does the same. Both are remembered
    mapKey(wrap) {
      const st = CP.Post.state, K = W.map, key = el('div', 'mapkey', wrap), open = el('div', 'box keyopen', key), head = el('div', 'keyhead', open);
      this.keyBox = key;
      el('span', '', head, K.key);
      button(head, K.hide, () => this.foldKey(), 'btn small');
      for (const id of LAYERS) {
        const row = button(open, '', () => {
          const h = st.mapHide || (st.mapHide = {});
          h[id] = !h[id];
          row.classList.toggle('off', h[id]);
          CP.Post.save();
          this.drawMap();
        }, 'row keyrow');
        row.append(keyIcon(id));
        el('span', '', row, K.layers[id]);
        row.classList.toggle('off', hidden(id));
      }
      button(key, K.key, () => this.foldKey(), 'btn small keyshut');
      key.classList.toggle('folded', !!st.mapKeyShut);
    },
    foldKey() {
      const st = CP.Post.state;
      st.mapKeyShut = !st.mapKeyShut;
      if (this.keyBox) this.keyBox.classList.toggle('folded', st.mapKeyShut);
      CP.Post.save();
    },
    // a station: the map opens on where you could go. here: { run, i }, the station you're at. stops: where you could go, { run, i }
    stationMap(here, stops, go) {
      if (mapBox || panel) return false;
      this.toggleMap({ here, stops, go });
      return true;
    },
    // a ferry port: the map opens on the ferry's loop. here: { port, i }. stops: the ports you could go to, { port, i }
    ferryMap(here, stops, go) {
      if (mapBox || panel) return false;
      this.toggleMap({ here, stops, go, ferry: true });
      return true;
    },
    drawMap() {
      const c = document.getElementById('mapview');
      if (!c) return;
      // arrow keys held down move it about
      const now = performance.now(), dt = mapView.t ? Math.min(.1, (now - mapView.t) / 1000) : 0, In = CP.Input;
      mapView.t = now;
      const ax = (In.isDown('ArrowRight') || In.isDown('KeyD') ? 1 : 0) - (In.isDown('ArrowLeft') || In.isDown('KeyA') ? 1 : 0), ay = (In.isDown('ArrowDown') || In.isDown('KeyS') ? 1 : 0) - (In.isDown('ArrowUp') || In.isDown('KeyW') ? 1 : 0);
      if (ax || ay) { const [sw, sh] = mapSpan(); mapView.x += ax * sw * .7 * dt; mapView.y += ay * sh * .7 * dt; }
      const g = c.getContext('2d'), V = mapFrame(), [sw, sh] = mapSpan(), U = CP.U, world = CP.world, folk = world.folk, post = CP.Post, show = id => !hidden(id);
      // a place on the map, in map pixels, on the canvas
      const at = (x, y) => [Math.round((x / U - V.left) * V.k), Math.round((y / U - V.top) * V.k)];
      const onCanvas = (x, y, pad = 30) => x > -pad && y > -pad && x < c.width + pad && y < c.height + pad;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = false;
      g.drawImage(mapPaper, V.left + EDGE, V.top + EDGE, sw, sh, 0, 0, c.width, c.height);
      g.font = '13px DotGothic16, monospace';
      g.textAlign = 'center';
      g.lineJoin = g.lineCap = 'round';
      if (mapStation) { if (mapStation.ferry) this.drawPorts(g, at, onCanvas); else this.drawStations(g, at, onCanvas); return; }
      // the stations, with a little train in their line's colour, softened like the lines, and the trains where they are
      if (show('rail')) {
        for (const run of world.railway.runs) {
          const icon = stationIcon(CP.softColour(run.rail.colour));
          for (const st of run.stations) {
            if (!known(st.mid[0] / U, st.mid[1] / U)) continue;
            const [x, y] = at(st.mid[0], st.mid[1]);
            if (onCanvas(x, y)) g.drawImage(icon, x - icon.width, y - icon.height, icon.width * 2, icon.height * 2);
          }
        }
        drawTrains(g, at, onCanvas);
      }
      if (show('ferry')) drawFerry(g, at, onCanvas, false);
      // where the post in your bag is going, each in its own colour, and the way there
      // The one you're following is drawn in full, over the others, which are thin (the audit of 10 November, 3.1)
      // the waypoint's trail shows even with the parcels' hidden (prompt 84)
      for (const full of [false, true]) for (const t of world.guide.trails) {
        if (!!t.full !== full || (!show('jobs') && t.key !== 'pin')) continue;
        const { xs, ys, n } = t.line;
        g.beginPath();
        g.moveTo(...at(xs[t.at], ys[t.at]));
        for (let a = t.at + 8; a < n; a += 8) g.lineTo(...at(xs[a], ys[a]));
        g.lineTo(...at(xs[n - 1], ys[n - 1]));
        g.lineWidth = full ? 5 : 3;
        g.strokeStyle = full ? '#2b2430' : 'rgba(43, 36, 48, .5)';
        g.stroke();
        g.lineWidth = full ? 3 : 1.6;
        g.strokeStyle = t.colour;
        g.stroke();
      }
      // the post boxes you've found
      if (show('boxes')) for (const b of folk.boxes) if (known(b.x / U, b.y / U)) {
        const [x, y] = at(b.x, b.y);
        g.fillStyle = '#2b2430';
        g.fillRect(x - 4, y - 5, 8, 10);
        g.fillStyle = '#d8432c';
        g.fillRect(x - 3, y - 4, 6, 8);
      }
      if (show('shed') && known(folk.shed.x / U, folk.shed.y / U)) { const [x, y] = at(folk.shed.x, folk.shed.y); g.drawImage(CP.Icons.get('wrench'), x - 11, y - 10, 22, 20); }
      // and the vehicle racks you've had built, marked the same way
      if (show('shed')) for (const r of folk.racks) if (post.hasUpgrade(r.id)) { const [x, y] = at(r.x, r.y); g.drawImage(CP.Icons.get('wrench'), x - 11, y - 10, 22, 20); }
      // the cameras in the places you've been, coloured in once you've used them
      if (show('cameras')) for (const q of world.photos.list) if (known(q.x / U, q.y / U)) { const [x, y] = at(q.x, q.y); g.drawImage(CP.Icons.get(post.stickerOf(q.id) ? 'camera' : 'cameraNone'), x - 12, y - 10, 24, 20); }
      // the torii on the islands you've been to, red once you've ridden through
      if (show('torii')) for (const q of CP.Props.gates) if (known(q.x / U, q.y / U)) { const [x, y] = at(q.x, q.y); g.drawImage(CP.Icons.get(post.gateFound(q.id) ? 'torii' : 'toriiNone'), x - 12, y - 18, 24, 18); }
      // where each parcel is going
      if (show('jobs')) for (const t of world.guide.trails) {
        if (t.key === 'pin') continue;
        const [x, y] = at(t.x, t.y);
        g.fillStyle = '#2b2430';
        g.fillRect(x - 16, y - 28, 32, 28);
        g.fillStyle = t.colour;
        g.fillRect(x - 14, y - 26, 28, 24);
        g.drawImage(CP.Icons.get(t.icon), x - 12, y - 25, 24, 22);
      }
      // the waypoint you put down, a red pin with its tip on the spot (prompt 84)
      if (post.state.waypoint) { const [x, y] = at(post.state.waypoint.x, post.state.waypoint.y); g.drawImage(CP.Icons.get('pin'), x - 12, y - 21, 24, 24); }
      // you, small, with a ring going out from you so the eye finds you at once
      const [mx, my] = at(world.moped.x, world.moped.y), pulse = (performance.now() / 1400) % 1, rider = CP.Minimap.rider(world.moped.heading), S = 1.5;
      g.strokeStyle = `rgba(255, 255, 255, ${(1 - pulse) * .9})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(mx, my, 12 + pulse * 16, 0, 6.283);
      g.stroke();
      g.drawImage(rider, Math.round(mx - rider.width * S / 2), Math.round(my - rider.height * S / 2), Math.round(rider.width * S), Math.round(rider.height * S));
      // the names of places, last of all, so nothing covers them. Closer in, the smaller places get theirs too. A name that would sit on
      // another, or on you, moves a little up or down to where it's clear, if there's somewhere near
      if (show('places')) {
        const taken = [[mx - 15, my - 15, mx + 15, my + 15]], clear = (x0, y0, x1, y1) => taken.every(r => x1 <= r[0] || x0 >= r[2] || y1 <= r[1] || y0 >= r[3]), been = beenTo();
        for (const p of CP.Props.places) {
          // only where you've been. A whole region's name waits until its middle is on the map too, so it doesn't sit far out on blank paper
          if (p.r < 9 / mapView.z || !been[p.id] || (p.r > 30 && !known(p.x, p.y))) continue;
          const [x, y0] = at(p.x * U, p.y * U);
          if (!onCanvas(x, y0, 80)) continue;
          const name = placeName(p.id), w = Math.round(g.measureText(name).width) + 10, y = [0, -19, 19, -38, 38].map(d => y0 + d).find(q => clear(x - w / 2 - 1, q - 11, x + w / 2 + 1, q + 8)) ?? y0;
          taken.push([x - w / 2 - 1, y - 11, x + w / 2 + 1, y + 8]);
          g.fillStyle = '#2b2430';
          g.fillRect(x - w / 2 - 1, y - 11, w + 2, 19);
          g.fillStyle = '#fbf5e6';
          g.fillRect(x - w / 2, y - 10, w, 17);
          g.fillStyle = '#2f2630';
          g.fillText(name, x, y + 3);
        }
      }
    },
    // the ferry's map: its way round, bold and dashed, the port you're at, the ones you can go to lit up and numbered, and the boats
    drawPorts(g, at, onCanvas) {
      const { here } = mapStation, F = W.ferry, stops = stopsOf(mapStation), pulse = (performance.now() / 1100) % 1, ferry = CP.world.ferry, names = [];
      drawFerry(g, at, onCanvas, true);
      for (const p of ferry.ports) {
        const [x, y] = at(p.x, p.y), n = stops.findIndex(q => q.port === p), name = F.ports[p.id];
        if (p === here.port) {
          g.fillStyle = '#2b2430'; g.fillRect(x - 9, y - 9, 18, 18);
          g.fillStyle = '#e23a2e'; g.fillRect(x - 7, y - 7, 14, 14);
          names.push([`${name}: ${F.here}`, x, y - 20, '#e23a2e', '#fff8ec']);
        } else if (n >= 0) {
          g.strokeStyle = `rgba(255, 210, 60, ${(1 - pulse) * .95})`;
          g.lineWidth = 3;
          g.beginPath(); g.arc(x, y, 10 + pulse * 16, 0, 6.283); g.stroke();
          g.drawImage(CP.Icons.get('anchor'), x - 12, y - 12, 24, 24);
          names.push([CP.isTouch() ? name : `${n + 1} ${name}`, x, y - 22, '#fff4d6', '#2f2630']);
        } else {
          g.drawImage(CP.Icons.get('anchorNone'), x - 9, y - 9, 18, 18);
          names.push([name, x, y - 18, '#d8d2c4', '#6b5f58']);
        }
      }
      drawShips(g, at, onCanvas);
      for (const [text, x0, y, fill, ink] of names) {
        // kept inside the map, so a port by the edge still has its whole name
        const w = g.measureText(text).width + 12, x = CP.clamp(x0, w / 2 + 3, g.canvas.width - w / 2 - 3);
        g.fillStyle = '#2b2430';
        g.fillRect(Math.round(x - w / 2) - 2, Math.round(y) - 13, w + 4, 21);
        g.fillStyle = fill;
        g.fillRect(Math.round(x - w / 2), Math.round(y) - 11, w, 17);
        g.fillStyle = ink;
        g.fillText(text, x, y + 2);
      }
    },
    // the station map: what's open of every line drawn bold in its colour, the station you're at, and the ones you can go to, lit up and numbered
    drawStations(g, at, onCanvas) {
      const { here } = mapStation, R = W.rail, U = CP.U, stops = stopsOf(mapStation), pulse = (performance.now() / 1100) % 1;
      for (const run of CP.world.railway.runs) {
        const rail = run.rail, colour = `rgb(${rail.colour.join(',')})`, L = rail.length, runs = [];
        let cur = null;
        for (let d = 0; d <= L + 1; d += 3 * U) {
          const s = Math.min(d, rail.loop ? d % L : L), open = run.openAt(s), p = CP.Land.railAt(rail, s);
          if (open) { if (!cur) runs.push(cur = []); cur.push(at(p.x, p.y)); } else cur = null;
        }
        for (const pts of runs) for (const [w, c] of [[9, '#2b2430'], [5, colour]]) {
          g.beginPath();
          pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.lineWidth = w;
          g.strokeStyle = c;
          g.stroke();
        }
      }
      drawTrains(g, at, onCanvas, true);
      const label = (text, x, y, fill, ink) => {
        const w = g.measureText(text).width + 12;
        g.fillStyle = '#2b2430';
        g.fillRect(Math.round(x - w / 2) - 2, Math.round(y) - 13, w + 4, 21);
        g.fillStyle = fill;
        g.fillRect(Math.round(x - w / 2), Math.round(y) - 11, w, 17);
        g.fillStyle = ink;
        g.fillText(text, x, y + 2);
      };
      // the marks first and the names over them, so no name is ever under a mark. A station near where something in your bag is going has its
      // name in gold (prompt 22: Mizuno, for the first ride, to Mio's mill)
      const names = [], post = CP.Post, folk = CP.world.folk, goals = post.state.bag.map(e => folk.people[post.job(e.id).to]).filter(Boolean);
      const forYou = st => goals.some(g => Math.hypot(g.x - st.mid[0], g.y - st.mid[1]) < 22 * U);
      for (const run of CP.world.railway.runs) run.stations.forEach((st, j) => {
        const [x, y] = at(st.mid[0], st.mid[1]), n = stops.findIndex(q => q.run === run && q.i === j), name = R.stations[st.id];
        if (run === here.run && j === here.i) {
          g.fillStyle = '#2b2430'; g.fillRect(x - 9, y - 9, 18, 18);
          g.fillStyle = '#e23a2e'; g.fillRect(x - 7, y - 7, 14, 14);
          names.push([`${name}: ${R.here}`, x, y - 20, '#e23a2e', '#fff8ec']);
        } else if (n >= 0) {
          g.strokeStyle = `rgba(255, 210, 60, ${(1 - pulse) * .95})`;
          g.lineWidth = 3;
          g.beginPath(); g.arc(x, y, 10 + pulse * 16, 0, 6.283); g.stroke();
          g.fillStyle = '#2b2430'; g.beginPath(); g.arc(x, y, 9, 0, 6.283); g.fill();
          g.fillStyle = '#ffd23c'; g.beginPath(); g.arc(x, y, 7, 0, 6.283); g.fill();
          names.push([CP.isTouch() || n > 9 ? name : `${(n + 1) % 10} ${name}`, x, y - 20, forYou(st) ? '#ffd23c' : '#fff4d6', '#2f2630']);
        } else {
          g.fillStyle = '#2b2430'; g.fillRect(x - 4, y - 4, 8, 8);
          g.fillStyle = '#9a96a0'; g.fillRect(x - 2, y - 2, 4, 4);
        }
      });
      for (const q of names) label(...q);
    },
    // for testing: the ending without playing the whole game first
    showEnding() {
      const box = openPanel(W.ending.title), row = el('div', 'stack', null);
      box.classList.add('narrow');
      el('p', '', box, W.ending.body);
      box.append(row);
      button(row, W.ending.watch, () => this.testEnding(box));
      button(row, W.ending.plain, () => { CP.Unlocks.finish(false); this.showPlayAgain(); });
      button(row, W.ending.everything, () => { CP.Unlocks.finish(true); this.showPlayAgain(); });
      button(box, W.close, closePanel, 'btn small');
    },
    // every job done but the last, every torii and lost page found, and a real picture taken at every camera. Then the game loads again beside
    // Genzo with the sack in your bag, so the ending plays just as it would. A picture is a whole frame drawn elsewhere, so they're taken one at a time
    async testEnding(box) {
      const post = CP.Post, st = post.state, photos = CP.world.photos, wait = () => new Promise(done => setTimeout(done, 30)), left = photos.list.filter(q => !post.stickerOf(q.id));
      box.textContent = '';
      const words = el('p', '', box, W.ending.ready(left.length));
      for (let k = 0; k < left.length; k++) {
        await wait();
        st.stickers[left[k].id] = photos.snap(left[k]);
        words.textContent = W.ending.ready(left.length - k - 1);
      }
      for (const j of CONTENT.jobs) if (j.id !== 'z2' && !j.side && !st.done[j.id]) st.done[j.id] = { stamps: 3, care: true, swift: true, time: 30 };
      st.stamps = Object.values(st.done).reduce((n, d) => n + d.stamps, 0);
      for (const g of PLAN.gates) st.gates[g.id] = true;
      for (const p of PLAN.pages) st.pages[p.id] = true;
      Object.assign(st, { opened: true, roads: true, mochi: 'home', bag: [], where: null });
      st.hints.testEnding = true;
      this.revealMap();
      post.save();
      CP.leaving = true;
      location.reload();
    },
    // the play-again card: everything the player has earned so far, a setting to a strip. A choice counts as soon as it's made, so Keep riding
    // keeps it too. Start again begins the story from the top
    showPlayAgain(shut = null, fromMenu = false) {
      const A = W.again, saved = CP.Unlocks.state, box = openPanel(A.title, null, shut), list = el('div', 'settings', box);
      box.classList.add('narrow');
      // from the Menu: in the middle, not pinned to the left where the first title card sits
      if (fromMenu) { box.classList.add('frommenu'); box.parentElement.classList.add('middle'); }
      let camera = CP.world.cameraAt, freeRide = saved.freeRide && saved.everything, toggle = null;
      const keep = () => CP.Unlocks.choose(camera, freeRide);
      const cam = el('div', 'setting', list);
      el('span', 'name', cam, A.camera);
      const camChoice = el('div', 'choice', cam), camNote = el('small', 'muted', cam);
      const camButtons = CONTENT.cameras.map((c, k) => button(camChoice, c.name, () => { camera = k; CP.world.setCamera(k); keep(); mark(); }, 'btn small'));
      const free = el('div', 'setting', list);
      el('span', 'name', free, A.free);
      const freeChoice = el('div', 'choice', free), freeNote = el('small', 'muted', free);
      if (saved.everything) toggle = button(freeChoice, '', () => { freeRide = !freeRide; if (!freeRide) CP.Terrain.flying = false; keep(); mark(); }, 'btn small');
      else el('span', 'muted', freeChoice, A.locked);
      const mark = () => {
        camButtons.forEach((b, n) => b.classList.toggle('on', n === camera));
        camNote.textContent = CONTENT.cameras[camera].note;
        if (toggle) { toggle.textContent = freeRide ? A.freeOn : A.freeOff; toggle.classList.toggle('on', freeRide); }
        freeNote.textContent = !saved.everything ? A.freeLocked : freeRide ? CP.words(A.freeHow) : A.freeOffNote;
      };
      const row = el('div', 'stack', box);
      // Start again asks first: it forgets the game that's under way (0.277v)
      let sure = null;
      const start = button(row, A.start, () => {
        if (!sure) { sure = el('p', 'warn', null, W.menu.freshSure); row.before(sure); start.textContent = W.menu.freshYes; return; }
        keep(); this.startOver();
      });
      button(row, A.ride, closePanel, 'btn small');
      const test = el('div', 'testing', box);
      if (!CP.testing) test.hidden = true;
      el('small', 'muted', test, W.bag.test);
      button(test, A.forget, () => {
        CP.Unlocks.forget();
        CP.Terrain.flying = false;
        CP.world.setCamera(CONTENT.tuning.camera);
        closePanel();
      }, 'btn small');
      mark();
    },
    // everything the post remembers goes, and the game loads again from the top
    startOver() {
      CP.Post.forget();
      CP.leaving = true;
      location.reload();
    },
  };
})();
