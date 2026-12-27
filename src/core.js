/* Shared bits: small maths, the keyboard and stick. Everything hangs off window.CP,
   because plain script tags are what work when the game is opened straight from a file. */
'use strict';
window.CP = {
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  smooth: t => t * t * (3 - 2 * t),
  U: 16,                 // map pixels in one world unit: everything in content.js is in map pixels, the painter works in units
  view: { u: 3 },
  // a tiny event bus
  bus: (() => {
    const on = new Map();
    return {
      on(name, fn) { if (!on.has(name)) on.set(name, []); on.get(name).push(fn); },
      off(name, fn) { const list = on.get(name); if (list) { const k = list.indexOf(fn); if (k >= 0) list.splice(k, 1); } },
      emit(name, ...args) { for (const fn of (on.get(name) || []).slice()) fn(...args); },
    };
  })(),
};
CP.isTouch = () => matchMedia('(pointer: coarse)').matches;
// the buttons and shortcuts that are only there for testing show only with ?test in the address (prompt 20: players saw them)
CP.testing = /[?&]test\b/.test(location.search);
// picks the keyboard or touch wording of a hint
CP.words = v => (v && typeof v === 'object' ? (CP.isTouch() ? v.touch : v.keys) : v);
// a line's colour, [r, g, b], as the paper map and the small map draw a railway: not as strong, and a little towards the paper, so it sits
// on the land instead of shouting over it. Only where you pick a station or a port is it in full (prompt 18)
CP.softColour = c => { const grey = c[0] * .3 + c[1] * .59 + c[2] * .11, paper = [238, 226, 196]; return c.map((v, i) => Math.round((v + (grey - v) * .42) * .82 + paper[i] * .18)); };
// soft value noise, for everything that wobbles
{
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const smooth = t => t * t * (3 - 2 * t);
  CP.noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
    return CP.lerp(CP.lerp(hash(ix, iy), hash(ix + 1, iy), fx), CP.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx), fy);
  };
  CP.hash = hash;
  CP.fbm = (x, y, octaves = 3) => {
    let sum = 0, weight = 0, amp = 1, f = 1;
    for (let k = 0; k < octaves; k++) { sum += CP.noise(x * f + k * 19, y * f - k * 7) * amp; weight += amp; amp /= 2; f *= 2; }
    return sum / weight;
  };
}

/* ---------- input ---------- */
CP.Input = (() => {
  const down = new Set(), modals = [];
  const OURS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Escape']);
  const api = {
    joy: { x: 0, y: 0 },    // the touch stick, -1 to 1 each way
    force: null,            // set by test drives
    world: null,            // set by the robot: the way to go, as a direction on the map
    held: 0,                // above zero, a card or a big moment is up, and Biscuit waits
    // where the rider wants to go, as a vector no longer than 1
    axis() {
      if (api.held) return { x: 0, y: 0 };
      if (api.force) return api.force;
      if (api.joy.x || api.joy.y) return api.joy;
      let x = 0, y = 0;
      if (down.has('ArrowLeft') || down.has('KeyA')) x -= 1;
      if (down.has('ArrowRight') || down.has('KeyD')) x += 1;
      if (down.has('ArrowUp') || down.has('KeyW')) y -= 1;
      if (down.has('ArrowDown') || down.has('KeyS')) y += 1;
      if (!x && !y) return { x: 0, y: 0 };
      const len = Math.hypot(x, y), gentle = down.has('ShiftLeft') || down.has('ShiftRight') ? CONTENT.tuning.gentle : 1;
      return { x: x / len * gentle, y: y / len * gentle };
    },
    // a modal (dialogue, card, menu) takes every key press until it is popped
    pushModal(fn) { modals.push(fn); },
    popModal(fn) { const k = modals.lastIndexOf(fn); if (k >= 0) modals.splice(k, 1); },
    inModal: () => modals.length > 0,
    // whether a key is held down just now, for what moves while it's held, like the map
    isDown: code => down.has(code),
    // the same as pressing a key, for taps and for test drives
    press(code = 'Enter') {
      if (modals.length) modals[modals.length - 1]({ code, repeat: false });
    },
    init() {
      addEventListener('keydown', e => {
        CP.Audio.unlock();
        // a focused menu button still answers to Space and Enter
        const onButton = e.target && e.target.closest && e.target.closest('.veil button');
        if (OURS.has(e.code) && !(onButton && e.code === 'Space')) e.preventDefault();
        down.add(e.code);
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (modals.length) { if (!e.repeat) modals[modals.length - 1](e); return; }
        if (!e.repeat) CP.bus.emit('key', e);
      });
      addEventListener('keyup', e => down.delete(e.code));
      addEventListener('blur', () => down.clear());
      addEventListener('pointerdown', () => CP.Audio.unlock(), true);
      addEventListener('touchend', () => CP.Audio.unlock(), true);
    },
  };
  return api;
})();
