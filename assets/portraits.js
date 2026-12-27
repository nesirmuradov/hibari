/* Faces for the people who talk (0.278v, prompt 100). Seventeen people have painted portraits, three faces each, in assets/portraits/
   (<id>-neutral.webp, -happy.webp, -grumpy.webp, 256 pixels square, the user's pictures, cut up by tools/portraits-in.py). Everyone else
   with a body in MANIFEST.people gets a small pixel face made from the colours and the hat of their model, so nothing is ever fetched for
   them. The pixel face is also what shows while a painted one loads, and what stays if it can't be had.
     CP.Portraits.has(who)          whether this speaker gets a face at all (not the narrator, a scarecrow, or a passer-by)
     CP.Portraits.node(id, expr)    a <span class="portrait"> to put in a bubble or a card; node.setExpr(expr, talking) changes its face */
'use strict';
CP.Portraits = (() => {
  const DIR = 'assets/portraits/', EXPRS = ['neutral', 'happy', 'grumpy'], SIZE = 24;
  // only these are asked for. Listed by hand, so a missing file is never guessed at
  const FILES = { pip: 1, genzo: 1, hinata: 1, ren: 1, aya: 1, hiro: 1, mio: 1, tetsu: 1, haru: 1, kenta: 1, chiyo: 1, kichi: 1, kuro: 1, akari: 1, uo: 1, nagi: 1, mochi: 1 };
  // Captain Nagi at Hibari Port is the same man
  const ALIAS = { nagiPort: 'nagi' };
  // people with no body in MANIFEST.people, for their pixel face: Pip in the blue jacket and the post helmet
  const OWN = { pip: { skin: [236, 190, 152], coat: [50, 104, 190], hat: 'helmet', hatColor: [250, 244, 232], hair: [70, 52, 44] } };
  const loaded = new Map();   // 'id-expr' -> 'ok' | 'fail' | an Image still loading
  const idOf = id => ALIAS[id] || id;
  const lookOf = id => OWN[id] || (window.MANIFEST && MANIFEST.people && MANIFEST.people[id]) || null;
  const css = c => `rgb(${c[0]}, ${c[1]}, ${c[2]})`, dark = (c, k = .72) => c.map(v => Math.round(v * k));
  // the pixel face: paper, shoulders, a head, eyes and a mouth that change with the mood, hair or a hat, and a beard
  function pixel(canvas, id, expr = 'neutral') {
    const g = canvas.getContext('2d'), L = lookOf(id), INK = '#2b2430';
    canvas.width = canvas.height = SIZE;
    g.fillStyle = '#fcf5e8';
    g.fillRect(0, 0, SIZE, SIZE);
    const px = (x, y, w, h, c) => { g.fillStyle = typeof c === 'string' ? c : css(c); g.fillRect(x, y, w, h); };
    if (id === 'mochi') {
      const fur = [244, 214, 170], white = [252, 246, 236];
      px(5, 4, 3, 4, fur); px(16, 4, 3, 4, fur); px(5, 7, 14, 11, fur); px(6, 18, 12, 2, fur);
      px(8, 12, 8, 7, white); px(9, 10, 2, 2, INK); px(13, 10, 2, 2, INK); px(11, 13, 2, 2, INK);
      if (expr === 'happy') { px(10, 16, 4, 1, INK); px(11, 17, 2, 2, [226, 110, 110]); } else if (expr === 'grumpy') { px(8, 9, 3, 1, INK); px(13, 9, 3, 1, INK); px(10, 16, 4, 1, INK); } else px(11, 16, 2, 1, INK);
      px(6, 20, 12, 4, [216, 67, 44]);
      return;
    }
    if (!L) return;
    const skin = L.skin, hat = L.hat || 'none', hc = L.hatColor || L.hair || [60, 48, 44], hair = L.hair || (hat === 'bun' || hat === 'none' ? hc : [60, 48, 44]);
    // shoulders and neck
    px(6, 18, 12, 1, L.coat); px(4, 19, 16, 5, L.coat); px(11, 19, 2, 5, dark(L.coat));
    if (L.apron) px(8, 20, 8, 4, [244, 240, 226]);
    px(10, 16, 4, 2, dark(skin, .88));
    // head
    px(8, 6, 8, 1, skin); px(7, 7, 10, 8, skin); px(8, 15, 8, 1, skin);
    // hair under any hat
    if (hat !== 'hood' && hat !== 'scarf' && hat !== 'helmet' && hat !== 'chef') { px(8, 5, 8, 1, hair); px(7, 6, 10, 2, hair); px(7, 8, 1, 2, hair); px(16, 8, 1, 2, hair); }
    if (hat === 'cap') { px(7, 3, 10, 4, hc); px(6, 7, 13, 1, dark(hc)); }
    else if (hat === 'chef') { px(8, 0, 8, 5, hc); px(7, 1, 10, 3, hc); px(7, 5, 10, 2, dark(hc, .9)); }
    else if (hat === 'straw' || hat === 'cone') { px(11, 2, 2, 1, hc); px(9, 3, 6, 1, hc); px(7, 4, 10, 1, hc); px(5, 5, 14, 1, hc); px(3, 6, 18, 1, hc); px(2, 7, 20, 1, dark(hc)); }
    else if (hat === 'band') { px(7, 7, 10, 1, hc); px(17, 7, 2, 1, hc); px(18, 8, 1, 2, hc); }
    else if (hat === 'bun') { px(10, 2, 4, 3, hc); px(8, 5, 8, 1, hc); }
    else if (hat === 'scarf') { px(7, 4, 10, 4, hc); px(6, 6, 1, 8, hc); px(17, 6, 1, 8, hc); px(8, 3, 8, 1, hc); }
    else if (hat === 'hood') { px(7, 4, 10, 3, hc); px(6, 5, 1, 12, hc); px(17, 5, 1, 12, hc); px(8, 3, 8, 1, hc); }
    else if (hat === 'eboshi') { px(9, 0, 6, 6, hc); px(8, 5, 8, 1, hc); }
    else if (hat === 'helmet') { px(7, 3, 10, 5, hc); px(6, 5, 12, 3, hc); px(11, 3, 2, 5, [216, 67, 44]); }
    else if (hat === 'crown') { px(7, 4, 10, 2, hc); px(7, 3, 2, 1, hc); px(11, 3, 2, 1, hc); px(15, 3, 2, 1, hc); }
    // the face
    if (expr === 'happy') { px(9, 10, 2, 1, INK); px(13, 10, 2, 1, INK); px(10, 13, 4, 1, INK); px(9, 12, 1, 1, INK); px(14, 12, 1, 1, INK); px(8, 12, 1, 1, [236, 150, 140]); px(15, 12, 1, 1, [236, 150, 140]); }
    else if (expr === 'grumpy') { px(9, 9, 2, 1, INK); px(13, 9, 2, 1, INK); px(9, 10, 1, 2, INK); px(14, 10, 1, 2, INK); px(10, 14, 4, 1, INK); }
    else { px(9, 10, 1, 2, INK); px(14, 10, 1, 2, INK); px(11, 13, 2, 1, INK); }
    if (L.beard) { px(7, 13, 2, 2, L.beard); px(15, 13, 2, 2, L.beard); px(8, 14, 8, 3, L.beard); px(10, 13, 4, 1, expr === 'happy' ? INK : L.beard); if (expr !== 'happy') px(11, 14, 2, 1, INK); }
  }
  // the painted picture for one face, fetched once. Tells every node waiting for it when it's there
  const waiting = new Map();
  function want(file, then) {
    const got = loaded.get(file);
    if (got === 'ok' || got === 'fail') { then(got === 'ok'); return; }
    if (!waiting.has(file)) waiting.set(file, []);
    waiting.get(file).push(then);
    if (got) return;
    const im = new Image();
    loaded.set(file, im);
    const done = ok => { loaded.set(file, ok ? 'ok' : 'fail'); for (const fn of waiting.get(file) || []) fn(ok); waiting.delete(file); };
    im.onload = () => done(true);
    im.onerror = () => done(false);
    im.src = DIR + file + '.webp';
  }
  return {
    FILES, EXPRS, pixel,
    idOf,
    // who: whoever's speaking. A face only for someone with a body of their own: not the narrator, not a thing, not a passer-by
    has(who) {
      if (!who || !who.id || who.thing) return false;
      const id = idOf(who.id);
      return !!(FILES[id] || lookOf(id));
    },
    node(rawId, expr = 'neutral') {
      const id = idOf(rawId), span = document.createElement('span'), canvas = document.createElement('canvas'), img = document.createElement('img');
      span.className = 'portrait';
      img.alt = '';
      img.draggable = false;
      span.append(canvas, img);
      let now = null;
      span.setExpr = (e, talking = false) => {
        const face = EXPRS.includes(e) ? e : 'neutral';
        span.classList.toggle('talking', !!talking);
        if (face === now) return;
        now = face;
        pixel(canvas, id, face);
        if (!FILES[id]) return;
        const file = id + '-' + face;
        // the old painted face stays until the new one's ready, so nothing flickers; with none ready, the pixel face shows
        want(file, ok => { if (now !== face) return; if (ok) { img.src = DIR + file + '.webp'; img.classList.add('on'); } else img.classList.remove('on'); });
      };
      span.setExpr(expr);
      return span;
    },
    // the faces most likely to be wanted soon, fetched ahead: everyone's usual one
    warm(ids = Object.keys(FILES)) { for (const id of ids) if (FILES[idOf(id)]) want(idOf(id) + '-neutral', () => {}); },
  };
})();
