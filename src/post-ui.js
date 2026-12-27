/* The post's screens: the bag and what's in it, the post box card, speech over people's heads, the stamps you earn, and the signposts. */
'use strict';
{
  const W = CONTENT.ui, root = document.getElementById('ui'), UI = CP.UI, { el, button } = UI, Post = CP.Post, Icons = CP.Icons;
  let bagCard = null, purse = null, signCard = null, signAt = null, bars = [], fadeEl = null, catcher = null, promptEl = null, doorEl = null;
  // by the post office the camera's ring and the post box's overlap a little: when both ways in are up, the post box's goes above
  const stackPrompts = () => { if (doorEl) doorEl.classList.toggle('above', !!promptEl); };
  const bubbles = [], tags = new Map();
  const nameOf = id => (CONTENT.people[id] ? CONTENT.people[id].name : id);
  // a parcel as it reads in a sentence: "a letter", "some tofu"
  const sayParcel = id => { const p = Post.parcelOf(id); return p.a || `${p.name.toLowerCase()} for you`; };
  // what something aboard is and who it's for, "A letter, for Hiro": who is how its address starts
  const parcelLine = id => W.cargo.forWho(Post.parcelOf(id).name, Post.job(id).address.split('. ')[0].replace(/\.$/, '').replace(/^(The|Somebody) /, w => w.toLowerCase()));
  // "+15" and a coin, on a card that says you've found something (0.282v)
  const coinBadge = (parent, coins) => {
    if (!coins) return null;
    const b = el('span', 'gap coinbadge', parent);
    b.append(Icons.node('coin', 'small'));
    el('span', '', b, '+' + coins);
    return b;
  };
  UI.coinBadge = coinBadge;
  /* ---------- letters on their own paper, and a look at one from the road (0.278v) ---------- */
  // whose paper a letter's on: by the letter (CONTENT.papers lists them), or else by who it's from
  const paperOf = job => {
    const P = CONTENT.papers;
    for (const [style, ids] of Object.entries(P.byJob)) if (ids.includes(job.id)) return style;
    for (const [style, names] of Object.entries(P.byWriter)) if (names.some(n => String(job.from).startsWith(n))) return style;
    return '';
  };
  // a line of a letter, built piece by piece and never as HTML: every g in Genzo's hand gets its loop, and a shaky hand's words each sit
  // a little off the line
  function paperLine(paper, text, style) {
    const p = el('p', '', paper);
    if (style === 'genzo') { for (const part of String(text).split(/(g)/)) { if (part === 'g') el('span', 'loop-g', p, 'g'); else if (part) p.append(document.createTextNode(part)); } }
    else if (style === 'shaky') { for (const part of String(text).split(/( +)/)) { if (!part) continue; if (part[0] === ' ') p.append(document.createTextNode(part)); else el('span', 'jit', p, part); } }
    else p.textContent = text;
    return p;
  }
  const SVG = 'http://www.w3.org/2000/svg';
  const svg = (cls, box, shapes) => {
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('class', cls);
    s.setAttribute('viewBox', box);
    s.setAttribute('aria-hidden', 'true');
    for (const [tag, attrs] of shapes) { const n = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); s.append(n); }
    return s;
  };
  // His Lordship's seal: cut from a potato, by the look of it
  const potatoSeal = () => svg('seal', '0 0 40 34', [
    ['path', { d: 'M6 9 C10 2 28 1 34 8 C40 15 37 28 28 31 C18 35 6 31 3 22 C1 16 3 12 6 9 Z', fill: '#c43a2a', opacity: '.86' }],
    ['path', { d: 'M12 12 L28 12 M20 12 L20 25 M13 25 L27 25 M14 18 L26 18', stroke: '#fffaf0', 'stroke-width': '2.4', 'stroke-linecap': 'round', fill: 'none', opacity: '.9' }],
  ]);
  const paw = (x, y, r) => [['ellipse', { cx: x, cy: y + 4, rx: 4.2, ry: 3.6, fill: '#b98f6a', transform: `rotate(${r} ${x} ${y})` }]].concat([[-4.4, -1.4], [-1.6, -4], [1.8, -4], [4.6, -1.4]].map(([dx, dy]) => ['circle', { cx: x + dx, cy: y + dy, r: 1.5, fill: '#b98f6a', transform: `rotate(${r} ${x} ${y})` }]));
  const pawPrints = () => svg('paws', '0 0 60 40', [...paw(14, 26, -18), ...paw(32, 14, 8), ...paw(48, 28, 22)]);
  /* The little card that says a letter's come aboard and can be read: "Letter from Hiro. Press R to peek". It waits for any card to shut,
     never comes up in a story scene or while Auto has the bars, stays six seconds of game time, and goes once you've looked */
  let peek = null, peekEl = null, peekHad = new Set(Post.state.bag.map(e => e.id));
  function peekWatch() {
    const now = Post.state.bag.map(e => e.id), fresh = now.filter(id => !peekHad.has(id) && Post.job(id).read);
    peekHad = new Set(now);
    if (fresh.length) peek = { id: fresh[fresh.length - 1], left: 6, up: false };
    else if (peek && !now.includes(peek.id)) peekDone();
  }
  function peekDone() {
    peek = null;
    if (peekEl) { peekEl.remove(); peekEl = null; }
  }
  function trackPeek(world, dt) {
    if (!peek) return;
    const quiet = UI.panelOpen() || world.story.moment || world.pilot.on || CP.Input.held > 0;
    if (!peek.up) {
      if (quiet) return;
      peek.up = true;
      peekEl = el('button', 'box', root);
      peekEl.id = 'peektoast';
      peekEl.tabIndex = -1;
      peekEl.append(Icons.node('letter', 'small'));
      el('span', '', peekEl, CP.words(W.peek.toast)(Post.job(peek.id).from));
      peekEl.onclick = () => UI.peekLetter();
    }
    if (peekEl) peekEl.hidden = quiet;
    if (!quiet) { peek.left -= dt; if (peek.left <= 0) peekDone(); }
  }
  /* ---------- speech ---------- */
  /* Since 0.278v a bubble has a face beside it (assets/portraits.js), and its words are built once, a span a letter, hidden, and shown one
     at a time: so the bubble is its full size from the start and nothing jumps as it types, and a word never breaks in the middle. Marks in
     the text make it move or change colour: *shaking*, ~waving~, !BIG!, and [red]colour[/] (red, blue, ink, gold, green, muted). A mark only
     opens at the start or after a space, a bracket or a quote, and only closes before a space, the end or punctuation, so "No! Full price!"
     and the blue letter's ~~~~ stay as written. A line can be plain words, or { text, expr, emote, choices }: the face to make, the sign to
     pop up over their head, and two things Pip can say back, each { label, reply, expr, emote }. Nothing is ever set as HTML: every piece is
     its own node with its own text */
  const lineOf = item => (typeof item === 'string' ? { text: item } : item || { text: '' });
  const CLOSES = '(?=$|[\\s.,?:;"\')\\]!])', MARKS = { '*': 'kt-shake', '~': 'kt-wave', '!': 'kt-big' };
  const MARK_RE = { '*': new RegExp('^\\*([^\\s*](?:[^*\\n]*?[^\\s*])?)\\*' + CLOSES), '~': new RegExp('^~([^\\s~](?:[^~\\n]*?[^\\s~])?)~' + CLOSES), '!': new RegExp('^!([^\\s!](?:[^!\\n]*?[^\\s!])?)!' + CLOSES) };
  const COLOUR_RE = /^\[(red|blue|ink|gold|green|muted)\]([^\[\]]+)\[\/\]/;
  // the words as they'll read, and the runs they're made of: [{ text, cls }]
  function parseKinetic(raw) {
    const runs = [];
    let plain = '', buf = '', i = 0;
    const push = (text, cls) => { if (buf) { runs.push({ text: buf, cls: '' }); buf = ''; } runs.push({ text, cls }); plain += text; };
    while (i < raw.length) {
      const c = raw[i];
      let m = null;
      if (c === '[') { m = COLOUR_RE.exec(raw.slice(i)); if (m) { push(m[2], 'kt-' + m[1]); i += m[0].length; continue; } }
      else if (MARKS[c] && raw[i + 1] !== c && (i === 0 || /[\s("']/.test(raw[i - 1]))) { m = MARK_RE[c].exec(raw.slice(i)); if (m) { push(m[1], MARKS[c]); i += m[0].length; continue; } }
      buf += c; plain += c; i++;
    }
    if (buf) runs.push({ text: buf, cls: '' });
    return { plain, runs };
  }
  // how each kind of voice talks: letters a second. Who has which is in CONTENT.voices; anyone else goes by how high their voice is
  const RATE = { gruff: 42, elder: 42, warm: 50, bright: 58, child: 58, dog: 50 }, STYLE_OF = {};
  for (const [style, ids] of Object.entries(CONTENT.voices || {})) for (const id of ids) STYLE_OF[id] = style;
  const voiceStyle = who => STYLE_OF[who.id] || (!who.voice ? 'warm' : who.voice < 140 ? 'gruff' : who.voice >= 300 ? 'child' : 'warm');
  // a breath after a comma, a beat at the end of a sentence, and three dots that take their time
  const pauseAfter = (t, k) => {
    const c = t[k], n = t[k + 1];
    if (c === '.' && (n === '.' || t[k - 1] === '.')) return .09;
    if (c === ',' || c === ';' || c === ':') return .12;
    if ((c === '.' || c === '!' || c === '?') && n === ' ') return .23;
    return 0;
  };
  // puts a line into a bubble, every letter in place and hidden, ready to be shown one at a time
  function buildLine(b, item) {
    const L = lineOf(item), P = parseKinetic(String(L.text));
    Object.assign(b, { item: L, text: P.plain, shown: 0, clock: 0, left: 0, chars: [], sel: 0, lines: (b.lines || 0) + 1 });
    b.line.textContent = '';
    if (b.pick) { b.pick.remove(); b.pick = null; }
    if (b.go) b.go.hidden = false;
    let n = 0;
    for (const run of P.runs) {
      const host = run.cls ? el('span', run.cls, b.line) : b.line;
      // a word is one piece that can't be broken; the spaces between words are where a line may turn
      for (const part of run.text.split(/( +)/)) {
        if (!part) continue;
        if (part[0] === ' ') { host.append(document.createTextNode(part)); for (let k = 0; k < part.length; k++) b.chars.push(null); continue; }
        const word = el('span', 'kw', host);
        for (let k = 0; k < part.length; k++) { const c = el('span', 'kc', word, part[k]); c.style.setProperty('--i', n++); b.chars.push(c); }
      }
    }
    b.expr = L.expr || 'neutral';
    if (b.face) b.face.setExpr(b.expr, true);
    if (L.emote && b.who.x !== undefined && CP.world && CP.world.folk.emote) CP.world.folk.emote(b.who, L.emote);
  }
  const markPick = b => { if (b.picks) b.picks.forEach((p, k) => p.classList.toggle('cursor', b.modal && k === b.sel)); };
  // Pip says one of two things back, and they answer it
  function choose(b, k) {
    const c = b.item.choices && b.item.choices[k];
    if (!c) return;
    const reply = [].concat(c.reply || []).map(r => (typeof r === 'string' ? { text: r, expr: c.expr, emote: c.emote } : r));
    b.item = { ...b.item, choices: null };
    if (b.pick) { b.pick.remove(); b.pick = null; }
    CP.Audio.page();
    if (b.onPick) b.onPick(reply, k); else { b.queue.unshift(...reply); b.left = 0; }
  }
  // the line's all there: the face stops talking, the bubble starts counting, and Pip's two answers come up if it has any
  function settle(b) {
    b.left = lineTime(b.text);
    if (b.face) b.face.setExpr(b.expr, false);
    const C = b.item.choices;
    // on the road they're only for a click, and not while Auto has the bars: the number keys pick a trail there
    if (!C || !C.length || b.pick || (!b.modal && CP.world && CP.world.pilot.on)) return;
    b.pick = el('div', 'bchoices', b.textBox);
    b.picks = C.map((c, k) => {
      const p = button(b.pick, '', () => choose(b, k), 'btn small');
      if (b.modal && !CP.isTouch()) el('span', 'ckey', p, String(k + 1));
      el('span', '', p, c.label);
      return p;
    });
    b.sel = 0;
    markPick(b);
    if (b.go) b.go.hidden = true;
    if (!b.modal) b.left = Math.max(b.left, 6);
  }
  function finishBubble(b) {
    for (let k = b.shown; k < b.chars.length; k++) if (b.chars[k]) b.chars[k].classList.add('on');
    b.shown = b.text.length;
    settle(b);
    b.left = 0;
  }
  // who: anyone with x, y (map pixels) and top (how high their head is, in world units), or { narrator: true } for words over Biscuit.
  // o.into: a place in a card to put the bubble, in place of over their head. o.mood: the face for lines that don't say their own.
  // o.wait: it never breaks in on somebody
  /* One person talks to you at a time (prompt 103: three at once, some with answers to pick, was too much). Somebody new who's nearer than
     whoever's talking takes over; anyone else waits their turn, and whoever was cut off before finishing their first line gets another go.
     Waiting or talking, once you've ridden tuning.talkAway away from them it's gone, answers and all. Small talk gives way to all of it.
     Not part of this: a scene, the words over Biscuit, a card, and the ride home, where Hinata and the crowds talk as you go */
  const waiting = [];
  const turns = b => !b.modal && !b.chat && !b.stay && !b.into && !b.who.narrator, talker = () => bubbles.find(turns);
  const howFar = who => { const m = CP.world.moped; return Math.hypot(who.x - m.x, who.y - m.y); };
  function say(who, text, o = {}) {
    const item = o.mood && typeof text === 'string' ? { text, expr: o.mood } : text;
    const old = bubbles.find(b => b.who === who && !b.done);
    if (old && !o.modal) {
      // they're still talking (their thanks, say) as the card that wants their words opens: the bubble moves onto the card and carries on there
      if (o.into && !old.into) { old.into = true; old.box.classList.add('incard'); old.box.style.transform = old.box.style.visibility = ''; o.into.append(old.box); }
      old.queue.push(item);
      return old;
    }
    const w = o.modal ? -1 : waiting.findIndex(q => q.who === who);
    if (w >= 0) {
      waiting[w].items.push(item);
      if (!o.into) return null;
      // they were waiting to speak, and now there's a card for their words: all of it goes there
      const [first, ...rest] = waiting.splice(w, 1)[0].items, b = say(who, first, o);
      b.queue.push(...rest);
      return b;
    }
    if (turns({ ...o, who })) {
      for (const b of bubbles.slice()) if (b.chat && !b.stay) dropBubble(b);
      const now = talker();
      if (now) {
        if (o.wait || howFar(who) >= howFar(now.who)) { waiting.push({ who, items: [item] }); return null; }
        if (now.lines === 1 && now.shown < now.text.length) waiting.push({ who: now.who, items: [now.item, ...now.queue] });
        dropBubble(now);
      }
    }
    if (!o.modal && bubbles.length >= 2) { const free = bubbles.find(b => b.chat) || bubbles.find(b => !b.queue.length && !b.modal && !b.into); if (free) dropBubble(free); }
    const faced = !!(CP.Portraits && CP.Portraits.has(who));
    const box = el('div', 'bubble box' + (o.chat ? ' chat' : '') + (o.modal ? ' modal' : '') + (faced ? ' faced' : '') + (o.into ? ' incard' : ''), o.into || root);
    const face = faced ? CP.Portraits.node(who.id) : null;
    if (face) box.append(face);
    const textBox = el('div', 'btext', box);
    if (who.name) el('b', '', textBox, who.name);
    const line = el('span', 'bline', textBox), tail = el('i', '', box);
    const b = { who, box, line, tail, textBox, face, text: '', shown: 0, left: 0, queue: [], modal: !!o.modal, chat: !!o.chat, stay: !!o.stay, into: !!o.into, style: voiceStyle(who), rate: 50 };
    b.rate = RATE[b.style] || 50;
    // a bubble in a scene sits above the sheet that catches taps, so its answers can be clicked; a tap on the rest of it moves on as before
    if (o.modal) box.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); CP.Input.press('Tap'); });
    buildLine(b, item);
    bubbles.push(b);
    return b;
  }
  function dropBubble(b) {
    b.box.remove();
    b.done = true;
    const k = bubbles.indexOf(b);
    if (k >= 0) bubbles.splice(k, 1);
  }
  const lineTime = text => Math.max(2.4, text.length * .062);
  /* People stop talking to you once you've ridden off (prompt 24): small talk a few steps away (tuning.chatAway), anything else, like thanks,
     once they're well behind you (tuning.talkAway). Not the words over Biscuit, a scene, or anyone riding along with you or cheering you home */
  const outOfEarshot = (b, m) => {
    const who = b.who, T = CONTENT.tuning;
    if (b.modal || b.stay || who.narrator || who.x === undefined) return false;
    return Math.hypot(who.x - m.x, who.y - m.y) > (b.chat ? T.chatAway : T.talkAway) * CP.U;
  };
  function trackBubbles(world, dt) {
    const S = CP.Stack, U = CP.U, m = world.moped;
    let placed = null;
    for (const b of bubbles.slice()) {
      if (b.done) continue;
      // the card a bubble was in has gone (the giver's words on the cargo card): what's left is said over their head, and anyone else stops
      if (b.into && !b.box.isConnected) { const other = talker(); if (other) dropBubble(other); b.into = false; b.box.classList.remove('incard'); root.append(b.box); }
      if (!b.into && outOfEarshot(b, m)) { dropBubble(b); continue; }
      // typed out, with a little voice, a breath at a comma and a beat at the end of a sentence
      if (b.shown < b.text.length) {
        b.clock += dt;
        let spoke = null;
        while (b.shown < b.text.length && b.clock >= 0) {
          const k = b.shown++, c = b.chars[k];
          if (c) { c.classList.add('on'); if (b.shown % 3 === 0) spoke = c; }
          b.clock -= 1 / b.rate + (b.shown < b.text.length ? pauseAfter(b.text, k) : 0);
        }
        if (spoke && b.who.voice) CP.Audio.blip(b.who.voice * 2, b.style, b.expr, !!spoke.closest('.kt-big'));
        if (b.shown >= b.text.length) settle(b);
      } else if (!b.modal) {
        b.left -= dt;
        if (b.left <= 0) {
          if (b.queue.length) buildLine(b, b.queue.shift()); else { dropBubble(b); continue; }
        }
      }
      if (b.into) continue;
      // below: under whoever's talking instead of over their head, so that whatever's behind them stays in sight
      const who = b.who, here = world.lookAt || m, wx = who.narrator ? here.x : who.x, wy = who.narrator ? here.y : who.y, wz = CP.Land.heightAt(wx, wy) + (who.below ? 0 : who.narrator ? 1.8 : (who.top || 1.5) + .3), at = S.toScreen(wx / U, wy / U, wz), r = b.box.getBoundingClientRect(), pad = 8;
      // someone out of sight keeps their words with them, instead of pinning them to the edge of the screen and following you round with them
      // (their head can be a little over the top edge while the rest of them still shows)
      const outOfSight = !b.modal && !b.stay && !who.narrator && (at.x < 0 || at.x > innerWidth || at.y > innerHeight || at.y < -60);
      b.box.style.visibility = outOfSight ? 'hidden' : '';
      if (outOfSight) continue;
      let x = at.x - r.width / 2, y = who.below ? at.y + 14 : at.y - r.height - 8;
      const cx = CP.clamp(x, pad, innerWidth - r.width - pad), cy = CP.clamp(y, pad + (innerHeight > innerWidth ? 60 : 40), innerHeight - r.height - pad);
      b.tail.hidden = !!who.below || Math.abs(cx - x) > 2 || Math.abs(cy - y) > 2;
      x = cx; y = cy;
      if (placed && Math.abs(x - placed.x) < r.width && Math.abs(y - placed.y) < r.height) y = placed.y - r.height - 6;
      b.box.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      placed = { x, y };
    }
    // whoever's been waiting to speak: the nearest of them next, and nobody you've ridden away from
    for (let k = waiting.length - 1; k >= 0; k--) if (outOfEarshot(waiting[k], m)) waiting.splice(k, 1);
    if (waiting.length && !talker() && !UI.panelOpen()) {
      waiting.sort((a, b) => howFar(a.who) - howFar(b.who));
      const { who, items } = waiting.shift();
      for (const item of items) say(who, item);
    }
  }
  Object.assign(UI, {
    say,
    sayParcel,
    parcelLine,
    parseKinetic,
    talking: who => bubbles.some(b => b.who === who),
    // is anyone saying anything, or about to? Small talk waits till they aren't
    speaking: () => bubbles.length > 0 || waiting.length > 0,
    // small talk stops when there's something to say
    hush(who) { for (const b of bubbles.slice()) if (b.who === who && b.chat) dropBubble(b); },
    // a big moment: everything waits, and any key or tap moves on. A line with two answers waits for one of them: 1 or 2, or the arrows and
    // Enter, or a click. The first press of anything only finishes the line, so it can't pick an answer that's only just come up
    scene(lines, who) {
      return new Promise(done => {
        for (const b of bubbles.slice()) dropBubble(b);
        waiting.length = 0;
        CP.Input.held++;
        const list = lines.slice();
        let at = -1, b = null;
        const next = () => {
          if (b) dropBubble(b);
          at++;
          if (at >= list.length) {
            CP.Input.popModal(keys);
            CP.Input.held--;
            catcher.hidden = true;
            done();
            return;
          }
          b = say(who, list[at], { modal: true });
          // what they say back goes in next, before the rest
          b.onPick = reply => { list.splice(at + 1, 0, ...reply); next(); };
          CP.Audio.page();
          b.go = el('small', 'go', b.textBox, CP.isTouch() ? W.tapOnTouch : W.tapOn);
        };
        const keys = e => {
          if (b.shown < b.text.length) { finishBubble(b); return; }
          if (b.pick) {
            const c = e && e.code, n = b.item.choices.length;
            if (c === 'Digit1' || c === 'Digit2') { choose(b, +c.slice(5) - 1); return; }
            if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(c)) { b.sel = (b.sel + n - 1) % n; markPick(b); return; }
            if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS'].includes(c)) { b.sel = (b.sel + 1) % n; markPick(b); return; }
            // Enter or Space takes the one that's marked. A tap somewhere else doesn't: on a touch screen you tap the answer itself
            if (c === 'Enter' || c === 'Space') choose(b, b.sel);
            return;
          }
          next();
        };
        CP.Input.pushModal(keys);
        catcher.hidden = false;
        next();
      });
    },
    // the whole picture going dark and coming back. Game time decides how long anyone waits, so this only draws it
    fade(on) {
      fadeEl.classList.toggle('on', on);
      return CP.world.story.wait(.4);
    },
    /* ---------- a vehicle's room, small ---------- */
    // each place it carries things, as a little grid of boxes, side by side. bag: what's aboard, drawn whole in its colours (only on the vehicle
    // you're on), with Hinata where she sits. named: each place's name under it
    roomGrid(parent, vid, bag = null, named = false) {
      const out = el('div', 'room', parent), V = MANIFEST.vehicles[vid], rider = bag && bag.some(e => Post.parcelOf(e.id).passenger) && V.seat && V.seat.takes;
      V.places.forEach((P, place) => {
        const wrap = named ? el('div', 'roomplace', out) : out, g = el('div', 'roomgrid', wrap);
        if (named) el('small', 'muted', wrap, W.cargo.places[P.name] || P.name);
        g.style.gridTemplateColumns = `repeat(${P.cols}, var(--rc))`;
        g.style.gridTemplateRows = `repeat(${P.rows}, var(--rc))`;
        for (let r = 0; r < P.rows; r++) for (let c = 0; c < P.cols; c++) { const i = el('i', '', g); i.style.gridColumn = String(c + 1); i.style.gridRow = String(r + 1); }
        const span = (b, c, r, w, h) => { b.style.gridColumn = `${c + 1} / span ${w}`; b.style.gridRow = `${r + 1} / span ${h}`; };
        if (bag) for (const e of bag) {
          if (!e.at || e.at === 'top' || e.at.place !== place) continue;
          const s = Post.shapeOf(e.id) || [1, 1], b = el('b', '', g);
          span(b, e.at.col, e.at.row, e.at.turn ? s[1] : s[0], e.at.turn ? s[0] : s[1]);
          b.style.background = Post.colourOf(e);
          // point at it, and it says whose it is (the audit of 10 November, 3.4)
          b.title = parcelLine(e.id);
          b.append(Icons.node(Post.parcelOf(e.id).icon, 'small'));
        }
        const seat = rider ? V.seat.takes.filter(q => q[0] === place) : [];
        if (seat.length) {
          const cs = seat.map(q => q[1]), rs = seat.map(q => q[2]), b = el('b', 'seat', g);
          span(b, Math.min(...cs), Math.min(...rs), Math.max(...cs) - Math.min(...cs) + 1, Math.max(...rs) - Math.min(...rs) + 1);
          b.append(Icons.node('hinata', 'small'));
        }
      });
      return out;
    },
    /* ---------- the bag on the screen ---------- */
    refresh() {
      if (!bagCard) return;
      root.classList.toggle('prologue', !Post.state.opened);
      bagCard.textContent = '';
      bars = [];
      const blue = Post.state.opened && !Post.did('h1');
      // your boxes, place by place, with everything aboard drawn whole in its colour. Then what's tied on top, which takes no box
      const slots = el('div', 'slots', bagCard);
      UI.roomGrid(slots, Post.state.vehicle, Post.state.bag);
      for (const e of Post.state.bag) if (e.at === 'top') { const s = el('div', 'slot on top', slots); s.style.background = Post.colourOf(e); s.title = W.cargo.onTop(Post.parcelOf(e.id).name); s.append(Icons.node(Post.parcelOf(e.id).icon)); }
      if (blue) { const s = el('div', 'slot blue', slots); s.append(Icons.node('blue')); }
      // with a lot aboard, only the address you're going to next is written out, and the rest are just who they're for: nine whole addresses
      // took a third of the screen (the audit of 10 November, 3.1). They're all in the bag, in full
      const list = el('div', 'list' + (Post.state.bag.length > CONTENT.tuning.briefFrom ? ' many' : ''), bagCard);
      for (const e of Post.state.bag) {
        const job = Post.job(e.id), def = Post.parcelOf(e.id), row = el('div', 'addr', list), mark = el('div', 'chip', row);
        // with more than one address, a click says where to go first: its trail is the big one, and Auto goes there. trackFar marks it
        row.onclick = ev => { if (CP.world.guide.trails.length < 2) return; ev.stopPropagation(); CP.world.pilot.follow(e.id); };
        mark.style.background = Post.colourOf(e);
        mark.append(Icons.node(def.icon, 'small'));
        const words = el('div', 'words', row);
        el('span', 'whole', words, job.address);
        el('span', 'brief', words, job.address.split('. ')[0].replace(/\.$/, '') + '.');
        // express and registered post say so, and registered post has a Care bar though nothing in it can break (0.281v)
        const kind = Post.kindOf(e.id);
        if (kind !== 'plain') { row.classList.add(kind); el('small', 'kind ' + kind, words, W.kinds[kind]); }
        // a favour says what it asks, and has no Swift bar: there's no stamp to be on time for
        if (job.side) { row.classList.add('favour'); el('small', 'kind favour', words, W.favours.kinds[job.favour]); }
        const meter = el('div', 'meters', words), swift = el('i', 'swift', meter), care = def.meter || kind === 'registered' ? el('i', 'care', meter) : null, far = el('b', 'far', row);
        if (job.side) swift.hidden = true;
        bars.push({ e, swift, care, far, row });
      }
      if (!Post.state.bag.length) {
        const n = Post.inBox().length, held = Post.heldByAnyone();
        const words = n ? W.todo.box(n) : held.length ? W.todo.hand(nameOf(held[0].source), sayParcel(held[0].id)) : Post.state.opened ? W.todo.nothing : '';
        if (words) el('small', 'next', list, words);
      }
      purse.textContent = '';
      purse.append(Icons.node('stamp', 'small'));
      el('span', '', purse, String(Post.state.stamps));
      purse.append(Icons.node('coin', 'small'));
      el('span', '', purse, String(Post.state.coins));
      purse.append(Icons.node('torii', 'small'));
      el('span', '', purse, `${Post.gatesFound()}/${PLAN.gates.length}`);
      trackMeters();
    },
    initPost() {
      bagCard = el('div', 'box', root);
      bagCard.id = 'bagcard';
      bagCard.onclick = () => this.openBag();
      purse = el('div', 'box gap', this.side);
      purse.id = 'purse';
      // the side column reads top to bottom: the purse goes above the buttons
      this.side.insertBefore(purse, document.getElementById('tools'));
      signCard = el('div', 'box', root);
      signCard.id = 'sign';
      signCard.hidden = true;
      fadeEl = el('div', '', root);
      fadeEl.id = 'fade';
      catcher = el('div', '', root);
      catcher.id = 'catcher';
      catcher.hidden = true;
      // a tap is a tap, not Enter: in a scene it moves the words on, but never picks one of Pip's two answers for you
      catcher.addEventListener('pointerdown', e => { e.preventDefault(); CP.Input.press('Tap'); });
      CP.bus.on('post', () => this.refresh());
      CP.bus.on('post', peekWatch);
      CP.bus.on('pilot', () => this.refresh());
      CP.bus.on('key', e => {
        if (e.code === 'KeyB') this.openBag();
        if (e.code === 'KeyH' && !UI.panelOpen() && Post.state.opened && !(CP.world && CP.world.story.moment)) CP.Helmet.open(false);
        if (e.code === 'KeyR') this.peekLetter();
      });
    },
    /* ---------- thank you ---------- */
    thanks(r) {
      const old = document.getElementById('thanks');
      if (old) old.remove();
      const T = W.thanks, box = el('div', 'box', root);
      box.id = 'thanks';
      // a favour (0.282v): no stamps, just what it paid, and what it paid more for
      if (r.side) {
        const F = W.favours, line = el('div', 'gap sum', box);
        el('span', '', line, r.round ? F.roundDone : F.done);
        if (r.met) el('small', 'muted', line, r.round ? T[r.met] : F.bonus[r.met]);
        if (r.toss) el('small', 'muted', line, T.toss);
        line.append(Icons.node('coin', 'small'));
        el('span', '', line, '+' + r.coins);
        setTimeout(() => box.remove(), 3800);
        return;
      }
      const row = el('div', 'gap', box);
      [[T.delivered, true], [T.care, r.care], [T.swift, r.swift]].forEach(([name, got], k) => {
        const cell = el('div', 'stampcell' + (got ? '' : ' none'), row);
        cell.style.setProperty('--at', (.3 + k * .22) + 's');
        cell.append(Icons.node(got ? 'stamp' : 'stampNone'));
        el('small', '', cell, name);
      });
      const coins = el('div', 'gap sum', box);
      if (r.size) el('small', 'muted', coins, T.size(r.boxes));
      if (r.bonus) el('small', 'muted', coins, T.trip(r.trip));
      if (r.tip) el('small', 'muted', coins, T.tip);
      if (r.toss) el('small', 'muted', coins, T.toss);
      if (r.extra) el('small', 'muted', coins, T[r.kind]);
      coins.append(Icons.node('coin', 'small'));
      el('span', '', coins, '+' + r.coins);
      setTimeout(() => box.remove(), 3800);
    },
    /* ---------- a torii found ---------- */
    // coins: what finding it paid, if anything (0.282v), shown as a small "+15" with a coin
    gateCard(id, coins = 0) {
      const old = document.getElementById('seal');
      if (old) old.remove();
      const G = W.gates, box = el('div', 'box gap', root), n = Post.gatesFound(), cell = el('div', 'stampcell', box), words = el('div', 'words', box);
      box.id = 'seal';
      cell.style.setProperty('--at', '.12s');
      cell.append(Icons.node('torii'));
      el('span', '', words, G.found(n, PLAN.gates.length));
      el('small', 'muted', words, n === 1 ? G.first : G.names[id]);
      coinBadge(box, coins);
      setTimeout(() => box.remove(), 3400);
    },
    /* ---------- a picture, and the sticker it makes ---------- */
    // the way to take one, while you're next to a camera. q: which camera, or nothing
    photoPrompt(q) {
      if (promptEl) { promptEl.remove(); promptEl = null; }
      if (!q) { stackPrompts(); return; }
      const S = W.stickers;
      promptEl = button(root, '', () => CP.world.photos.press());
      promptEl.id = 'photoprompt';
      promptEl.append(Icons.node('camera', 'small'));
      el('span', '', promptEl, CP.words(Post.stickerOf(q.id) ? S.again : S.take));
      stackPrompts();
    },
    /* ---------- the way into a post box or the shed ---------- */
    // while you're in its ring: press E, or tap this. door: { kind: 'box' or 'shed' }, or nothing
    // somebody a plain letter can be thrown to: a small strip saying so, to click or tap. Above the door's strip if both are up
    tossPrompt(t) {
      const old = document.getElementById('tossprompt');
      if (old) old.remove();
      if (!t) return;
      const b = button(root, '', () => CP.world.story.tryToss());
      b.id = 'tossprompt';
      b.append(Icons.node('letter', 'small'));
      el('span', '', b, CP.words(W.toss)(t.p.name));
    },
    doorPrompt(door) {
      if (doorEl) { doorEl.remove(); doorEl = null; }
      if (!door) { stackPrompts(); return; }
      doorEl = button(root, '', () => CP.world.story.openDoor());
      doorEl.id = 'doorprompt';
      doorEl.append(Icons.node({ shed: 'wrench', ferry: 'anchor', rack: 'wrench' }[door.kind] || 'letter', 'small'));
      el('span', '', doorEl, CP.words(W.doors[door.kind]));
      stackPrompts();
    },
    stickerCard(id, picture, coins = 0) {
      const old = document.getElementById('seal');
      if (old) old.remove();
      const S = W.stickers, box = el('div', 'box gap', root), flash = el('div', '', root), words = el('div', 'words', box), im = new Image();
      flash.id = 'flash';
      setTimeout(() => flash.remove(), 320);
      box.id = 'seal';
      im.src = picture;
      im.className = 'stickerimg';
      box.prepend(im);
      el('span', '', words, S.names[id]);
      el('small', 'muted', words, S.found(Post.stickersFound(), PLAN.photos.length));
      coinBadge(box, coins);
      setTimeout(() => box.remove(), 3400);
    },
    /* ---------- the post box ---------- */
    /* the cargo card, with what's in the box along the top: see cargo.js. Its postmark's inked as you open it, and a tab beside the post opens
       the postmark book, at its page for pressing it (prompt 83). With no post in the boxes, the book opens straight away. box: the post box,
       from folk.boxes. tab: 'book' to open on the book */
    openBox(box, tab) {
      const n = box ? box.n : null;
      if (n !== null) Post.inkPostmark(n);
      if (n !== null && (tab === 'book' || (!Post.inBox().length && !Post.fromBox() && !Post.boardExtras().length))) { CP.Postmarks.open({ box: n }); return; }
      CP.Cargo.open({ box: true, postbox: n, after: () => {
        if (Post.state.bag.length && Post.hintOnce('addresses')) CP.UI.hint(W.hints.addresses, 5);
        if (Post.hintOnce('more')) setTimeout(() => CP.UI.hint(CP.words(W.hints.more), 5), 5200);
      } });
      // (the card makes its own page sound as it opens)
    },
    /* ---------- Island works, and the racks it builds (0.283v) ---------- */
    // the list in Genzo's shed of what coins can build: the four vehicle racks and the three bits of kit. Up, down and Enter, or a click
    openWorks() {
      const K = W.works, list = CONTENT.upgrades;
      let at = 0, said = K.note, box = null;
      const buy = u => {
        if (Post.buyUpgrade(u.id)) { CP.Audio.coin(); said = K.built(u.name); } else CP.Audio.softBump();
        render();
      };
      const back = () => { UI.closePanel(); this.openShed(); };
      const keys = e => {
        if (e.code === 'Escape') { back(); return; }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') { at = (at + 1) % list.length; render(); }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') { at = (at + list.length - 1) % list.length; render(); }
        if (e.code === 'Enter' || e.code === 'Space') buy(list[at]);
      };
      box = UI.openPanel(K.title, keys);
      box.classList.add('narrow');
      const note = el('small', 'muted', box), purse = el('div', 'gap', box), rows = el('div', 'rows', box);
      button(box, K.back, back, 'btn small');
      const render = () => {
        note.textContent = said;
        purse.textContent = '';
        purse.append(Icons.node('coin', 'small'));
        el('span', '', purse, String(Post.state.coins));
        rows.textContent = '';
        list.forEach((u, k) => {
          const have = Post.hasUpgrade(u.id), open = Post.upgradeOpen(u), can = open && !have && u.price <= Post.state.coins, line = el('button', 'row' + (k === at ? ' cursor' : '') + (have ? ' on' : ''), rows);
          line.tabIndex = -1;
          line.append(Icons.node(u.kind === 'rack' ? 'wrench' : 'gear', 'small'));
          const words = el('span', 'words', line);
          el('span', '', words, u.name);
          el('small', 'muted', words, u.note);
          el('small', 'state', line, have ? K.have : !open ? K.later : can ? `${K.buy} · ${u.price}` : `${u.price} · ${K.short}`);
          line.onclick = () => { at = k; buy(u); };
        });
      };
      render();
      CP.Audio.page();
    },
    // at a rack: what you own, to get on. The same rule as the shed: what's aboard has to fit
    openRack() {
      const K = W.works, box = UI.openPanel(K.rackTitle), note = el('small', 'muted', box), rows = el('div', 'rows', box);
      box.classList.add('narrow');
      note.textContent = K.rackNote;
      const render = () => {
        rows.textContent = '';
        for (const v of CONTENT.garage.vehicles.filter(q => Post.owns(q.id))) {
          const on = Post.state.vehicle === v.id, line = el('button', 'row' + (on ? ' on' : ''), rows);
          line.tabIndex = -1;
          const words = el('span', 'words', line);
          el('span', '', words, v.name);
          el('small', 'muted', words, v.good);
          UI.roomGrid(line, v.id);
          el('small', 'state', line, on ? K.rackOn : '');
          line.onclick = () => {
            if (on) return;
            if (Post.ride(v.id)) { CP.Audio.page(); CP.world.moped.repaint(); UI.closePanel(); } else { CP.Audio.softBump(); note.textContent = K.rackFull; }
          };
        }
      };
      render();
      button(box, W.close, UI.closePanel, 'btn small');
      CP.Audio.page();
    },
    /* ---------- Genzo's shed ---------- */
    // it sits to one side, with the picture showing, so that you can see what you're riding. The vehicles go by one at a time: what each is good at
    // and not so good at, whose it was, and Buy or Ride. One that hasn't come yet is only a shadow
    openShed() {
      const S = W.shed, G = CONTENT.garage, list = G.vehicles, pictures = this.shedPictures || (this.shedPictures = new Map());
      // you've been shown the way once, and that's enough
      if (Post.wantsFirstVehicle()) { Post.state.hints.shedSeen = true; Post.save(); }
      // nothing about Biscuit until it's yours, and nothing about the sheet after
      const biscuit = Post.owns('biscuit'), fair = words => words.filter(t => biscuit || !t.includes('Biscuit')), hello = [...S.hello, ...(biscuit ? S.helloBiscuit : S.helloSheet)];
      // it opens on what you're riding, or on the red post scooter once you can buy it
      const first = Post.wantsFirstVehicle() || (!Post.owns('postscoot') && Post.state.coins >= Post.vehicleOf('postscoot').price) ? 'postscoot' : Post.state.vehicle;
      // all: every vehicle at once, small, instead of the one you're looking at
      let box = null, line = hello[Math.floor(Math.random() * hello.length)], at = Math.max(0, list.findIndex(v => v.id === first)), all = false;
      // Genzo's face goes with what he says (0.278v): pleased when you've bought something or ridden off on it
      let mood = 'neutral', face = null;
      const say = words => { words = fair(words); line = words[Math.floor(Math.random() * words.length)]; mood = 'happy'; };
      const buyEngine = () => {
        if (Post.buy()) { CP.Audio.coin(); say(S.boughtEngine); } else CP.Audio.softBump();
        render();
      };
      const wear = (kind, id) => {
        const had = Post.state[kind + 's'].includes(id);
        if (!Post.wear(kind, id)) { CP.Audio.softBump(); render(); return; }
        if (had) CP.Audio.page(); else { CP.Audio.coin(); say(S.boughtPaint); }
        CP.world.moped.repaint();
        pictures.clear();
        render();
      };
      // buys the one showing, or gets on it if it's yours
      const act = () => {
        const v = list[at];
        if (!Post.available(v)) { CP.Audio.softBump(); return; }
        if (!Post.state.vehicles.includes(v.id)) {
          if (Post.buyVehicle(v.id)) { CP.Audio.coin(); say(S.boughtVehicle); } else { CP.Audio.softBump(); return; }
        }
        if (Post.state.vehicle === v.id) { render(); return; }
        if (Post.ride(v.id)) { CP.Audio.page(); say(S.rideVehicle); } else { CP.Audio.softBump(); line = S.noRoom; }
        render();
      };
      const step = k => { at = (at + k + list.length) % list.length; CP.Audio.page(); render(); };
      // the next colour along: for the keyboard, where the swatches can't be clicked
      const nextColour = kind => {
        const colours = G[kind + 's'], from = colours.findIndex(q => q.id === Post.state[kind]);
        for (let k = 1; k < colours.length; k++) { const q = colours[(from + k) % colours.length]; if (Post.state[kind + 's'].includes(q.id) || (q.price <= Post.state.coins && !q.after)) { wear(kind, q.id); return; } }
      };
      const COLS = 5, look = showAll => { all = showAll; CP.Audio.page(); render(); };
      const keys = e => {
        if (e.code === 'Escape') { UI.closePanel(); return; }
        if (all) {
          // all of them at once: the arrows move about, and Enter looks closer at one
          const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[e.code];
          if (by && at + by >= 0 && at + by < list.length) { at += by; CP.Audio.page(); render(); }
          if (e.code === 'Enter' || e.code === 'Space') look(false);
          return;
        }
        if (e.code === 'ArrowLeft') step(-1);
        if (e.code === 'ArrowRight') step(1);
        if (e.code === 'ArrowUp' || e.code === 'ArrowDown') look(true);
        if (e.code === 'Enter' || e.code === 'Space') act();
        if (e.code === 'KeyE') buyEngine();
        if (e.code === 'Digit3' && biscuit) nextColour('moped');
        if (e.code === 'Digit4') nextColour('helmet');
      };
      // a vehicle as it looks in the shed: in your helmet, and Biscuit in its paint, with nothing aboard
      const pictureOf = v => {
        // the one under the sheet looks like what it is: a sheet
        if (v.gift && !Post.owns(v.id)) return pictures.get('sheet') || pictures.set('sheet', CP.Props.make(m => MANIFEST.models.shedSheet(m, CP.Props.M, 0, 0, 0))).get('sheet');
        if (!pictures.has(v.id)) {
          const st = Post.state, b = G.mopeds.find(q => q.id === st.moped) || G.mopeds[0], h = G.helmets.find(q => q.id === st.helmet) || G.helmets[0], M = CP.Props.M;
          const swap = { bike: ['bike' + b.id, b.body], bikeDark: ['bikeDark' + b.id, b.dark], helmet: ['helmet' + h.id, h.shell], helmetDark: ['helmetDark' + h.id, h.stripe] };
          pictures.set(v.id, CP.Props.make(m => MANIFEST.vehicleLook(m, (name, rgb) => (swap[name] ? M(swap[name][0], swap[name][1]) : M(name, rgb)), v.id, { frame: 0, lean: 0 })));
        }
        return pictures.get(v.id);
      };
      // how it rides, as four bars: speed on the road, off it, turning, and room
      const bars = (parent, v) => {
        const F = Post.feel(v.id), off = (F.on.g + F.on.s + F.on.n) / 3, turning = F.radius ? Math.max(.08, 1 - F.radius / 60) * .8 : Math.min(1, F.turn / 4.4), rows = [[S.speedBar, F.top / 285], [S.offRoad, off * F.top / 208], [S.turning, turning], [S.room, Post.boxes(v.id) / 12]];
        const out = el('div', 'shedbars', parent);
        for (const [name, k] of rows) {
          const r = el('div', 'shedbar', out);
          el('small', '', r, name);
          el('i', '', el('b', '', r)).style.width = Math.round(CP.clamp(k, .04, 1) * 100) + '%';
        }
      };
      // a line of pips, and what the next one does and costs
      const upgrade = (rows, icon, name, level, most, next, words) => {
        const row = el('div', 'row plain shedrow', rows);
        row.append(Icons.node(icon, 'small'));
        const text = el('div', 'words', row);
        el('span', '', text, name);
        const pips = el('div', 'gap pips left', text);
        for (let k = 0; k < most; k++) el('i', 'pip' + (k < level ? ' on' : ''), pips);
        el('small', 'muted', text, words);
        if (next === undefined) return;
        const b = button(row, '', buyEngine, 'btn small price');
        b.append(Icons.node('coin', 'small'));
        el('span', '', b, String(next));
        b.disabled = next > Post.state.coins;
      };
      const swatches = (rows, kind, name) => {
        const row = el('div', 'row plain shedrow colours', rows);
        el('span', 'swatchname', row, name);
        const colours = el('div', 'gap wrap swatches', row);
        for (const q of G[kind + 's']) {
          if (q.after && !Post.did(q.after)) continue;
          const owned = Post.state[kind + 's'].includes(q.id), b = el('button', 'swatch' + (Post.state[kind] === q.id ? ' on' : ''), colours), top = kind === 'moped' ? q.body : q.shell, low = kind === 'moped' ? q.dark : q.stripe;
          b.tabIndex = -1;
          b.style.background = `rgb(${top.join(',')})`;
          b.onclick = () => { b.blur(); wear(kind, q.id); };
          el('i', '', b).style.background = `rgb(${low.join(',')})`;
          if (!owned) el('small', q.price <= Post.state.coins ? '' : 'muted', b, String(q.price));
        }
      };
      const render = () => {
        const rows = box.querySelector('.rows'), v = list[at], here = Post.available(v), owned = Post.state.vehicles.includes(v.id), riding = Post.state.vehicle === v.id, sheet = v.gift && !owned;
        rows.textContent = '';
        purseLine.textContent = '';
        purseLine.append(Icons.node('coin', 'small'));
        el('span', '', purseLine, String(Post.state.coins));
        quip.textContent = line;
        if (face) face.setExpr(mood);
        allBtn.textContent = all ? S.one : S.all(list.length);
        keyHelp.textContent = all ? S.keysAll : biscuit ? S.keysBiscuit : S.keys;
        if (all) { overview(rows); return; }
        one(rows, v, here, owned, riding, sheet);
        upgrade(rows, 'gear', S.engine, Post.state.engine, G.engine.length, Post.nextEngine(), S.engineNext[Post.state.engine] || S.engineFull);
        // Biscuit's paint, once there's a Biscuit to paint
        if (biscuit) swatches(rows, 'moped', S.moped);
        swatches(rows, 'helmet', S.helmet);
      };
      /* Every vehicle at once, small: what it looks like, what it's called, and whether it's yours, for sale or still to come. A click looks
         closer at one. Seventeen vehicles one at a time was a lot of stepping, and no way to compare (the audit of 10 November, 3.4) */
      const overview = rows => {
        const grid = el('div', 'shedall', rows);
        grid.style.gridTemplateColumns = `repeat(${COLS}, minmax(0, 1fr))`;
        list.forEach((v, k) => {
          const owned = Post.state.vehicles.includes(v.id), here = owned || Post.available(v), sheet = v.gift && !owned, tile = el('button', 'shedtile' + (k === at ? ' on' : ''), grid), c = el('canvas', '', tile), x = c.getContext('2d');
          tile.tabIndex = -1;
          tile.onclick = () => { tile.blur(); at = k; look(false); };
          c.width = 84; c.height = 55;
          CP.Stack.drawModel(x, pictureOf(v), c.width, c.height, .62, .78, 1.2);
          if (!here && !sheet) { x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(43, 36, 48, .78)'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
          el('span', '', tile, here ? v.name : sheet ? v.sheet : S.later);
          const state = el('small', '', tile);
          if (Post.state.vehicle === v.id) state.textContent = S.riding;
          else if (owned) state.textContent = S.yours;
          else if (sheet) state.textContent = S.notForSale;
          else if (here) { state.append(Icons.node('coin', 'small')); el('span', '', state, String(v.price)); }
          if (!owned && (!here || sheet || v.price > Post.state.coins)) state.classList.add('muted');
        });
      };
      // one vehicle, looked at closely
      const one = (rows, v, here, owned, riding, sheet) => {
        const card = el('div', 'shedvehicle', rows), head = el('div', 'gap shedhead', card);
        button(head, '<', () => step(-1), 'btn small');
        const title = el('div', 'words shedname', head);
        el('span', '', title, here ? v.name : sheet ? v.sheet : S.later);
        el('small', 'muted', title, `${at + 1} / ${list.length}`);
        button(head, '>', () => step(1), 'btn small');
        const c = el('canvas', 'shedpicture', card), F = Post.feel(v.id);
        c.width = 168; c.height = 110;
        const x = c.getContext('2d');
        CP.Stack.drawModel(x, pictureOf(v), c.width, c.height, .62, .78, 2.4);
        if (!here && !sheet) { x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(43, 36, 48, .78)'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
        const facts = el('div', 'gap wrap shedfacts', card);
        if (sheet) el('small', 'muted', facts, v.sheetNote);
        else {
          const room = el('div', 'gap roomline', card);
          UI.roomGrid(room, v.id, null, true);
          el('small', '', room, S.boxes(Post.boxes(v.id)));
          facts.before(room);
          el('small', '', facts, S.kmh(Math.round(F.top * 45 / 208)));
          if (v.engine === false) el('small', 'muted', facts, S.noEngine);
          if (MANIFEST.vehicles[v.id].seat) el('small', 'muted', facts, S.seat);
        }
        if (here) {
          bars(card, v);
          const words = el('div', 'words', card);
          el('small', '', words, `${S.good}: ${v.good}.`);
          el('small', '', words, `${S.bad}: ${v.bad}.`);
          el('small', 'muted', words, v.own ? `${v.own}.` : `${S.from} ${v.from}.`);
        }
        const go = el('div', 'gap', card);
        if (riding) el('small', 'muted', go, S.riding);
        else if (sheet) el('small', 'muted', go, S.notForSale);
        else if (!here) el('small', 'muted', go, S.later);
        else if (owned) button(go, S.ride, act, 'btn small');
        else {
          const b = button(go, '', act, 'btn small price');
          el('span', '', b, S.buy + ' ');
          b.append(Icons.node('coin', 'small'));
          el('span', '', b, String(v.price));
          b.disabled = v.price > Post.state.coins;
          if (b.disabled) el('small', 'muted', go, S.toGo(v.price - Post.state.coins));
        }
      };
      box = UI.openPanel(S.title, keys);
      box.classList.add('shedpanel');
      box.parentNode.classList.add('aside');
      // along the top: your coins, and the button that shows every vehicle at once, or goes back to one at a time
      const top = el('div', 'gap shedtop', box), purseLine = el('div', 'gap', top), allBtn = button(top, '', () => look(!all), 'btn small'), quipRow = el('div', 'quiprow', box), quip = el('small', 'muted quip', null);
      face = CP.Portraits.node('genzo', mood);
      quipRow.append(face, quip);
      // Island works (0.283v): its own list, a button away, so the shed itself opens as it always has
      button(top, W.works.open, () => { UI.closePanel(); this.openWorks(); }, 'btn small');
      el('div', 'rows', box);
      button(box, S.go, UI.closePanel);
      const keyHelp = el('small', 'muted', box);
      keyHelp.hidden = CP.isTouch();
      CP.Audio.page();
      render();
    },
    /* ---------- the bag ---------- */
    /* ---------- the bag, as Pip's backpack (prompts 82 and 83) ----------
       The game darkens and the backpack opens: the user's picture, assets/postmarks/backpack.webp. On its lining are the postmark book, to open,
       and a space for every box the vehicle you're riding carries, in its groups (Biscuit's rack and basket), with what's aboard lying in them
       as on the cargo card. Point at a parcel, or move to it with the arrows, for who it's for, with Read and Go; click a space to pack.
       Underneath: what's next, the torii, the lost pages, the stickers, the trails, the sound and Close. Before 0.272v it was a card of rows */
    openBag() {
      // not over a story scene: its words are still going by (0.277v)
      if (UI.panelOpen() || !Post.state.opened || (CP.world && CP.world.story.moment)) return;
      CP.Postmarks.warm();
      const B = W.bag, K = W.backpack, C = W.cargo, S = W.stickers, PM = W.postmark, places = MANIFEST.vehicles[Post.state.vehicle].places;
      const shown = () => Post.state.bag.filter(e => e.at && e.at !== 'top');
      // sel: the parcel pointed at or moved to, by its place in the bag's list
      let sel = null;
      const keys = e => {
        if (e.code === 'Escape' || e.code === 'KeyB') { UI.closePanel(); return; }
        const all = Post.state.bag, k = all.indexOf(sel);
        if ((e.code === 'ArrowRight' || e.code === 'ArrowDown') && all.length) { choose(all[(k + 1) % all.length]); return; }
        if ((e.code === 'ArrowLeft' || e.code === 'ArrowUp') && all.length) { choose(all[(k - 1 + all.length) % all.length]); return; }
        if (e.code === 'KeyP') { UI.closePanel(); CP.Postmarks.open({ fromBag: true }); return; }
        if (e.code === 'KeyC') { CP.Cargo.open({ fromBag: true }); return; }
        // R reads the letter that's pointed at, or the first one in the bag that can be read (0.278v)
        if (e.code === 'KeyR') { const j = (sel && Post.job(sel.id).read && Post.job(sel.id)) || all.map(q => Post.job(q.id)).find(q => q.read); if (j) { UI.closePanel(); this.readLetter(j); } return; }
        if ((e.code === 'Enter' || e.code === 'KeyG') && sel) { UI.closePanel(); CP.world.pilot.start(sel.id); return; }
        if (e.code === 'Enter') UI.closePanel();
      };
      const panel = UI.openPanel(B.title, keys);
      panel.classList.add('packpanel');
      panel.parentElement.classList.add('darkveil');
      const pack = el('div', 'pack', panel), pic = el('img', 'packimg', pack), lining = el('div', 'lining', pack);
      pic.src = 'assets/postmarks/backpack.webp';
      pic.alt = '';
      pic.draggable = false;
      // the postmark book, with how many are in it, and a dot when one's waiting to be pressed
      const book = button(lining, '', () => { UI.closePanel(); CP.Postmarks.open({ fromBag: true }); }, 'packbook');
      const cover = el('img', '', book);
      cover.src = 'assets/postmarks/cover.webp';
      cover.alt = K.book;
      cover.draggable = false;
      el('small', 'packcount', book, `${Post.postmarksPressed()} / ${CONTENT.postmarks.length}`);
      if (Post.postmarksWaiting().length) el('i', 'packdot', book);
      book.title = `${K.book} (P)`;
      // the spaces, and what's in them
      const right = el('div', 'packright', lining), chips = el('div', 'gap wrap packchips', right), spaces = el('div', 'packspaces', right);
      const most = Math.max(...places.map(q => q.cols)), rows = places.reduce((n, q) => Math.max(n, q.rows), 0);
      spaces.style.setProperty('--cols', String(Math.max(most, 2)));
      spaces.style.setProperty('--rows', String(Math.max(rows, 2)));
      const blocks = new Map();
      places.forEach((place, p) => {
        const group = el('div', 'packgroup', spaces);
        el('small', '', group, C.places[place.name] || place.name);
        const grid = el('div', 'packgrid', group);
        grid.style.gridTemplateColumns = `repeat(${place.cols}, var(--space))`;
        grid.style.gridTemplateRows = `repeat(${place.rows}, var(--space))`;
        for (let r = 0; r < place.rows; r++) for (let c = 0; c < place.cols; c++) {
          const cell = button(grid, '', () => CP.Cargo.open({ fromBag: true }), 'packspace');
          cell.style.gridColumn = String(c + 1);
          cell.style.gridRow = String(r + 1);
          cell.title = C.open;
        }
        for (const e of shown()) {
          if (e.at.place !== p) continue;
          const s = Post.shapeOf(e.id) || [1, 1], w = e.at.turn ? s[1] : s[0], h = e.at.turn ? s[0] : s[1], def = Post.parcelOf(e.id);
          const b = el('button', 'packparcel', grid);
          b.tabIndex = -1;
          b.style.gridColumn = `${e.at.col + 1} / span ${w}`;
          b.style.gridRow = `${e.at.row + 1} / span ${h}`;
          b.style.setProperty('--hue', Post.colourOf(e));
          b.style.setProperty('--s', String(Math.min(w, h)));
          b.append(Icons.node(def.icon, 'small'));
          b.addEventListener('pointerenter', () => choose(e));
          b.onclick = () => choose(e);
          blocks.set(e, b);
        }
      });
      // what takes no room: tied on top, Mochi, a passenger, and the blue letter while it's still sealed
      for (const e of Post.state.bag) {
        if (e.at && e.at !== 'top') continue;
        const def = Post.parcelOf(e.id), chip = button(chips, '', () => choose(e), 'packchip');
        chip.append(Icons.node(def.icon, 'small'));
        el('span', '', chip, def.name);
        chip.style.setProperty('--hue', Post.colourOf(e));
        blocks.set(e, chip);
      }
      if (!Post.did('h1') && !Post.carrying('h1')) {
        const L = CONTENT.story.blue, chip = el('div', 'packchip blue', chips);
        chip.append(Icons.node('blue', 'small'));
        el('span', '', chip, L.name);
        chip.title = `${L.address[Post.blueStage()]}. ${L.sealed}`;
      }
      chips.hidden = !chips.children.length;
      el('small', 'packroom', right, `${Post.vehicle().name}. ${C.boxesFree(Post.boxes() - Post.taken().size, Post.boxes())}`);
      // who the one pointed at is for, and Read and Go
      const say = el('div', 'packsay', panel);
      const choose = e => {
        sel = e;
        for (const [q, b] of blocks) b.classList.toggle('cursor', q === e);
        say.textContent = '';
        const job = Post.job(e.id), def = Post.parcelOf(e.id), words = el('div', 'words', say);
        el('span', '', words, job.address);
        el('small', 'muted', words, [`${def.name}, ${B.from} ${job.from}`, job.note].filter(Boolean).join('. '));
        const acts = el('div', 'gap', say);
        if (job.read) button(acts, B.read, () => this.readLetter(job), 'btn small');
        button(acts, B.go, () => { UI.closePanel(); CP.world.pilot.start(e.id); }, 'btn small');
      };
      const idle = () => {
        say.textContent = '';
        el('small', 'muted', say, Post.state.bag.length ? K.point : K.empty);
      };
      idle();
      // what's next: letters in post boxes, and people holding something for you
      const held = Post.heldByAnyone(), n = Post.inBox().length;
      if (n || held.length) el('small', 'muted packnext', panel, [B.next + ':', n ? W.todo.box(n) : '', ...held.map(j => W.todo.hand(nameOf(j.source), sayParcel(j.id)))].filter(Boolean).join(' '));
      // underneath: what you've found, and the switches
      const strip = el('div', 'gap wrap packstrip', panel);
      const torii = el('span', 'packtag', strip);
      torii.append(Icons.node('torii', 'small'));
      el('span', '', torii, K.torii(Post.gatesFound(), PLAN.gates.length));
      torii.title = B.gatesHelp;
      if (Post.pagesFound()) { const b = button(strip, '', () => this.readPage(0), 'btn small packtag'); b.append(Icons.node('page', 'small')); el('span', '', b, K.pages(Post.pagesFound(), PLAN.pages.length)); }
      { const b = button(strip, '', () => CP.Helmet.open(true), 'btn small packtag'); b.append(Icons.node('helmet', 'small')); el('span', '', b, K.stickers(Post.stickersFound(), PLAN.photos.length)); }
      { const b = button(strip, '', () => CP.Cargo.open({ fromBag: true }), 'btn small packtag'); b.append(Icons.node('satchel', 'small')); el('span', '', b, K.pack); b.title = C.open + ' (C)'; }
      // three settings since 0.281v: quiet (the usual: no darts along a straight road you know), full, and off
      const trailWord = () => `${B.arrow}: ${{ quiet: B.arrowQuiet, full: B.arrowOn, off: B.arrowOff }[Post.trailMode()]}`;
      const arrow = button(strip, trailWord(), () => { Post.nextTrailMode(); arrow.textContent = trailWord(); }, 'btn small');
      arrow.title = B.arrowHelp;
      const sound = button(strip, `${B.sound}: ${Post.state.sound ? B.soundOn : B.soundOff}`, () => { Post.state.sound = !Post.state.sound; Post.save(); CP.Audio.setMuted(!Post.state.sound); sound.textContent = `${B.sound}: ${Post.state.sound ? B.soundOn : B.soundOff}`; }, 'btn small');
      button(strip, W.close, UI.closePanel, 'btn small');
      // only with ?test in the address: the testing buttons, and the version
      const test = el('div', 'gap wrap testing packtest', panel);
      if (CP.testing) {
        el('small', 'muted', test, CP.pace ? B.speed(CP.pace.fps) : B.test);
        const tune = button(test, CP.Music.playing() || B.nextTune, () => { tune.textContent = CP.Music.next(); }, 'btn small');
        button(test, B.toDusk, () => { CP.Sky.toDusk(); UI.closePanel(); }, 'btn small');
        button(test, B.toRain, () => { CP.Sky.toRain(); UI.closePanel(); }, 'btn small');
        button(test, W.endingButton, () => this.showEnding(), 'btn small');
      }
      el('small', 'muted', test, W.version);
      // the first parcel's already chosen, so the keys and Go work straight away
      if (Post.state.bag.length) choose(Post.state.bag[0]);
      CP.Audio.page();
    },
    // a lost page, just found, or looked at again from the bag. at: which of the ones you've found. fresh: it's only just turned up
    readPage(at, fresh, coins = 0) {
      const P = W.pages, list = PLAN.pages.filter(q => Post.pageFound(q.id)), page = P.words[list[at].id], box = UI.openPanel(P.title, e => { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') done(); });
      const done = () => { if (fresh) UI.closePanel(); else this.openBagAgain(); };
      // Genzo's practice sheets, in his blue-black and with his looped g
      const paper = el('div', 'paper list paper-genzo', box);
      for (const line of page) paperLine(paper, line, 'genzo');
      el('small', 'muted', box, P.count(list.length, PLAN.pages.length));
      coinBadge(box, coins);
      const row = el('div', 'gap wrap', box);
      if (!fresh && list.length > 1) button(row, P.next, () => { UI.closePanel(); this.readPage((at + 1) % list.length); }, 'btn small');
      button(row, fresh ? W.close : W.bag.back, done);
      CP.Audio.page();
    },
    /* A letter, on its writer's own paper (0.278v): Genzo's blue-black hand, Kenta's crayon, the fishmonger's damp slip. o.fromRoad: it was
       opened with R while riding, so it shuts back to the road, R and Space shut it too, and left and right turn to the other letters aboard */
    readLetter(job, o = {}) {
      const B = W.bag, K = W.peek, letters = o.fromRoad ? Post.state.bag.map(e => Post.job(e.id)).filter(j => j.read) : [job];
      let at = Math.max(0, letters.indexOf(job));
      const back = () => { if (o.fromRoad) UI.closePanel(); else this.openBagAgain(); };
      const box = UI.openPanel('', e => {
        const c = e.code, right = c === 'ArrowRight' || c === 'KeyD', left = c === 'ArrowLeft' || c === 'KeyA';
        if (c === 'Escape' || c === 'Enter' || c === 'KeyR' || c === 'Space') { back(); return; }
        if (o.fromRoad && letters.length > 1 && (left || right)) { at = (at + (right ? 1 : letters.length - 1)) % letters.length; show(); CP.Audio.page(); }
      });
      const title = box.querySelector('h2'), body = el('div', 'letterbody', box);
      const show = () => {
        const j = letters[at] || job, style = paperOf(j);
        title.textContent = Post.parcelOf(j.id).name;
        body.textContent = '';
        const paper = el('div', 'paper' + (style ? ' paper-' + style : '') + (j.hands ? ' list hands' : ''), body);
        for (const line of j.read) paperLine(paper, line, style);
        if ((CONTENT.papers.seal || []).includes(j.id)) paper.append(potatoSeal());
        if (style === 'paw') paper.append(pawPrints());
        if (j.note) el('small', 'muted', body, j.note);
        el('small', 'muted', body, B.nobody);
        if (o.fromRoad && letters.length > 1) el('small', 'muted', body, K.more(at + 1, letters.length));
      };
      show();
      button(box, o.fromRoad ? W.close : B.back, back);
      peekDone();
      CP.Audio.page();
    },
    // R on the road: a look at a letter you're carrying, without opening the bag
    peekLetter() {
      const world = CP.world;
      if (UI.panelOpen() || !Post.state.opened || !world || world.story.moment || CP.Input.held) return;
      const letters = Post.state.bag.map(e => Post.job(e.id)).filter(j => j.read);
      if (!letters.length) { UI.note(W.peek.none, 3); return; }
      this.readLetter((peek && letters.find(j => j.id === peek.id)) || letters[0], { fromRoad: true });
    },
    openBagAgain() { UI.closePanel(); this.openBag(); },
    /* ---------- the end of a big moment ---------- */
    // R: its words. blue: whether it shows how much of the blue letter you can read now
    storyCard(R, blue) {
      // a key still going from the scene before doesn't get to close it unread
      const opened = CP.world.clock, box = UI.openPanel(R.title, e => { if ((e.code === 'Escape' || e.code === 'Enter') && CP.world.clock - opened > .6) UI.closePanel(); });
      if (R.body) el('p', '', box, R.body);
      // R.hand: whose writing it's all in (Genzo's, for the two twists)
      if (R.paper) { const paper = el('div', 'paper list' + (R.hands ? ' hands' : '') + (R.hand ? ' paper-' + R.hand : ''), box); for (const line of R.paper) paperLine(paper, line, R.hand); }
      if (R.after) el('p', '', box, R.after);
      if (R.big) el('p', 'bigline', box, R.big);
      if (R.smudge) el('small', 'muted', box, R.smudge);
      if (blue) el('p', 'blueline', box, CONTENT.story.blue.address[Post.blueStage()]);
      button(box, R.go, UI.closePanel);
      this.refresh();
    },
    roadsOpen() { this.storyCard(CONTENT.story.roads, true); },
    // the very end: how it went, and the road's still there if you want it
    showEnd() {
      const E = W.end, box = UI.openPanel(E.title), row = el('div', 'stack', null), tally = el('div', 'tally', null);
      box.classList.add('narrow');
      el('p', '', box, E.body);
      box.append(tally, row);
      const tile = (icon, n, of, name) => {
        const t = el('div', n >= of ? 'all' : '', tally);
        t.append(Icons.node(icon, 'small'));
        el('span', '', t, `${n} / ${of}`);
        el('small', 'muted', t, name);
      };
      tile('stamp', Post.state.stamps, Post.best(), E.tally.stamps);
      tile('torii', Post.gatesFound(), PLAN.gates.length, E.tally.torii);
      tile('page', Post.pagesFound(), PLAN.pages.length, E.tally.pages);
      tile('camera', Post.stickersFound(), PLAN.photos.length, E.tally.stickers);
      button(row, E.ride, UI.closePanel);
      button(row, E.again, () => this.showPlayAgain(), 'btn small');
      CP.Audio.fanfare();
    },
    /* ---------- following the picture ---------- */
    trackPost(world, dt) {
      trackBubbles(world, dt);
      trackPeek(world, dt);
      trackMeters();
      trackFar(world);
      trackTags(world, dt);
      trackSign(world);
    },
  });
  function trackMeters() {
    for (const { e, swift, care } of bars) {
      swift.style.width = Math.max(0, 100 - e.time / e.swift * 100) + '%';
      if (care) { care.style.width = e.value + '%'; care.classList.toggle('low', e.value <= CONTENT.tuning.careLine); }
    }
  }
  // how far each thing in the bag is, along the roads
  function trackFar(world) {
    const G = world.guide, marked = G.trails.length > 1 || world.pilot.on;
    for (const { e, far, row } of bars) {
      // (a clue that isn't found yet has no trail, and says so)
      const t = G.trails.find(q => q.key === e.id), words = t ? CP.Guide.far(t.left) : Post.job(e.id).favour === 'clue' && !e.found ? W.favours.unknown : '', lead = marked && G.leadKey === e.id;
      if (far.textContent !== words) far.textContent = words;
      // the one whose trail is the big one, which is where Auto goes
      if (row.classList.contains('lead') !== lead) row.classList.toggle('lead', lead);
    }
  }
  // a tag on the road for each trail, saying how far it is, a little way ahead of Biscuit: it goes along the way its own trail goes
  function trackTags(world, dt) {
    const G = world.guide, S = CP.Stack, U = CP.U, show = Post.trailsOn() && !CP.Input.held && !world.story.moment && !world.lookAt;
    for (const [key, tag] of tags) if (!G.trails.some(t => t.key === key)) { tag.box.remove(); tags.delete(key); }
    const shown = [];
    let nth = 0;
    G.trails.forEach(t => {
      let tag = tags.get(t.key);
      if (!tag) {
        tag = { box: el('div', 'tag', root), x: null, y: 0 };
        tags.set(t.key, tag);
      }
      if (tag.colour !== t.colour) { tag.colour = t.colour; tag.box.style.background = t.colour; }
      const words = CP.Guide.far(t.left);
      if (tag.words !== words) { tag.words = words; tag.box.textContent = words; tag.w = tag.box.offsetWidth; tag.h = tag.box.offsetHeight; }
      // only the trail you're following says how far, on the road. The rest say it in the list (the audit of 10 November, 3.1)
      tag.box.hidden = !show || !t.full || t.left < 40;
      if (tag.box.hidden) return;
      const p = G.ahead(t, 58 + nth++ * 10), at = S.toScreen(p.x / U, p.y / U, CP.Land.heightAt(p.x, p.y) + .5);
      tag.wx = CP.clamp(at.x - tag.w / 2, 6, innerWidth - tag.w - 6);
      tag.wy = CP.clamp(at.y - tag.h, 6, innerHeight - tag.h - 6);
      shown.push(tag);
    });
    // when trails share a road their tags would land on each other, so they stack
    shown.sort((a, b) => a.wy - b.wy);
    for (let a = 0; a < shown.length; a++) for (let b = a + 1; b < shown.length; b++) {
      const p = shown[a], q = shown[b];
      if (Math.abs(p.wx - q.wx) < (p.w + q.w) / 2 + 2 && q.wy - p.wy < p.h + 2) q.wy = p.wy + p.h + 2;
    }
    const k = 1 - Math.exp(-dt * 14);
    for (const tag of shown) {
      if (tag.x === null) { tag.x = tag.wx; tag.y = tag.wy; }
      tag.x += (tag.wx - tag.x) * k;
      tag.y += (tag.wy - tag.y) * k;
      tag.box.style.transform = `translate(${Math.round(tag.x)}px, ${Math.round(tag.y)}px)`;
    }
  }
  // a signpost close by: which way each place is, as seen on the screen right now
  function trackSign(world) {
    const m = world.moped, U = CP.U, S = CP.Stack;
    let best = null, bd = 90;
    for (const s of PLAN.signposts) { const d = Math.hypot(s.x * U - m.x, s.y * U - m.y); if (d < bd) { bd = d; best = s; } }
    if (!best || CP.Input.held || world.lookAt) { if (signAt) { signAt = null; signCard.hidden = true; } return; }
    if (best !== signAt) {
      signAt = best;
      signCard.textContent = '';
      signCard.hidden = false;
      signCard.rows = best.ways.map(([to, names]) => {
        const row = el('div', 'way', signCard), arrow = el('i', 'arr', row);
        el('span', '', row, names.map(UI.placeName).join(', '));
        return { arrow, to };
      });
    }
    const node = CP.Land.roads.node, here = node[best.at], cam = S.cam, cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
    for (const { arrow, to } of signCard.rows) {
      const dx = node[to][0] - here[0], dy = node[to][1] - here[1], sx = dx * cs - dy * sn, sy = (dx * sn + dy * cs) * S.TILT;
      arrow.style.transform = `rotate(${Math.atan2(sy, sx)}rad)`;
    }
  }
}
