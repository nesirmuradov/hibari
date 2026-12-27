/* The postmark book (prompts 80 to 83). Every post box has its own postmark, a picture of its place in one ink: the user's own pictures, made
   with ChatGPT, in assets/postmarks/. Opening a post box inks its stamp, and you press it into the book yourself, anywhere on the two pages, at
   whatever tilt you like. Once it's down it stays. The book opens at a post box, as a tab beside the post, and from the bag; a stamp still to
   press can be pressed from either. Where each one went is CP.Post's (postmark, pressPostmark). */
'use strict';
CP.Postmarks = (() => {
  const DIR = 'assets/postmarks/', W = () => CONTENT.ui.postmark;
  /* where the paper is on book.webp, as shares of its width and height, and how wide a stamp is, as a share of the book's width: measured from
     the picture (the dotted book of prompt 85, with no rings, so the stamps can go anywhere). A stamp's middle keeps far enough in that it
     stays on the paper */
  const PAPER = { x0: .037, y0: .059, x1: .962, y1: .893 }, SIZE = .128, ASPECT = 1400 / 933;
  const src = id => DIR + 'stamp-' + id + '.webp';
  let warmed = false;
  const api = {
    // the pictures, fetched while the game's going, so the book and the bag open with them already there
    warm() {
      if (warmed) return;
      warmed = true;
      for (const f of ['book', 'backpack', 'pocket', 'cover', 'handle']) new Image().src = DIR + f + '.webp';
      for (const p of CONTENT.postmarks) new Image().src = src(p.id);
    },
    src,
    // the two tabs at a post box: the post, and its postmark book. which: the one showing. A tab with a stamp to press says so
    tabs(panel, which, toPost, toBook, n) {
      const { el, button } = CP.UI, T = W(), row = el('div', 'gap booktabs');
      panel.querySelector('h2').after(row);
      const post = button(row, T.tabPost + (CP.Post.inBox().length ? ` (${CP.Post.inBox().length})` : ''), () => { if (which !== 'post' && toPost) toPost(); }, 'btn small' + (which === 'post' ? ' cursor' : ''));
      // the count is kept right as letters are taken and put back (0.277v)
      row.count = () => { const n = CP.Post.inBox().length, text = T.tabPost + (n ? ` (${n})` : ''); if (post.textContent !== text) post.textContent = text; };
      if (!CP.Post.inBox().length && !CP.Post.fromBox() && !CP.Post.boardExtras().length && which !== 'post') post.disabled = true;
      const book = button(row, T.tabBook, () => { if (which !== 'book' && toBook) toBook(); }, 'btn small' + (which === 'book' ? ' cursor' : ''));
      if (n !== null && n !== undefined && !CP.Post.postmarkPressed(n)) el('span', 'fresh', book, ' · ' + T.fresh);
      return row;
    },
    /* the book. o.box: the post box it's opened at, by number. o.fromBag: it goes back to the bag after. The stamp in your hand is that post
       box's, or the first one still to press; others still to press wait in a tray underneath, to pick up instead */
    open(o = {}) {
      const UI = CP.UI, { el, button } = UI, Post = CP.Post, T = W(), list = CONTENT.postmarks, atBox = Number.isInteger(o.box);
      api.warm();
      // hand: the stamp you're holding, by number, or null. at: where it would go, on the open book, from 0 to 1 each way. tilt: in degrees
      let hand = null, at = { x: .5, y: .5 }, tilt = 0, said = '', pointer = false, frame = 0, pressedAt = 0;
      const take = n => { hand = n; tilt = Math.round((Math.random() * 2 - 1) * 12); };
      const waiting = () => Post.postmarksWaiting();
      if (atBox && Post.postmark(o.box) && !Post.postmarkPressed(o.box)) { take(o.box); said = T.inked(list[o.box].name); }
      else if (waiting().length) take(waiting()[0]);
      const back = () => { stop(); UI.closePanel(); if (o.fromBag) UI.openBag(); };
      const toPost = () => { stop(); UI.closePanel(); UI.openBox(CP.world.folk.boxes[o.box], 'post'); };
      const keys = e => {
        if (e.code === 'Escape') { back(); return; }
        if (e.code === 'Tab' && atBox) { if (e.preventDefault) e.preventDefault(); if (Post.inBox().length || Post.fromBox() || Post.boardExtras().length) toPost(); return; }
        if (e.code === 'KeyR') { if (hand !== null) { tilt = (tilt + 10 + 180) % 360 - 180; place(); } return; }
        // with the next stamp still on its way to your hand, the key waits for it, and doesn't shut the book
        // nor does a second quick press, just after the last stamp went down (0.277v)
        if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { if (hand !== null) press(); else if (!waiting().length && performance.now() - pressedAt > 450) back(); return; }
        if (/^Digit[1-9]$/.test(e.code)) { const n = waiting()[+e.code.slice(5) - 1]; if (n !== undefined) { take(n); render(); } }
      };
      const panel = UI.openPanel(T.title, keys);
      panel.classList.add('bookpanel');
      panel.parentElement.classList.add('darkveil');
      if (atBox) api.tabs(panel, 'book', toPost, null, o.box);
      const wrap = el('div', 'bookwrap', panel), pic = el('img', 'bookimg', wrap), pages = el('div', 'bookpages', wrap);
      pic.src = DIR + 'book.webp';
      pic.alt = '';
      pic.draggable = false;
      const ghost = el('div', 'pm ghost', pages), ghostImg = el('img', '', ghost), handle = el('img', 'pmhandle', pages);
      ghostImg.draggable = false;
      handle.src = DIR + 'handle.webp';
      handle.alt = '';
      handle.draggable = false;
      const words = el('small', 'booksay', panel), tray = el('div', 'gap wrap booktray', panel), row = el('div', 'gap wrap', panel);
      button(row, o.fromBag ? T.back : T.close, back, 'btn small');
      // a stamp's middle can go anywhere it stays on the paper
      const keep = p => {
        const rx = SIZE / 2 * .92, ry = SIZE / 2 * .92 * ASPECT;
        return { x: Math.min(PAPER.x1 - rx, Math.max(PAPER.x0 + rx, p.x)), y: Math.min(PAPER.y1 - ry, Math.max(PAPER.y0 + ry, p.y)) };
      };
      const stampEl = (n, p, cls = '') => {
        const P = list[n], d = el('div', 'pm ' + cls, pages), img = el('img', '', d);
        img.src = src(P.id);
        img.alt = P.name;
        img.draggable = false;
        const day = el('b', 'pmday', d, T.day(p.day));
        day.style.color = P.ink;
        d.style.left = p.x * 100 + '%';
        d.style.top = p.y * 100 + '%';
        d.style.setProperty('--a', p.a + 'deg');
        return d;
      };
      // the stamp in your hand, over where it would go, and the wooden stamp above it
      const place = () => {
        ghost.hidden = handle.hidden = hand === null;
        wrap.classList.toggle('holding', hand !== null);
        if (hand === null) return;
        at = keep(at);
        ghost.style.left = handle.style.left = at.x * 100 + '%';
        ghost.style.top = handle.style.top = at.y * 100 + '%';
        ghost.style.setProperty('--a', tilt + 'deg');
      };
      const render = () => {
        // the stamps already down, oldest first, so a newer one lies over an older one it overlaps
        for (const q of pages.querySelectorAll('.pm:not(.ghost)')) q.remove();
        const down = list.map((_, n) => n).filter(n => Post.postmarkPressed(n)).sort((a, b) => (Post.postmark(a).when || 0) - (Post.postmark(b).when || 0));
        for (const n of down) pages.insertBefore(stampEl(n, Post.postmark(n)), ghost);
        if (hand !== null) ghostImg.src = src(list[hand].id);
        place();
        // the ones still to press, to pick up instead
        tray.textContent = '';
        const left = waiting();
        left.forEach((n, k) => {
          const b = button(tray, '', () => { take(n); render(); }, 'btn small trayitem' + (n === hand ? ' cursor' : ''));
          const img = el('img', '', b);
          img.src = src(list[n].id);
          img.alt = list[n].name;
          b.title = `${k + 1}: ${list[n].name}`;
        });
        tray.hidden = left.length < 2;
        words.textContent = [said, hand !== null ? T.press : '', left.length > 1 ? T.waiting(left.length) : '', !down.length && hand === null ? T.none : '', T.count(Post.postmarksPressed(), list.length)].filter(Boolean).join(' ');
      };
      const press = () => {
        if (hand === null) return;
        const n = hand;
        if (!Post.pressPostmark(n, at.x, at.y, tilt)) return;
        Post.postmark(n).when = Date.now();
        Post.save();
        CP.Audio.stamp();
        pressedAt = performance.now();
        said = T.pressed(list[n].name) + ' +' + CONTENT.tuning.postmarkCoins;
        hand = null;
        if (n === o.box) for (const q of panel.querySelectorAll('.booktabs .fresh')) q.remove();
        render();
        const fresh = [...pages.querySelectorAll('.pm:not(.ghost)')].pop();
        if (fresh) fresh.classList.add('fresh');
        handle.hidden = false;
        handle.classList.add('down');
        setTimeout(() => { handle.classList.remove('down'); if (hand === null) handle.hidden = true; }, 220);
        // and the next one still to press, if there is one, comes to hand after a moment
        // over a clear bit of paper, not on top of the one just pressed
        // (with the mouse in use it stays under the mouse, and doesn't jump away from it)
        setTimeout(() => { if (wrap.isConnected && hand === null && waiting().length) { take(waiting()[0]); if (!pointer) at = freeSpot(); render(); } }, 500);
      };
      // somewhere on the paper as far as it can be from every stamp already down, out of the fold
      const freeSpot = () => {
        const down = list.map((_, n) => Post.postmark(n)).filter((p, n) => p && Post.postmarkPressed(n));
        let best = at, far = -1;
        for (let x = .1; x < .92; x += .06) for (let y = .15; y < .86; y += .07) {
          if (Math.abs(x - .5) < .08) continue;
          // scored where the stamp would really land, once it's kept on the paper
          const c = keep({ x, y }), d = Math.min(9, ...down.map(p => Math.hypot(p.x - c.x, (p.y - c.y) / ASPECT)));
          if (d > far) { far = d; best = c; }
        }
        return keep(best);
      };
      const fromPointer = ev => {
        const r = wrap.getBoundingClientRect();
        at = { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height };
        pointer = true;
        place();
      };
      wrap.addEventListener('pointermove', fromPointer);
      wrap.addEventListener('pointerdown', ev => { if (ev.button === 2) { ev.preventDefault(); tilt = (tilt + 10 + 180) % 360 - 180; place(); return; } if (ev.button !== 0) return; fromPointer(ev); press(); });
      wrap.addEventListener('contextmenu', ev => ev.preventDefault());
      // the arrows move the stamp while they're held: the cards only hear a key once, so this watches them every frame
      let last = performance.now();
      const tick = now => {
        if (!wrap.isConnected) return;
        const dt = Math.min(.05, (now - last) / 1000), In = CP.Input;
        last = now;
        if (hand !== null) {
          const x = (In.isDown('ArrowRight') || In.isDown('KeyD') ? 1 : 0) - (In.isDown('ArrowLeft') || In.isDown('KeyA') ? 1 : 0), y = (In.isDown('ArrowDown') || In.isDown('KeyS') ? 1 : 0) - (In.isDown('ArrowUp') || In.isDown('KeyW') ? 1 : 0);
          if (x || y) { at = { x: at.x + x * dt * .32, y: at.y + y * dt * .32 * ASPECT }; place(); }
        }
        frame = requestAnimationFrame(tick);
      };
      const stop = () => cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
      // it starts on a free spot of the page with the fewest stamps on it, not in the fold
      if (hand !== null && !pointer) {
        const down = list.map((_, n) => Post.postmark(n)).filter((p, n) => p && Post.postmarkPressed(n)), leftSide = down.filter(p => p.x < .5).length <= down.filter(p => p.x >= .5).length;
        at = { x: leftSide ? .27 : .73, y: .47 };
        // and if one's already there, the clearest bit of paper instead
        if (down.some(p => Math.hypot(p.x - at.x, (p.y - at.y) / ASPECT) < SIZE)) at = freeSpot();
      }
      render();
      CP.Audio.page();
    },
  };
  return api;
})();
