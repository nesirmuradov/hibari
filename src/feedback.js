/* A note for the maker (prompt 53). Press N anywhere: the game waits, a small card comes up, and you tick what it's about, write a line if you
   like, and send it. The card goes away and the game is as it was, whether it was running, paused, or showing another card.
   The note takes with it a picture of the game from just before the card came up, the time, where you are and what you're doing, the
   version, and anything that's gone wrong lately. It's sent to feedback/submit beside the page, which tools/serve.py answers on the maker's
   own computer. Where nothing answers, it's kept in this browser and tried again later.
   The words are in content.js, under ui.feedback, and the look is in ui.css. This loads early, so that it hears about errors in what loads after it. */
'use strict';
CP.Feedback = (() => {
  const KEEP = 'delivery-artist.feedback', errors = [];
  let card = null, was = null, picked = null, shot = '', context = null, box = null, toastTimer = 0;
  const W = () => CONTENT.ui.feedback;

  // what's gone wrong lately: the last ten, each with when
  const heard = (kind, text, where) => { errors.push({ at: new Date().toISOString(), kind, text: String(text).slice(0, 300), where: where || '' }); if (errors.length > 10) errors.shift(); };
  addEventListener('error', e => heard('error', e.message || 'error', e.filename ? `${e.filename.split('/').pop().split('?')[0]}:${e.lineno}` : ''));
  addEventListener('unhandledrejection', e => heard('promise', (e.reason && (e.reason.message || e.reason)) || 'rejected', ''));

  const el = (tag, className, parent, text) => { const n = document.createElement(tag); if (className) n.className = className; if (parent) parent.append(n); if (text !== undefined) n.textContent = text; return n; };
  const typing = t => t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT');
  const round = (v, k = 10) => Math.round(v * k) / k;
  const safe = (get, or = null) => { try { const v = get(); return v === undefined ? or : v; } catch { return or; } };

  // the game's picture as it is now, small enough to send
  function picture() {
    try {
      const from = CP.Stack.canvas, k = Math.min(1, 1280 / from.width), c = document.createElement('canvas');
      CP.draw();
      c.width = Math.round(from.width * k);
      c.height = Math.round(from.height * k);
      c.getContext('2d').drawImage(from, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', .82);
    } catch { return ''; }
  }
  // where you are and what's going on, for whoever reads the note
  function gather() {
    const w = CP.world, m = w.moped, S = CP.Post.state, U = CP.U, now = new Date();
    const seen = [...document.querySelectorAll('#ui .bubble, #ui .veil h2, #ui #banner')].map(n => n.textContent.trim().slice(0, 120)).filter(Boolean).slice(0, 6);
    return {
      version: CONTENT.ui.version,
      page: location.host + location.pathname + location.search,
      real: { at: now.toISOString(), local: now.toString().slice(0, 33), zone: safe(() => Intl.DateTimeFormat().resolvedOptions().timeZone, '') },
      game: { played: Math.round(S.time), day: safe(() => CP.Sky.day()), clock: safe(() => Math.round(CP.Sky.into())), night: safe(() => CP.Sky.night()), rain: safe(() => CP.Sky.raining()) },
      player: {
        x: round(m.x / U), y: round(m.y / U), heading: safe(() => round(m.heading, 100)), speed: safe(() => Math.round(m.speed())), vehicle: S.vehicle,
        region: safe(() => CP.Music.regionAt(m.x, m.y)), land: safe(() => CP.Land.landAt(m.x / U, m.y / U).id), onRoad: safe(() => !!CP.Land.onRoad(m.x, m.y)),
        auto: safe(() => !!w.pilot.on), arcade: safe(() => !!CP.Arcade.on), aboard: safe(() => (w.railway.aboard ? 'train' : w.ferry.aboard ? 'ferry' : '')), moment: safe(() => !!w.story.moment),
      },
      progress: { opened: S.opened, done: Object.keys(S.done).length, lastDone: Object.keys(S.done).slice(-3), bag: S.bag.map(q => q.id), coins: S.coins, stamps: S.stamps, vehicles: S.vehicles, engine: S.engine, gates: Object.keys(S.gates).length, mochi: S.mochi },
      screen: { width: innerWidth, height: innerHeight, pixels: devicePixelRatio, pace: CP.pace || null, meter: CP.Meter ? safe(() => CP.Meter.summary()) : undefined, touch: CP.isTouch(), paused: !!was.paused, card: seen, camera: safe(() => round(CP.Stack.cam.yaw, 100)), sound: S.sound },
      errors: errors.slice(),
      browser: navigator.userAgent,
    };
  }
  function toast(text) {
    const root = document.getElementById('ui');
    if (box) box.remove();
    box = el('div', 'box fbtoast', root, text);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (box) box.remove(); box = null; }, 3200);
  }

  /* ---------- sending ---------- */
  const kept = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || []; } catch { return []; } };
  const keep = list => {
    // the pictures are the heavy part: if the browser won't take them all, the oldest go without theirs
    for (let n = 0; n <= list.length; n++) {
      try { localStorage.setItem(KEEP, JSON.stringify(list)); return; } catch { if (n < list.length) list[n].shot = ''; }
    }
  };
  // where notes go: feedback/ beside the page. A game opened straight from its file can't post there, so it asks the maker's computer, with the
  // pass tools/serve.py leaves in feedback/desk.js. Gives back the address for `what`, or throws with why there's none
  let pass = null;
  // asFile: set by a test, to try the way a game opened as a file sends its notes
  const asFile = () => location.protocol === 'file:' || api.asFile;
  async function desk(what) {
    if (!asFile()) return new URL('feedback/' + what, location.href);
    if (!pass) {
      await new Promise(done => { const tag = document.createElement('script'); tag.src = 'feedback/desk.js?' + Date.now(); tag.onload = tag.onerror = done; document.head.append(tag); });
      pass = window.DA_DESK || null;
    }
    if (!pass) throw new Error('opened as a file, and the desk has never been set up');
    return new URL(what + '?word=' + encodeURIComponent(pass.word), pass.at);
  }
  async function post(body) {
    // sent as plain text, so that a page opened as a file can send it without asking leave first
    let r;
    try { r = await fetch(await desk('submit'), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body) }); } catch (err) {
      throw new Error(asFile() && pass ? 'the desk isn\'t running' : String((err && err.message) || err));
    }
    if (!r.ok) throw new Error('answer ' + r.status);
    const answer = await r.json();
    if (!answer.id) throw new Error('no number');
    return answer;
  }
  // notes that couldn't be sent before, tried again. Gives back how many went, how many are left, and why the last one didn't go
  async function again() {
    let list = kept(), sent = 0;
    while (list.length) {
      try { await post(list[0]); } catch (err) { return { sent, left: list.length, why: String((err && err.message) || err).slice(0, 60) }; }
      sent++;
      list = kept().slice(1);
      keep(list);
    }
    return { sent, left: 0, why: '' };
  }
  async function send() {
    if (!card || card.sending) return;
    const note = card.note.value.trim(), choices = [...picked];
    if (!note && !choices.length) { card.hint.textContent = W().empty; return; }
    card.sending = true;
    card.send.disabled = true;
    // a note is a real one unless whoever is checking the game says otherwise (CP.Feedback.test = true). Playing with ?test in the address
    // doesn't make it a test: the maker plays that way, and their first four notes were put aside as tests because of it (0.270v)
    const body = { choices, note, shot, context, test: !!api.test };
    try {
      const answer = await post(body);
      close();
      toast(W().sent(answer.id));
      again();
    } catch (err) {
      // why it didn't go is kept with it, for whoever looks into it
      body.why = String((err && err.message) || err).slice(0, 60);
      keep([...kept(), body].slice(-8));
      close();
      toast(W().kept);
    }
  }

  /* ---------- the card ---------- */
  function toggle(id) {
    if (picked.has(id)) picked.delete(id); else picked.add(id);
    for (const b of card.chips) b.classList.toggle('on', picked.has(b.dataset.id));
    card.hint.textContent = '';
  }
  function open() {
    if (card || !CP.world) return;
    // first the picture and the facts, as they are before anything changes
    was = { paused: !!CP.paused };
    shot = picture();
    context = gather();
    picked = new Set();
    CP.paused = true;
    CP.Input.held++;
    safe(() => CP.Audio.setEngine(0, false));
    const T = W(), root = document.getElementById('ui'), veil = el('div', 'veil fbveil', root), panel = el('div', 'panel box fbpanel', veil);
    el('h2', '', panel, T.title);
    const chips = el('div', 'fbchips', panel), all = [];
    T.choices.forEach(([id, words], k) => {
      const b = el('button', 'btn small', chips);
      b.type = 'button';
      b.dataset.id = id;
      el('span', '', b, words);
      el('span', 'key', b, String(k + 1));
      b.onclick = () => { toggle(id); b.blur(); };
      all.push(b);
    });
    const note = el('textarea', 'fbnote', panel);
    note.placeholder = T.write;
    note.rows = 2;
    note.maxLength = 1500;
    const with_ = el('div', 'fbwith', panel);
    if (shot) { const img = el('img', '', with_); img.src = shot; img.alt = ''; }
    el('small', '', with_, T.goes(context.version));
    const hint = el('small', 'fbhint', panel, ''), row = el('div', 'fbrow', panel);
    const sendButton = el('button', 'btn', row), shut = el('button', 'btn small', row);
    sendButton.type = shut.type = 'button';
    el('span', '', sendButton, T.send); el('span', 'key', sendButton, 'Enter');
    el('span', '', shut, T.close); el('span', 'key', shut, 'Esc');
    sendButton.onclick = send;
    shut.onclick = close;
    const list = el('div', 'fblist', panel);
    card = { veil, note, hint, chips: all, send: sendButton, sending: false };
    // notes still waiting in this browser, why, and a way to send them now
    const waiting = kept();
    if (waiting.length) {
      const line = el('div', 'fbline fbunsent', list), words = el('span', '', line, T.unsent(waiting.length, waiting[waiting.length - 1].why || '')), now = el('button', 'btn small', line, T.retry);
      now.type = 'button';
      now.onclick = async () => {
        now.disabled = true;
        const r = await again();
        if (!card) return;
        words.textContent = r.left ? T.unsent(r.left, r.why) : T.sentNow(r.sent);
        now.disabled = false;
        now.hidden = !r.left;
      };
    }
    // how the notes sent before stand, where there's a desk to ask
    desk('list').then(at => fetch(at)).then(r => (r.ok ? r.json() : null)).then(a => {
      if (!a || !a.notes || !a.notes.length || !card) return;
      el('small', 'fbhead', list, T.yours);
      for (const n of a.notes.slice(0, 3)) {
        const line = el('div', 'fbline', list);
        el('b', n.status === 'resolved' ? 'done' : '', line, `${n.id} ${T.status[n.status] || n.status}${n.version ? ' ' + n.version.split(' ')[0] : ''}`);
        el('span', '', line, n.summary || n.note || (n.choices || []).join(', '));
      }
    }).catch(() => {});
  }
  function close() {
    if (!card) return;
    card.veil.remove();
    card = null;
    CP.Input.held--;
    CP.paused = was.paused;
  }
  // every key goes to the card while it's up, before the game hears of it
  addEventListener('keydown', e => {
    if (card) {
      e.stopImmediatePropagation();
      const inNote = e.target === card.note;
      if (e.code === 'Escape') { e.preventDefault(); close(); return; }
      // a button with the keyboard on it, like Close, answers to Enter and to Space itself
      if ((e.code === 'Enter' || e.code === 'Space') && !inNote && e.target.closest && e.target.closest('button') && card.veil.contains(e.target)) return;
      if (e.code === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey || inNote) return;
      const k = /^Digit([1-9])$/.exec(e.code), b = k && card.chips[+k[1] - 1];
      if (b) { e.preventDefault(); toggle(b.dataset.id); return; }
      // anything else you type starts the note
      if (e.key.length === 1) card.note.focus();
      return;
    }
    if (e.code === 'KeyN' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !typing(e.target) && window.CONTENT && CP.world) {
      e.preventDefault();
      e.stopImmediatePropagation();
      open();
    }
  }, true);
  addEventListener('load', () => setTimeout(again, 4000));

  const api = { open, close, send, errors, test: false, asFile: false, isOpen: () => !!card };
  return api;
})();
