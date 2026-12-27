/* The cargo card: whatever you're riding, turning slowly on one side, and on the other each place it carries things, laid out flat as a grid of
   boxes, with everything aboard drawn whole across the boxes it takes. Pick a parcel up and drag it where it goes: the boxes it would land in
   light up green if it fits there and red if it doesn't. A tap picks it up and another tap puts it down, and the keys do the same. R, or a
   right-click, turns what you're holding. Someone hands you a parcel and the card opens with it picked up, already in its best place: move it, or
   press Done. At a post box it's the post box's card too: the letters in the box along the top, to drag into a box or tap. Nothing here is a
   rule: what goes where is CP.Post's business (fitsAt, place, take, repack). */
'use strict';
CP.Cargo = (() => {
  const W = () => CONTENT.ui.cargo;
  return {
    // o.place: the job just taken, to put somewhere. o.fromBag: go back to the bag after. o.box: you're at a post box. o.after: what happens once it's closed
    open(o = {}) {
      const UI = CP.UI, { el, button } = UI, Post = CP.Post, Icons = CP.Icons, C = W(), B = CONTENT.ui.box, moped = CP.world.moped, boxMode = !!o.box;
      if (UI.panelOpen() && !o.fromBag) return;
      if (o.fromBag) UI.closePanel();
      const entry = id => Post.state.bag.find(e => e.id === id);
      // held: what's picked up, by its job. turn: which way round it's held. cursor: the box the keys are on. drag: a pick-up following the pointer.
      // aim: the box the pointer's over, while something's held. hover: the parcel the pointer's over
      let held = o.place && Post.carrying(o.place) && Post.sizeOf(o.place) > 0 && entry(o.place).at !== 'top' ? o.place : null;
      let turn = held ? entry(held).at.turn || 0 : 0, cursor = null, drag = null, aim = null, hover = null, yaw = 2.4, spinning = false, lastX = 0, still = 0, stale = true;
      const placing = !!held;
      const done = () => { endDrag(); CP.bus.off('post', onPost); UI.closePanel(); if (o.fromBag) UI.openBag(); if (o.after) o.after(); };
      // the post box: what's in it, and any letters from it you've got aboard, which can go back. Always in the same order
      const inBox = () => CONTENT.jobs.filter(j => j.source === 'box' && !j.side && (Post.open(j.id) || Post.carrying(j.id)));
      // the favours (0.282v), on a shelf of their own: never taken with "everything", only one at a time, and they can go back
      // (and the morning rounds, since 0.283v, which aren't in CONTENT.jobs: today's, and any aboard)
      const extras = () => CONTENT.jobs.filter(j => j.side && j.source === 'box' && (Post.open(j.id) || Post.carrying(j.id))).concat(Post.rounds(), Post.state.bag.map(e => Post.job(e.id)).filter(j => j.round));
      const takeOne = (job, at) => {
        const m = CP.world.moped, p = CP.world.folk.people[job.to];
        Post.take(job.id, CP.Route.seconds(m.x, m.y, p.x, p.y), at);
        CP.Audio.pickup();
      };
      // a letter from the box goes in the best box that's free, and stays picked up, so one more tap moves it. Tapped again, it goes back
      const toggle = job => {
        if (Post.carrying(job.id)) { if (held === job.id) held = null; Post.putBack(job.id); CP.Audio.page(); }
        else if (Post.fits(job.id)) {
          takeOne(job);
          const e = entry(job.id);
          if (e && e.at && e.at !== 'top') { held = job.id; turn = e.at.turn || 0; }
        } else CP.Audio.softBump();
        render();
      };
      const takeAll = () => {
        for (const job of Post.inBox()) if (Post.fits(job.id)) takeOne(job);
        done();
      };
      const onPost = () => { if (panel.isConnected) render(); else CP.bus.off('post', onPost); };
      const build = () => MANIFEST.vehicles[Post.state.vehicle];
      // a parcel's size held one way or the other: [along, across]
      const dims = (id, t) => { const s = Post.shapeOf(id) || [1, 1]; return t ? [s[1], s[0]] : s; };
      // where something would go if the box it's held by landed on (place, col, row). grab: which of its own boxes it's held by
      const anchored = (id, place, col, row, t, grab) => ({ place, col: col - grab[0], row: row - grab[1], turn: Post.turnable(id) ? t : 0 });
      const fitsThere = (id, at) => at.col >= 0 && at.row >= 0 && Post.fitsAt(id, at);
      // for a tap: where the thing picked up would go, if you tapped this box. Tries it starting here, then reaching back from here, then turned
      const atFor = (place, col, row) => {
        if (!held) return null;
        for (const t of Post.turnable(held) ? [turn, 1 - turn] : [0]) {
          const [w, h] = dims(held, t);
          for (let dc = 0; dc < w; dc++) for (let dr = 0; dr < h; dr++) {
            const at = anchored(held, place, col, row, t, [dc, dr]);
            if (fitsThere(held, at)) return at;
          }
        }
        return null;
      };
      // what's in this box, if anything
      const whoIn = (place, col, row) => {
        for (const e of Post.state.bag) {
          const cells = Post.cellsOf(e.id, e.at);
          if (cells && cells.some(q => q[0] === place && q[1] === col && q[2] === row)) return e;
        }
        return null;
      };
      const seatCells = () => {
        const seat = Post.seat();
        return seat && seat.takes && Post.state.bag.some(e => Post.parcelOf(e.id).passenger) ? seat.takes : [];
      };
      // puts what's held where it goes: moved, if it's aboard, or taken from the post box
      const putDown = at => {
        const was = held;
        if (Post.carrying(was)) Post.place(was, at);
        else takeOne(Post.job(was), at);
        CP.Audio.pickup();
        held = null;
        cursor = null;
        aim = null;
        // the parcel you were handed is where you wanted it: that's all this card was for
        if (placing && was === o.place) { done(); return; }
        render();
      };
      const tap = (place, col, row) => {
        if (held) {
          const at = atFor(place, col, row);
          if (at) { putDown(at); return; }
          // tapping something else aboard picks that up instead
          const other = whoIn(place, col, row);
          if (other && other.id !== held) { held = other.id; turn = other.at.turn || 0; CP.Audio.page(); } else CP.Audio.softBump();
        } else {
          const e = whoIn(place, col, row);
          if (e) { held = e.id; turn = e.at.turn || 0; CP.Audio.page(); }
        }
        render();
      };
      const turnHeld = () => {
        const id = drag ? drag.id : held;
        if (!id || !Post.turnable(id)) return;
        if (drag) { drag.turn = 1 - drag.turn; drag.grab = [drag.grab[1], drag.grab[0]]; ghostShape(); aimAt(drag.x, drag.y); }
        else { turn = 1 - turn; render(); }
        CP.Audio.page();
      };
      const keys = e => {
        if (e.code === 'Escape') { if (drag) { endDrag(); render(); return; } done(); return; }
        if (e.code === 'KeyR') { turnHeld(); return; }
        if (e.code === 'Tab' && boxMode && Number.isInteger(o.postbox)) { e.preventDefault && e.preventDefault(); toBook(); return; }
        if (boxMode) {
          const n = e.code.startsWith('Digit') ? +e.code.slice(5) : 0, all = inBox();
          if (n >= 1 && n <= all.length) { toggle(all[n - 1]); return; }
          // Enter takes everything, unless the keys are on a parcel, or holding one, when it picks up or puts down as it does anywhere else
          if ((e.code === 'Enter' || e.code === 'Space') && !(cursor && (held || whoIn(cursor.place, cursor.col, cursor.row)))) { takeAll(); return; }
        }
        const P = build().places;
        if (!cursor) cursor = { place: 0, col: 0, row: 0 };
        const here = P[cursor.place];
        if (e.code === 'ArrowRight') { if (cursor.col < here.cols - 1) cursor.col++; else if (cursor.place < P.length - 1) cursor = { place: cursor.place + 1, col: 0, row: Math.min(cursor.row, P[cursor.place + 1].rows - 1) }; }
        if (e.code === 'ArrowLeft') { if (cursor.col > 0) cursor.col--; else if (cursor.place > 0) cursor = { place: cursor.place - 1, col: P[cursor.place - 1].cols - 1, row: Math.min(cursor.row, P[cursor.place - 1].rows - 1) }; }
        if (e.code === 'ArrowDown' && cursor.row < here.rows - 1) cursor.row++;
        if (e.code === 'ArrowUp' && cursor.row > 0) cursor.row--;
        if (e.code === 'Enter' || e.code === 'Space') { if (!placing || held) tap(cursor.place, cursor.col, cursor.row); else done(); return; }
        aim = held ? { ...cursor } : null;
        render();
      };
      /* ---------- the card ---------- */
      const panel = UI.openPanel(boxMode ? B.title : C.title, keys);
      panel.classList.add('helmetpanel', 'cargopanel');
      if (boxMode) panel.classList.add('boxmode');
      // at a post box: the post, and its postmark book, as two tabs (prompt 83). Tab goes across
      const toBook = () => { endDrag(); CP.bus.off('post', onPost); UI.closePanel(); CP.Postmarks.open({ box: o.postbox }); };
      const tabs = boxMode && Number.isInteger(o.postbox) ? CP.Postmarks.tabs(panel, 'post', null, toBook, o.postbox) : null;
      // whoever's handing it over, with their face and what they say, on the card that would otherwise cover them (0.278v). It doesn't
      // hold anything up: Esc and Enter work as before, and what's unsaid when the card shuts is finished over their head
      if (o.giver && o.lines && o.lines.length) {
        const strip = el('div', 'cargogiver', null);
        panel.querySelector('h2').after(strip);
        UI.hush(o.giver);
        for (const text of o.lines) UI.say(o.giver, text, { into: strip });
      }
      /* The choosing board (0.281v). At a post box, each thing waiting says what kind of post it is and how far it would take you by road,
         and a small map beside the list shows where: you, where what's aboard is going, and where each thing in the box would send you,
         on the map as far as you know it. Point at a line and its place is ringed. The distances are worked out once, as the card opens.
         Enter or Space still takes everything that fits and shuts the card, as it always did */
      const board = boxMode ? el('div', 'dispatchwrap', panel) : null, boxList = boxMode ? el('div', 'rows cargoshelf', board) : null, mapEl = boxMode ? el('canvas', 'dispatchmap', board) : null, waiting = boxMode ? el('small', 'muted waiting', panel) : null;
      const farOf = {}, KIND_COLOUR = { express: '#d8432c', registered: '#3f6fb0', plain: '#f6cf6a' };
      let focus = null;
      if (boxMode) {
        mapEl.width = 320; mapEl.height = 204;
        const m = CP.world.moped;
        for (const job of inBox().concat(extras())) {
          const p = CP.world.folk.people[job.to];
          if (p) farOf[job.id] = CP.Route.lengthOf([[m.x, m.y], ...CP.Route.way(m.x, m.y, p.x, p.y)]);
        }
      }
      const pinsOf = () => {
        const people = CP.world.folk.people, out = [];
        for (const e of Post.state.bag) { const p = people[Post.job(e.id).to]; if (p) out.push({ id: e.id, x: p.x, y: p.y, colour: Post.colourOf(e), aboard: true }); }
        for (const job of inBox()) { const p = people[job.to]; if (p && !Post.carrying(job.id)) out.push({ id: job.id, x: p.x, y: p.y, colour: KIND_COLOUR[Post.kindOf(job.id)] }); }
        // a favour: where it would send you, in green. A clue gives nothing away, and a photo shows its camera
        for (const job of extras()) {
          if (Post.carrying(job.id) || job.favour === 'clue') continue;
          const cam = job.favour === 'photo' ? CP.world.photos.list.find(q => q.id === job.photo) : null, p = cam || people[job.to];
          if (p) out.push({ id: job.id, x: p.x, y: p.y, colour: '#5fa35a' });
        }
        return out;
      };
      const drawBoard = fresh => { if (mapEl && mapEl.isConnected) UI.drawDispatchMap(mapEl, pinsOf(), focus, fresh); };
      const wrap = el('div', 'helmetwrap', panel), left = el('div', 'helmetleft', wrap), right = el('div', 'helmetright cargoright', wrap), canvas = document.createElement('canvas');
      canvas.id = 'cargoview';
      canvas.width = 200; canvas.height = 150;
      left.append(canvas);
      const name = el('small', '', left, ''), pips = el('div', 'cargopips', left), free = el('small', 'muted', left, ''), topRow = el('div', 'cargotop', left);
      const say = el('div', 'words cargosay', right), grids = el('div', 'cargogrids', right);
      const row = el('div', 'gap wrap', panel);
      const turnBtn = button(row, C.turn, turnHeld);
      // everything packed again from scratch, biggest first, so the room left is in one piece. It stays open, so you see where things went
      // (prompt 20: it used to keep everything where it was, so it mostly did nothing, and when you'd just picked something up it shut the card)
      const pack = button(row, C.pack, () => { if (!Post.repack(true)) return; held = null; aim = null; CP.Audio.page(); render(); });
      const go = boxMode ? button(row, B.takeAll, takeAll) : button(row, o.fromBag ? CONTENT.ui.bag.back : C.done, done);
      if (!CP.isTouch()) el('small', 'muted', panel, boxMode ? B.keys : C.keys);
      // a right-click turns what you're holding, instead of opening the browser's menu
      panel.addEventListener('contextmenu', e => { e.preventDefault(); turnHeld(); });
      // what a parcel is, in a few words: what, for whom, how big, and how it needs carrying
      const about = id => {
        // who it's for, as the address starts: "Hiro", "Madam Uo", "the scarecrow"
        const def = Post.parcelOf(id), job = Post.job(id), who = job.address.split('. ')[0].replace(/\.$/, '').replace(/^(The|Somebody) /, w => w.toLowerCase()), bits = [];
        if (def.size) bits.push(C.sizes[def.size.join()]);
        if (def.meter) bits.push(C.meters[def.meter]);
        if (def.bulky) bits.push(C.bulky);
        return { title: C.forWho(def.name, who), more: bits.join('. ') };
      };
      const sayAbout = () => {
        say.textContent = '';
        const show = (drag && drag.id) || held || hover;
        if (show) {
          const a = about(show);
          el('span', '', say, a.title);
          if (a.more) el('small', 'muted', say, a.more);
          if (show === held && placing && !drag) el('small', 'muted', say, CP.isTouch() ? C.placedTouch : C.placed);
        } else el('small', 'muted', say, boxMode ? B.help : Post.state.bag.some(e => e.at && e.at !== 'top') ? (CP.isTouch() ? C.moveTouch : C.move) : Post.state.bag.some(e => e.at === 'top') ? '' : C.empty);
      };
      // a parcel drawn whole: its colour, its picture, and how it's doing if it can spoil or break
      const block = (parent, e, cls = '') => {
        const def = Post.parcelOf(e.id), b = el('div', 'parcelblock ' + cls, parent);
        b.style.background = Post.colourOf(e);
        b.title = UI.parcelLine(e.id);
        b.append(Icons.node(def.icon, 'small'));
        if (def.meter && e.value !== undefined && Post.carrying(e.id)) {
          const m = el('i', 'parcelmeter', b);
          el('b', '', m).style.width = Math.round(e.value) + '%';
        }
        return b;
      };
      // the boxes it would land in, green if it fits there and red if it doesn't
      const paintAim = () => {
        for (const c of grids.querySelectorAll('.cargocell')) c.classList.remove('drop', 'nodrop');
        const id = drag ? drag.id : held;
        if (ghost) ghost.classList.remove('ok', 'no');
        if (!id || !aim) return;
        let at = null, ok = false;
        if (drag) { at = anchored(id, aim.place, aim.col, aim.row, drag.turn, drag.grab); ok = fitsThere(id, at); }
        else { at = atFor(aim.place, aim.col, aim.row); ok = !!at; if (!at) at = anchored(id, aim.place, aim.col, aim.row, turn, [0, 0]); }
        const [w, h] = dims(id, at.turn);
        for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) {
          const cell = grids.querySelector(`.cargocell[data-at="${at.place},${at.col + c},${at.row + r}"]`);
          if (cell) cell.classList.add(ok ? 'drop' : 'nodrop');
        }
        // and the parcel being dragged says so too
        if (ghost) { ghost.classList.toggle('ok', ok); ghost.classList.toggle('no', !ok); }
      };
      function render() {
        const P = build().places, taken = Post.taken(), seat = seatCells();
        name.textContent = Post.vehicle().name;
        sayAbout();
        if (tabs) tabs.count();
        if (boxMode) {
          boxList.textContent = '';
          const all = inBox();
          el('small', 'muted shelfname', boxList, C.inBox);
          if (!all.length) el('p', 'muted', boxList, B.empty);
          all.forEach((job, k) => {
            const inBag = Post.carrying(job.id), fits = inBag || Post.fits(job.id), line = el('button', 'row' + (inBag ? ' on' : '') + (held === job.id ? ' held' : ''), boxList);
            line.tabIndex = -1;
            el('span', 'num', line, String(k + 1));
            line.append(Icons.node(Post.parcelOf(job.id).icon, 'small'));
            const words = el('span', 'words', line);
            el('span', '', words, job.address);
            el('small', 'muted', words, `${B.from} ${job.from}`);
            // what kind of post it is, and how far by road from here
            const kind = Post.kindOf(job.id);
            if (kind !== 'plain') el('small', 'kind ' + kind, words, CONTENT.ui.kinds[kind]);
            if (farOf[job.id]) el('small', 'far', line, CP.Guide.far(farOf[job.id]));
            line.addEventListener('pointerenter', () => { if (focus !== job.id) { focus = job.id; drawBoard(); } });
            el('small', 'state', line, inBag ? B.taken : fits ? B.take : B.full);
            // a letter still in the box can be dragged straight into a box of yours, or tapped to go in the best one. Tapped once it's aboard, it goes back
            line.addEventListener('pointerdown', ev => {
              if (ev.button !== 0) return;
              if (!inBag && fits) startDrag(ev, job.id, [0, 0], 0, 'box', () => toggle(job));
              else pressAfter(ev, () => toggle(job));
            });
          });
          // the favours' shelf, under the post: what each asks, what it pays, and how far (a clue doesn't say)
          const more = extras();
          if (more.length) {
            const F = CONTENT.ui.favours, head = el('small', 'muted shelfname', boxList, `${F.shelf}. ${F.shelfNote}`);
            head.classList.add('favourshelf');
            for (const job of more) {
              const inBag = Post.carrying(job.id), fits = inBag || Post.fits(job.id), line = el('button', 'row favour' + (inBag ? ' on' : ''), boxList);
              line.tabIndex = -1;
              line.append(Icons.node(Post.parcelOf(job.id).icon, 'small'));
              const words = el('span', 'words', line);
              el('span', '', words, job.address);
              el('small', 'muted', words, `${B.from} ${job.from}`);
              el('small', 'kind favour', words, `${F.kinds[job.favour]} · ${F.pay(job.pay + (job.bonus || 0) + (CONTENT.jobs.find(q => q.needs.includes(job.id) && q.side) || { pay: 0 }).pay)}`);
              // a morning round can be express or registered too
              if (Post.kindOf(job.id) !== 'plain') el('small', 'kind ' + Post.kindOf(job.id), words, CONTENT.ui.kinds[Post.kindOf(job.id)]);
              el('small', 'far', line, job.favour === 'clue' ? F.unknown : farOf[job.id] ? CP.Guide.far(farOf[job.id]) : '');
              line.addEventListener('pointerenter', () => { if (focus !== job.id) { focus = job.id; drawBoard(); } });
              el('small', 'state', line, inBag ? B.taken : fits ? B.take : B.full);
              line.addEventListener('pointerdown', ev => { if (ev.button === 0) pressAfter(ev, () => toggle(job)); });
            }
          }
          const held2 = Post.heldByAnyone();
          waiting.hidden = !held2.length;
          waiting.textContent = held2.length ? `${B.waiting}: ${held2.map(j => `${Post.parcelOf(j.id).name} (${CONTENT.people[j.source] ? CONTENT.people[j.source].name : j.source})`).join(', ')}` : '';
          const can = Post.inBox().filter(j => Post.fits(j.id)).length;
          go.textContent = !can ? B.done : Post.slots() - Post.used() > 1 && can > 1 ? B.takeAll : B.takeOne;
          drawBoard();
        }
        grids.textContent = '';
        P.forEach((place, p) => {
          const group = el('div', 'cargoplace', grids);
          el('small', 'muted', group, C.places[place.name] || place.name);
          const grid = el('div', 'cargogrid', group);
          grid.style.gridTemplateColumns = `repeat(${place.cols}, var(--cell))`;
          grid.style.gridTemplateRows = `repeat(${place.rows}, var(--cell))`;
          for (let r = 0; r < place.rows; r++) for (let c = 0; c < place.cols; c++) {
            const cell = el('button', 'cargocell', grid);
            cell.tabIndex = -1;
            cell.dataset.at = `${p},${c},${r}`;
            cell.style.gridColumn = String(c + 1);
            cell.style.gridRow = String(r + 1);
            cell.addEventListener('pointerdown', ev => { if (ev.button === 0) pressAfter(ev, () => tap(p, c, r)); });
            cell.addEventListener('pointerenter', () => { if (held && !drag) { aim = { place: p, col: c, row: r }; paintAim(); } });
            if (cursor && cursor.place === p && cursor.col === c && cursor.row === r) cell.classList.add('cursor');
          }
          // Hinata's seat, where she sits instead of boxes
          const mine = seat.filter(q => q[0] === p);
          if (mine.length) {
            const cs = mine.map(q => q[1]), rs = mine.map(q => q[2]), s = el('div', 'parcelblock seat', grid);
            s.style.gridColumn = `${Math.min(...cs) + 1} / span ${Math.max(...cs) - Math.min(...cs) + 1}`;
            s.style.gridRow = `${Math.min(...rs) + 1} / span ${Math.max(...rs) - Math.min(...rs) + 1}`;
            s.title = C.seat;
            s.append(Icons.node('hinata', 'small'));
          }
          // everything aboard in this place, drawn whole
          for (const e of Post.state.bag) {
            if (!e.at || e.at === 'top' || e.at.place !== p) continue;
            const [w, h] = dims(e.id, e.at.turn), b = block(grid, e, (e.id === held ? 'held' : '') + (drag && drag.id === e.id ? ' lifted' : ''));
            b.style.gridColumn = `${e.at.col + 1} / span ${w}`;
            b.style.gridRow = `${e.at.row + 1} / span ${h}`;
            b.style.setProperty('--s', String(Math.min(w, h)));
            b.addEventListener('pointerdown', ev => {
              if (ev.button !== 0) return;
              // which of its own boxes it was picked up by
              const r = b.getBoundingClientRect(), grab = [Math.min(w - 1, Math.floor((ev.clientX - r.left) / r.width * w)), Math.min(h - 1, Math.floor((ev.clientY - r.top) / r.height * h))];
              startDrag(ev, e.id, grab, e.at.turn || 0, 'grid', () => {
                if (held === e.id) held = null;
                else if (held) { const [hc, hr] = [e.at.col + grab[0], e.at.row + grab[1]]; tap(p, hc, hr); return; }
                else { held = e.id; turn = e.at.turn || 0; CP.Audio.page(); }
                render();
              });
            });
            b.addEventListener('pointerenter', () => { if (!drag && hover !== e.id) { hover = e.id; sayAbout(); } });
            b.addEventListener('pointerleave', () => { if (!drag && hover === e.id) { hover = null; sayAbout(); } });
          }
        });
        // what's tied on top, and the boxes as a pip each: filled in the colour of what's in them
        topRow.textContent = '';
        for (const e of Post.state.bag) {
          if (e.at !== 'top') continue;
          const chip = el('div', 'gap toprow', topRow);
          block(chip, e, 'small');
          el('small', '', chip, C.onTop(Post.parcelOf(e.id).name));
        }
        pips.textContent = '';
        P.forEach((place, p) => {
          const g = el('div', 'pipgroup', pips);
          g.style.gridTemplateColumns = `repeat(${place.cols}, auto)`;
          for (let r = 0; r < place.rows; r++) for (let c = 0; c < place.cols; c++) {
            const e = whoIn(p, c, r), pip = el('i', e ? 'on' : seat.some(q => q[0] === p && q[1] === c && q[2] === r) ? 'seat' : '', g);
            if (e) pip.style.background = Post.colourOf(e);
          }
        });
        free.textContent = C.boxesFree(Post.boxes() - taken.size, Post.boxes());
        turnBtn.hidden = !(held && Post.turnable(held));
        // greyed out when packing again wouldn't change anything
        pack.disabled = !Post.packable();
        paintAim();
        stale = true;
      }
      /* ---------- dragging ---------- */
      // a press that becomes a drag once the pointer has moved a little, or a tap if it hasn't
      let press = null, ghost = null;
      function listen(on) {
        const f = on ? addEventListener : removeEventListener;
        f('pointermove', onMove);
        f('pointerup', onUp);
        f('pointercancel', onCancel);
      }
      function pressAfter(ev, onTap) {
        listen(false);
        press = { x: ev.clientX, y: ev.clientY, onTap, drag: null };
        listen(true);
      }
      function startDrag(ev, id, grab, t, from, onTap) {
        pressAfter(ev, onTap);
        press.drag = { id, grab, turn: t, from };
        ev.preventDefault();
      }
      function ghostShape() {
        if (!ghost || !drag) return;
        const cell = grids.querySelector('.cargocell'), size = cell ? cell.getBoundingClientRect().width : 40, gap = cell ? parseFloat(getComputedStyle(cell.parentNode).columnGap) || 0 : 4, [w, h] = dims(drag.id, drag.turn);
        ghost.style.width = (w * size + (w - 1) * gap) + 'px';
        ghost.style.height = (h * size + (h - 1) * gap) + 'px';
        ghost.style.setProperty('--s', String(Math.min(w, h)));
        drag.size = size + gap;
      }
      function aimAt(x, y) {
        drag.x = x; drag.y = y;
        // the box it's held by stays under the pointer
        ghost.style.left = (x - (drag.grab[0] + .5) * drag.size) + 'px';
        ghost.style.top = (y - (drag.grab[1] + .5) * drag.size) + 'px';
        const under = document.elementFromPoint(x, y), cell = under && under.closest && under.closest('.cargocell, .parcelblock'), shelf = under && under.closest && under.closest('.cargoshelf');
        aim = null;
        if (cell && cell.classList.contains('cargocell')) { const [p, c, r] = cell.dataset.at.split(',').map(Number); aim = { place: p, col: c, row: r }; }
        // over a parcel: the box of the grid beneath it, worked out from where the pointer is
        else if (cell && cell.parentNode.classList.contains('cargogrid')) {
          for (const q of cell.parentNode.querySelectorAll('.cargocell')) { const r = q.getBoundingClientRect(); if (x >= r.left && x < r.right && y >= r.top && y < r.bottom) { const [p, c, rr] = q.dataset.at.split(',').map(Number); aim = { place: p, col: c, row: rr }; break; } }
        }
        // a letter from the box, dragged back over the box, goes back in
        drag.back = !!(shelf && drag.from === 'grid' && Post.job(drag.id).source === 'box');
        if (boxList) boxList.classList.toggle('dropback', drag.back);
        paintAim();
      }
      function onMove(ev) {
        if (!press) return;
        if (!drag && press.drag && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 6) {
          drag = press.drag;
          hover = null;
          const e = entry(drag.id) || { id: drag.id, hue: Post.state.bag.length, value: 100 };
          ghost = block(document.getElementById('ui'), e, 'cargoghost');
          ghost.style.setProperty('--cell', getComputedStyle(grids).getPropertyValue('--cell'));
          ghostShape();
          render();
          CP.Audio.page();
        }
        if (drag) aimAt(ev.clientX, ev.clientY);
      }
      function onUp(ev) {
        const p = press;
        listen(false);
        press = null;
        if (!p) return;
        if (!drag) { if (p.onTap) p.onTap(); return; }
        const d = drag;
        aimAt(ev.clientX, ev.clientY);
        const at = aim && anchored(d.id, aim.place, aim.col, aim.row, d.turn, d.grab);
        endDrag();
        if (d.back) { if (held === d.id) held = null; Post.putBack(d.id); CP.Audio.page(); render(); return; }
        if (at && fitsThere(d.id, at)) { held = d.id; turn = d.turn; putDown(at); return; }
        CP.Audio.softBump();
        render();
      }
      function onCancel() { listen(false); press = null; endDrag(); render(); }
      function endDrag() {
        if (ghost) ghost.remove();
        ghost = null;
        drag = null;
        aim = null;
        if (boxList) boxList.classList.remove('dropback');
      }
      /* ---------- the picture: the vehicle as it is now, turning slowly unless you're turning it ---------- */
      canvas.addEventListener('pointerdown', e => { spinning = true; lastX = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch { /* it still turns */ } e.preventDefault(); });
      canvas.addEventListener('pointermove', e => { if (!spinning) return; yaw -= (e.clientX - lastX) * 6 / canvas.getBoundingClientRect().width; lastX = e.clientX; stale = true; });
      const release = () => { spinning = false; still = 2; };
      canvas.addEventListener('pointerup', release);
      canvas.addEventListener('pointercancel', release);
      const ctx = canvas.getContext('2d');
      let last = performance.now(), mesh = null;
      const frame = now => {
        if (!canvas.isConnected) { endDrag(); listen(false); return; }
        requestAnimationFrame(frame);
        const dt = Math.min(.05, (now - last) / 1000);
        last = now;
        if (!spinning) { still -= dt; if (still <= 0) { yaw += dt * .4; stale = true; } }
        if (moped.bike.mesh !== mesh) { mesh = moped.bike.mesh; stale = true; }
        // the ring on the small map breathes, a few times a second
        if (mapEl && focus && now - (mapEl.drawnAt || 0) > 140) { mapEl.drawnAt = now; drawBoard(); }
        if (stale && mesh) { CP.Stack.drawModel(ctx, mesh, canvas.width, canvas.height, yaw, .74, 3); stale = false; }
      };
      CP.bus.on('post', onPost);
      drawBoard(true);
      render();
      requestAnimationFrame(frame);
      CP.Audio.page();
    },
  };
})();
