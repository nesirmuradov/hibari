/* The rules of the post, with no drawing in them, so a robot can play them: what's waiting, what's in the bag, how it's doing, and what
   arriving earns. Anything that changes tells everyone with a 'post' event. It's also what's remembered between plays. */
'use strict';
CP.Post = (() => {
  const KEY = 'delivery-artist.post.1', J = new Map(CONTENT.jobs.map(j => [j.id, j])), TN = CONTENT.tuning, G = CONTENT.garage;
  const fresh = () => ({ opened: false, done: {}, bag: [], coins: 0, stamps: 0, arrow: null, sound: true, hints: {}, where: null, explored: null, been: null, roads: false, mochi: 'lost', time: 0, clock: CONTENT.tuning.sky.start, gates: {}, pages: {}, postmarks: {}, waypoint: null, seenSegs: {}, upgrades: {}, rounds: { day: 0, done: 0, streak: 0, last: 0, offered: [], active: {} }, stickers: {}, bagLevel: 0, engine: 0, trip: 0, vehicle: 'kick', vehicles: ['kick'], mopeds: ['red'], moped: 'red', helmets: ['white'], helmet: 'white' });
  const state = fresh();
  /* A save is only as good as what's in it. Anything in it that isn't the kind of thing it should be is left out, and so is any job, vehicle
     or colour the game no longer has, so an old or damaged save still loads with whatever of it makes sense. A save that had to be mended, or
     couldn't be read at all, is kept aside first, under the save's name with '.unread' on the end. One unknown job in the bag used to stop
     the game loading at all: a blank page, and no way back (the audit of 10 November, 1.4) */
  let mended = false;
  {
    const kind = v => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v), listed = (list, id) => list.some(q => q.id === id);
    let raw = null, saved = null;
    try { raw = localStorage.getItem(KEY); saved = raw ? JSON.parse(raw) : null; } catch { mended = !!raw; }
    if (saved !== null && kind(saved) !== 'object') { saved = null; mended = true; }
    if (saved) {
      // what starts as nothing can be anything later, and what the game doesn't know of is kept as it is
      for (const [k, v] of Object.entries(saved)) { const want = kind(state[k]); if (k in state && want !== 'null' && kind(v) !== want) mended = true; else state[k] = v; }
      /* What's been built, and the morning rounds (0.283v). Only upgrades the game has. And the rounds' own jobs, which aren't in
         CONTENT.jobs, are checked and put where every job is looked up BEFORE the bag is checked against that list just below: or a
         round you were carrying would be thrown out as a job that doesn't exist, and the save called damaged */
      state.upgrades = Object.fromEntries(Object.entries(state.upgrades).filter(([id, v]) => v === true && CONTENT.upgrades.some(q => q.id === id)));
      state.rounds = cleanRounds(state.rounds);
      for (const job of [...state.rounds.offered, ...Object.values(state.rounds.active)]) J.set(job.id, job);
      const bag = state.bag.filter(e => e && typeof e === 'object' && J.has(e.id)), done = Object.fromEntries(Object.entries(state.done).filter(([id, d]) => J.has(id) && d && typeof d === 'object'));
      const vehicles = state.vehicles.filter(v => MANIFEST.vehicles[v]), where = state.where;
      if (bag.length !== state.bag.length || Object.keys(done).length !== Object.keys(state.done).length || vehicles.length !== state.vehicles.length) mended = true;
      Object.assign(state, { bag, done, vehicles });
      // riding something you don't have: you're back on the kick scooter, which you always have
      if (!vehicles.includes(state.vehicle) && state.vehicle !== 'kick') { state.vehicle = 'kick'; mended = true; }
      // only the torii, lost pages and cameras the map has
      for (const [k, list] of [['gates', PLAN.gates], ['pages', PLAN.pages], ['stickers', PLAN.photos]]) {
        const kept = Object.fromEntries(Object.entries(state[k]).filter(([id]) => listed(list, id)));
        if (Object.keys(kept).length !== Object.keys(state[k]).length) mended = true;
        state[k] = kept;
      }
      if (where !== null && !(kind(where) === 'object' && Number.isFinite(where.x) && Number.isFinite(where.y))) { state.where = null; mended = true; }
      if (state.waypoint !== null && !(kind(state.waypoint) === 'object' && Number.isFinite(state.waypoint.x) && Number.isFinite(state.waypoint.y))) { state.waypoint = null; mended = true; }
      if (!listed(G.mopeds, state.moped)) { state.moped = 'red'; mended = true; }
      if (!listed(G.helmets, state.helmet)) { state.helmet = 'white'; mended = true; }
      state.mopeds = state.mopeds.filter(id => listed(G.mopeds, id));
      state.helmets = state.helmets.filter(id => listed(G.helmets, id));
      if (!state.mopeds.includes('red')) state.mopeds.unshift('red');
      if (!state.helmets.includes('white')) state.helmets.unshift('white');
      // and no number below nothing
      for (const k of ['coins', 'stamps', 'engine', 'trip', 'time', 'clock']) if (!Number.isFinite(state[k]) || state[k] < 0) { state[k] = fresh()[k]; mended = true; }
      state.engine = Math.max(0, Math.min(G.engine.length, Math.round(state.engine)));
    }
    if (mended && raw) try { localStorage.setItem(KEY + '.unread', raw); } catch { /* no room to keep it */ }
  }
  // you always have the kick scooter you came with. A game saved before there was one keeps whatever it had, Biscuit too
  if (!MANIFEST.vehicles[state.vehicle]) state.vehicle = 'kick';
  if (!state.vehicles.includes('kick')) state.vehicles.unshift('kick');
  const changed = () => CP.bus.emit('post');
  /* ---------- morning rounds (0.283v): the post after the ending ---------- */
  // a round's job as it comes out of a save: only the shape the game makes them in, for someone on the map, with a parcel the game has
  function roundOk(j) {
    return !!j && typeof j === 'object' && typeof j.id === 'string' && /^r\d+n\d+$/.test(j.id) && !CONTENT.jobs.some(q => q.id === j.id) && !!CONTENT.parcels[j.parcel] && !!PLAN.people[j.to] && !!CONTENT.people[j.to]
      && typeof j.address === 'string' && typeof j.from === 'string' && Number.isFinite(j.pay) && (j.kind === undefined || j.kind === 'express' || j.kind === 'registered');
  }
  function roundJob(j) {
    const thanks = Array.isArray(j.thanks) && j.thanks.length && j.thanks.every(t => typeof t === 'string' && t.trim()) ? j.thanks : ['Thank you.'];
    return { id: j.id, side: true, round: true, favour: 'round', source: 'box', needs: [], parcel: j.parcel, to: j.to, from: j.from, address: j.address, pay: j.pay, thanks, ...(j.kind ? { kind: j.kind } : {}) };
  }
  function cleanRounds(r) {
    const ok = !!r && typeof r === 'object' && !Array.isArray(r), num = v => (Number.isFinite(v) && v >= 0 ? v : 0), active = {};
    if (ok && r.active && typeof r.active === 'object') for (const j of Object.values(r.active)) if (roundOk(j)) active[j.id] = roundJob(j);
    return { day: ok ? num(r.day) : 0, done: ok ? num(r.done) : 0, streak: ok ? num(r.streak) : 0, last: ok ? num(r.last) : 0, offered: ok && Array.isArray(r.offered) ? r.offered.filter(q => roundOk(q) && !active[q.id]).map(roundJob) : [], active };
  }
  // where each person's post is addressed: the first two parts of the address on the last of the 76 that goes to them
  const ADDRESS = {};
  for (const j of CONTENT.jobs) if (!j.side) ADDRESS[j.to] = j.address.split('. ').slice(0, 2).join('. ').replace(/[.!?]*$/, '.');
  Object.assign(ADDRESS, CONTENT.ui.favours.roundAddress);
  // a morning's rounds, the same for anyone on the same day: who they're for, who from, what, and what kind
  function makeRounds(day) {
    // (not the road crews, who are only anywhere until their road's mended; not Nagi's second spot at Hibari Port; not Hinata, who's come home)
    const people = Object.keys(CONTENT.people).filter(id => PLAN.people[id] && !PLAN.people[id].thing && CONTENT.people[id].name && CONTENT.people[id].name !== 'Road crew' && ADDRESS[id] && id !== 'hinata' && id !== 'nagiPort' && id !== 'mochi');
    const PARCELS = ['letter', 'letter', 'tofu', 'bread', 'ice', 'rice', 'tin', 'fish', 'soup', 'chest', 'paper'], KINDS = [undefined, undefined, 'express', 'registered', undefined], words = CONTENT.ui.favours.roundThanks;
    const pick = (list, a, b) => list[Math.floor(CP.hash(a, b) * list.length) % list.length], n = TN.roundsEach + (day % 3 === 0 ? 1 : 0), out = [], used = new Set();
    for (let k = 0; out.length < n && k < 60; k++) {
      const to = pick(people, day * 7 + k, 11);
      if (used.has(to)) continue;
      used.add(to);
      const other = pick(people, day * 13 + k, 5), from = other === to ? people[(people.indexOf(to) + 3) % people.length] : other;
      const parcel = pick(PARCELS, day + k * 3, 23), def = CONTENT.parcels[parcel], kind = def.meter ? undefined : pick(KINDS, day * 3 + k, 31), boxes = def.size ? def.size[0] * def.size[1] : 1;
      out.push(roundJob({ id: `r${day}n${out.length}`, parcel, to, from: CONTENT.people[from].name, address: ADDRESS[to], pay: TN.roundPay + (boxes - 1) * TN.roundPerBox, thanks: pick(words, day, k + 40), kind }));
    }
    return out;
  }
  // every parcel's size is its shape, [along, across], and how many boxes that is. Anything with no shape takes no box at all (slots 0), or is always
  // tied on top (every letter on the island)
  for (const p of Object.values(CONTENT.parcels)) if (p.size) p.slots = p.size[0] * p.size[1];
  /* ---------- the boxes: where everything aboard is ---------- */
  const shapeOf = id => CONTENT.parcels[J.get(id).parcel].size || null;
  // can it be turned? Only if it's longer one way than the other
  const turns = id => { const s = shapeOf(id); return s && s[0] !== s[1] ? [0, 1] : [0]; };
  // the boxes something would take if it went at `at` ({ place, col, row, turn }) on vehicle vid: a list of [place, col, row], or nothing if it's off
  // the edge. Its shape lies along the vehicle, or across it if it's turned
  const cellsOf = (vid, at, id) => {
    const P = MANIFEST.vehicles[vid].places[at.place], s = shapeOf(id);
    if (!P || !s) return null;
    const w = at.turn ? s[1] : s[0], h = at.turn ? s[0] : s[1];
    if (at.col < 0 || at.row < 0 || at.col + w > P.cols || at.row + h > P.rows) return null;
    const out = [];
    for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) out.push([at.place, at.col + c, at.row + r]);
    return out;
  };
  const keyOf = q => q.join(',');
  const sizeOf = id => CONTENT.parcels[J.get(id).parcel].slots;
  // the boxes already taken on vehicle vid, by everything in `bag` but `except`, and by a passenger's seat
  const takenIn = (vid, bag, except) => {
    const out = new Set();
    for (const e of bag) if (e.id !== except && e.at && e.at !== 'top') for (const q of cellsOf(vid, e.at, e.id) || []) out.add(keyOf(q));
    const seat = MANIFEST.vehicles[vid].seat;
    if (seat && seat.takes && bag.some(e => CONTENT.parcels[J.get(e.id).parcel].passenger)) for (const q of seat.takes) out.add(keyOf(q));
    return out;
  };
  const fitsAt = (vid, bag, id, at) => {
    const cells = at && at !== 'top' && cellsOf(vid, at, id);
    if (!cells) return false;
    const taken = takenIn(vid, bag, id);
    return cells.every(q => !taken.has(keyOf(q)));
  };
  // every way something could go in
  const spotsIn = (vid, bag, id) => {
    const out = [];
    if (!shapeOf(id)) return out;
    MANIFEST.vehicles[vid].places.forEach((P, place) => {
      for (const turn of turns(id)) for (let row = 0; row < P.rows; row++) for (let col = 0; col < P.cols; col++) {
        const at = { place, col, row, turn };
        if (fitsAt(vid, bag, id, at)) out.push(at);
      }
    });
    return out;
  };
  // the ways something could go in, best first, when you're not choosing: tucked in where it touches the fewest free boxes, in the smallest place
  // that takes it, so that there's still room in a row for something bigger
  const rankIn = (vid, bag, id) => {
    const spots = spotsIn(vid, bag, id);
    if (spots.length < 2) return spots;
    const taken = takenIn(vid, bag, id), places = MANIFEST.vehicles[vid].places, score = new Map();
    for (const at of spots) {
      const P = places[at.place], mine = new Set(cellsOf(vid, at, id).map(keyOf));
      let free = 0;
      for (const [, c0, r0] of cellsOf(vid, at, id)) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = c0 + dc, r = r0 + dr, k = keyOf([at.place, c, r]);
        if (c >= 0 && r >= 0 && c < P.cols && r < P.rows && !taken.has(k) && !mine.has(k)) free++;
      }
      score.set(at, free * 100 + P.cols * P.rows + at.turn * .5);
    }
    return spots.sort((a, b) => score.get(a) - score.get(b));
  };
  const bestIn = (vid, bag, id) => rankIn(vid, bag, id)[0] || null;
  // something a passenger pushed up on top that a box would take: down into one, as soon as one's free again
  const settle = () => { for (const e of state.bag) if (e.at === 'top' && spotsIn(state.vehicle, [], e.id).length) e.at = bestIn(state.vehicle, state.bag, e.id) || 'top'; };
  // what each class of vehicle and each vehicle is like, put together once. A moped's speeds off the road are Biscuit's own
  const feels = new Map();
  const feelOf = vid => {
    if (feels.has(vid)) return feels.get(vid);
    const v = G.vehicles.find(q => q.id === vid), base = G.classes[v.kind], S = TN.speed, f = { ...base, ...v.feel };
    const on = base.on || { g: S.grass / S.road, s: S.sand / S.road, n: S.snow / S.road, i: S.ice / S.road };
    f.on = { ...on, ...(v.feel && v.feel.on) };
    if (!base.on && !(v.feel && v.feel.top)) f.top = S.road;
    feels.set(vid, f);
    return f;
  };
  // each thing in the bag keeps one colour for as long as it's in there: its trail, its ring, its dot on the map
  const freeHue = () => { let hue = 0; while (state.bag.some(e => e.hue === hue)) hue++; return hue; };
  for (const e of state.bag) if (e.hue === undefined) e.hue = freeHue();
  const api = {
    state,
    // whether the save had to be mended, or couldn't be read, when the game loaded: the old one is kept aside, and the player is told once
    mended,
    job: id => J.get(id),
    jobs: CONTENT.jobs,
    parcelOf: id => CONTENT.parcels[J.get(id).parcel],
    // has this job been done? No job at all counts as yes
    did: id => !id || !!state.done[id],
    carrying: id => state.bag.some(e => e.id === id),
    // plain, express or registered (0.281v)
    kindOf: id => (J.get(id) && J.get(id).kind) || 'plain',
    // a job is open once what it needs is done, until it's taken. One with until closes, untaken, once that job is done
    // (a morning round is open while it's one of today's, and not aboard)
    open: id => { const j = J.get(id); if (!j) return false; if (j.round) return !api.carrying(id) && state.rounds.offered.some(q => q.id === id); return !state.done[id] && !api.carrying(id) && j.needs.every(api.did) && !(j.until && api.did(j.until)); },
    inBox: () => CONTENT.jobs.filter(j => j.source === 'box' && !j.side && api.open(j.id)),
    /* Favours (0.282v): the jobs marked side. They're never in inBox, so nothing that takes "everything in the box" takes one: they wait
       on the post box card's second shelf (boardExtras), to be taken one at a time. A photo favour is `snapped` once its picture's taken,
       a transit one has `rode` once a train or the ferry has carried it; both are kept on its entry in the bag */
    boardExtras: () => CONTENT.jobs.filter(j => j.side && j.source === 'box' && api.open(j.id)).concat(api.rounds()),
    /* Morning rounds (0.283v): once the story's done (z2), a few new things in the boxes each morning, made from the people and the
       parcels you know, for coins. They're favours in every way (side jobs, on the board's second shelf) but one: they aren't in
       CONTENT.jobs. Today's are kept in state.rounds.offered, the ones aboard in state.rounds.active, and nothing about them is ever
       written to state.done, so the save doesn't grow and the stamp totals don't change. Untaken ones go when the day turns */
    roundsOpen: () => api.did('z2'),
    rounds() {
      if (!api.roundsOpen() || !CP.Sky) return [];
      const R = state.rounds, day = CP.Sky.day();
      if (R.day !== day) {
        for (const j of R.offered) J.delete(j.id);
        R.offered = makeRounds(day).filter(j => !R.active[j.id]);
        for (const j of R.offered) J.set(j.id, j);
        R.day = day;
        api.save();
      }
      return R.offered.filter(j => !api.carrying(j.id));
    },
    /* Island works (0.283v): what coins have built. Kept by name in state.upgrades, and asked about with hasUpgrade, never with did():
       they aren't jobs */
    hasUpgrade: id => state.upgrades[id] === true,
    upgradeOpen: u => !u.after || api.did(u.after),
    buyUpgrade(id) {
      const u = CONTENT.upgrades.find(q => q.id === id);
      if (!u || api.hasUpgrade(id) || !api.upgradeOpen(u) || u.price > state.coins) return false;
      state.coins -= u.price;
      state.upgrades[id] = true;
      api.save();
      changed();
      CP.bus.emit('upgrade', id);
      return true;
    },
    sideOf: id => !!(J.get(id) && J.get(id).side),
    needsPhoto: cam => state.bag.some(e => { const j = J.get(e.id); return j.favour === 'photo' && j.photo === cam && !e.snapped; }),
    markPhoto(cam) {
      const got = state.bag.filter(e => { const j = J.get(e.id); return j.favour === 'photo' && j.photo === cam && !e.snapped; });
      for (const e of got) e.snapped = true;
      if (got.length) { api.restart(); api.save(); changed(); }
      return got.map(e => J.get(e.id));
    },
    markTransit(by) {
      let any = false;
      for (const e of state.bag) { const j = J.get(e.id); if (j.favour === 'transit' && j.by === by && !e.rode) { e.rode = true; any = true; } }
      if (any) { api.save(); changed(); }
      return any;
    },
    heldBy: who => CONTENT.jobs.filter(j => j.source === who && api.open(j.id)),
    heldByAnyone: () => CONTENT.jobs.filter(j => j.source !== 'box' && j.source !== 'blue' && api.open(j.id)),
    /* ---------- the vehicle you're on, and what's aboard ---------- */
    vehicle: () => G.vehicles.find(v => v.id === state.vehicle) || G.vehicles[0],
    vehicleOf: vid => G.vehicles.find(v => v.id === vid),
    feel: (vid = state.vehicle) => feelOf(vid),
    // how many boxes something takes: none at all for a puppy, a passenger or the blue letter
    sizeOf,
    // its shape in boxes, [along, across], or nothing for what takes no box, and whether it can be turned
    shapeOf,
    turnable: id => turns(id).length > 1,
    boxes: (vid = state.vehicle) => MANIFEST.vehicles[vid].places.reduce((n, P) => n + P.cols * P.rows, 0),
    used: () => state.bag.reduce((n, e) => n + sizeOf(e.id), 0),
    slots: () => api.boxes(),
    cellsOf: (id, at) => (at && at !== 'top' ? cellsOf(state.vehicle, at, id) : null),
    taken: except => takenIn(state.vehicle, state.bag, except),
    // where something could go: every place it fits, as { place, col, row, turn }
    spots: id => spotsIn(state.vehicle, state.bag, id),
    fitsAt: (id, at) => fitsAt(state.vehicle, state.bag, id, at),
    // would it go in any of vehicle vid's boxes, with nothing else aboard? If not, it can only be tied on top
    fitsEmpty: (id, vid = state.vehicle) => spotsIn(vid, [], id).length > 0,
    // can a passenger get on? There has to be a seat, with nothing on it that can't go somewhere else
    seat: () => MANIFEST.vehicles[state.vehicle].seat || null,
    // if there's room, or would be once what's aboard is moved round a little. Something too big for any box is tied on top, but only with
    // nothing else aboard, so that nothing can ever be stuck waiting for room, and a bigger vehicle is still worth having
    fits: id => {
      const def = api.parcelOf(id);
      // and whatever's in the boxes the seat takes has to go somewhere else: into another box, or on top, but only one thing can be up there
      if (def.passenger) {
        // one passenger at a time (0.282v): Hinata won't share with Granny Haru, nor the other way about
        if (!api.seat() || state.bag.some(e => api.parcelOf(e.id).passenger)) return false;
        const bag = state.bag.map(e => ({ ...e })).concat({ id, at: null });
        api.makeRoom(bag);
        return bag.filter(e => e.at === 'top').length <= 1 || !!api.repackFor(state.vehicle, [id]);
      }
      if (sizeOf(id) < 1 || api.used() === 0) return true;
      // something's tied on top already: nothing else that takes a box comes aboard with it
      if (!api.fitsEmpty(id) || state.bag.some(e => e.at === 'top')) return false;
      return api.spots(id).length > 0 || !!api.repackFor(state.vehicle, [id]);
    },
    // swift: how many seconds it gets before the swift stamp is gone. at: where it goes, if you chose. If not, or it won't go there, it goes in the
    // best box there is, or on top if it's too big for any
    take(id, swift, at) {
      // time, swift: the seconds since the last stop, and how many the swift stamp allows. span: what it was allowed when it was taken, which is
      // what something warm or cold lasts by. carried: all the seconds it's been aboard
      // (express post gets less time, and keeps the clock it was given: restart, below, leaves it alone)
      const span = api.allowed(swift) * (api.kindOf(id) === 'express' ? TN.expressFactor : 1), e = { id, hue: freeHue(), time: 0, cool: 0, carried: 0, swift: span, span, value: 100, at: null };
      // no room in a row for it as things are: everything moves round to make some, if that does it
      if (sizeOf(id) > 0 && !(at && fitsAt(state.vehicle, state.bag, id, at)) && !bestIn(state.vehicle, state.bag, id) && api.used() > 0) {
        const plan = api.repackFor(state.vehicle, [id]);
        if (plan) for (const t of plan) { const q = state.bag.find(b => b.id === t.id); if (q) q.at = t.at; else at = t.at; }
      }
      state.bag.push(e);
      // a morning round that's aboard is kept with the save, so it's still a job the game knows when the game's loaded again
      if (J.get(id).round) { state.rounds.active[id] = J.get(id); state.rounds.offered = state.rounds.offered.filter(q => q.id !== id); }
      if (sizeOf(id) > 0) e.at = at && fitsAt(state.vehicle, state.bag, id, at) ? at : bestIn(state.vehicle, state.bag, id) || 'top';
      // a passenger sits where some boxes were: anything in them moves along, if it can, and if that left something on top that a box would
      // take, everything's packed again
      if (api.parcelOf(id).passenger) {
        api.makeRoom();
        const plan = state.bag.some(q => q.at === 'top' && api.fitsEmpty(q.id)) && api.repackFor(state.vehicle);
        if (plan) for (const t of plan) state.bag.find(q => q.id === t.id).at = t.at;
      }
      api.restart(id);
      api.save();
      changed();
      return e;
    },
    // how long a ride is allowed, for the swift stamp: the quickest way there, times a little, and longer on anything slow. Never less than swiftLeast
    allowed: seconds => Math.max(TN.swiftLeast, seconds * TN.swiftFactor / api.paceShare()),
    /* Every stop starts the clocks again (0.251v). The swift stamp used to be timed from the moment each thing was taken, as if you rode
       straight there with it. Carry four and only the first could be on time, so a bigger vehicle earned more coins and fewer stamps (the
       audit of 10 November, 2.1: the robot lost it on 24 of 76 jobs, most of them with company aboard). Now, whenever you pick something up
       or hand something over, everything aboard gets its time again from where you are. So the stamp is for riding the next stretch well,
       in whatever order you choose. reckon(id) is how long the ride to where it's going is from here, in seconds: the world sets it, because
       these rules don't know the roads. except: the thing just taken, whose time has only just been set */
    reckon: null,
    restart(except) {
      if (!api.reckon) return;
      for (const e of state.bag) {
        // express post's clock runs on from when it was taken, whatever else you stop for
        if (e.id === except || api.kindOf(e.id) === 'express') continue;
        const seconds = api.reckon(e.id);
        if (Number.isFinite(seconds)) { e.time = 0; e.swift = api.allowed(seconds); }
      }
    },
    // moves something already aboard to another box. Returns false if it won't go there
    place(id, at) {
      const e = state.bag.find(q => q.id === id);
      if (!e || !fitsAt(state.vehicle, state.bag, id, at)) return false;
      e.at = at;
      api.save();
      changed();
      return true;
    },
    // anything in a box that's needed for something else, moved to where it fits. bag: what's aboard, or a copy, to see how it would go
    makeRoom(bag = state.bag) {
      const seatTaken = new Set((api.seat() && api.seat().takes || []).map(keyOf)), hasRider = bag.some(e => api.parcelOf(e.id).passenger);
      for (const e of bag) {
        if (!e.at || e.at === 'top' || !hasRider) continue;
        if ((cellsOf(state.vehicle, e.at, e.id) || []).some(q => seatTaken.has(keyOf(q)))) e.at = bestIn(state.vehicle, bag, e.id) || 'top';
      }
    },
    // everything aboard, and anything in `extra` too, packed again into vehicle vid as well as it can be. A list of { id, at }, or nothing if it won't all
    // go. Biggest first, each where it is now if it can stay, or in its best place, trying the others in turn if that leaves no room for the rest.
    // One thing too big for any box can be tied on top
    // fresh: from scratch, ignoring where things are now, so the space left is in one piece (the button on the cargo card, since prompt 20)
    repackFor(vid, extra = [], fresh = false) {
      const all = state.bag.concat(extra.map(id => ({ id, at: null })));
      if (all.some(e => api.parcelOf(e.id).passenger) && !MANIFEST.vehicles[vid].seat) return null;
      const plan = all.filter(e => sizeOf(e.id) < 1).map(e => ({ id: e.id, at: null })), boxed = all.filter(e => sizeOf(e.id) > 0);
      const top = boxed.filter(e => !spotsIn(vid, [], e.id).length);
      // and only with nothing else that takes a box, as fits() says, so a smaller vehicle in the shed can't be the way round it
      if (top.length > 1 || (top.length && boxed.length > 1)) return null;
      for (const e of top) plan.push({ id: e.id, at: 'top' });
      const order = boxed.filter(e => !top.includes(e)).sort((a, b) => sizeOf(b.id) - sizeOf(a.id));
      let budget = 4000;
      const go = k => {
        if (k === order.length) return true;
        if (--budget < 0) return false;
        const e = order[k], here = !fresh && vid === state.vehicle && e.at && e.at !== 'top' && fitsAt(vid, plan, e.id, e.at) ? [e.at] : [];
        for (const at of here.concat(rankIn(vid, plan, e.id).filter(q => !here.length || keyOf([q.place, q.col, q.row, q.turn]) !== keyOf([e.at.place, e.at.col, e.at.row, e.at.turn])))) {
          plan.push({ id: e.id, at });
          if (go(k + 1)) return true;
          plan.pop();
        }
        return false;
      };
      return go(0) ? plan : null;
    },
    // packs everything again, the way Biscuit would. For when Biscuit drives itself, and for the button on the cargo card
    repack(fresh = false) {
      const plan = api.repackFor(state.vehicle, [], fresh);
      if (!plan) return false;
      for (const t of plan) state.bag.find(e => e.id === t.id).at = t.at;
      api.save();
      changed();
      return true;
    },
    // would packing everything again from scratch change anything? The cargo card's button is greyed out when it wouldn't
    packable() {
      const plan = api.repackFor(state.vehicle, [], true);
      return !!plan && plan.some(t => JSON.stringify(state.bag.find(e => e.id === t.id).at || null) !== JSON.stringify(t.at || null));
    },
    // gets on another vehicle you own, as long as what you're carrying fits in it
    ride(vid) {
      if (!state.vehicles.includes(vid)) return false;
      const plan = api.repackFor(vid);
      if (!plan) return false;
      for (const t of plan) state.bag.find(e => e.id === t.id).at = t.at;
      state.vehicle = vid;
      api.save();
      changed();
      return true;
    },
    // has the shed got it yet? A gift is only there once it's been given
    available: v => (!v.after || api.did(v.after)) && (!v.gift || state.vehicles.includes(v.id)),
    owns: vid => state.vehicles.includes(vid),
    // a present from Genzo: it's yours, and you're on it if what you're carrying fits. Says whether you got on
    give(vid) {
      if (!state.vehicles.includes(vid)) state.vehicles.push(vid);
      const on = api.ride(vid);
      api.save();
      changed();
      return on;
    },
    buyVehicle(vid) {
      const v = api.vehicleOf(vid);
      if (!v || state.vehicles.includes(vid) || !api.available(v) || v.price > state.coins) return false;
      state.coins -= v.price;
      // the first thing with an engine you buy, before Biscuit: Genzo has something to say, once you're out of the shed
      if (v.engine !== false && !state.hints.firstEngine && !state.vehicles.includes('biscuit')) state.hints.firstEngine = 'due';
      state.vehicles.push(vid);
      api.save();
      changed();
      return true;
    },
    // anything aboard from a post box, which can go back in one
    fromBox: () => state.bag.some(e => J.get(e.id).source === 'box'),
    // a letter can go back in the box. Nothing else can
    putBack(id) {
      // (a morning round goes back on today's shelf, or if it's an older one, it's gone)
      const back = J.get(id);
      if (back && back.round) { delete state.rounds.active[id]; if (+/^r(\d+)n/.exec(id)[1] === state.rounds.day) state.rounds.offered.push(back); else J.delete(id); }
      state.bag = state.bag.filter(e => e.id !== id);
      settle();
      api.save();
      changed();
    },
    // what arriving earns. Damaged parcels still count. Missing a stamp never fails anything
    // tossed: thrown as you rode by, which pays a little more (0.281v)
    deliver(id, tossed = false) {
      // a favour: coins and no stamps, with a little more if its one condition was met (after dark, in the rain, carried by train or ferry)
      if (J.get(id).round) {
        // a morning round: its pay, and a little more for the one thing its kind asks. Never written to `done`
        const job = J.get(id), e = state.bag.find(q => q.id === id), def = api.parcelOf(id), kind = job.kind || 'plain', care = (!def.meter && kind !== 'registered') || e.value > TN.careLine, swift = e.time <= e.swift;
        const met = kind === 'express' ? (swift ? 'express' : null) : kind === 'registered' ? (care ? 'registered' : null) : def.meter && care ? 'care' : null;
        const toss = tossed ? TN.tossCoins : 0, coins = job.pay + (met ? TN.roundBonus : 0) + toss, R = state.rounds, today = CP.Sky.day();
        state.bag = state.bag.filter(q => q !== e);
        settle();
        api.restart();
        if (api.used() === 0) state.trip = 0;
        delete R.active[id];
        R.done++;
        if (R.last !== today) { R.streak = R.last === today - 1 ? R.streak + 1 : 1; R.last = today; }
        state.coins += coins;
        api.save();
        changed();
        return { side: true, round: true, favour: 'round', met, stamps: 0, care, swift, coins, size: 0, boxes: sizeOf(id), bonus: 0, tip: 0, toss, kind, extra: 0, trip: state.trip, time: e.time };
      }
      if (J.get(id).side) {
        const job = J.get(id), e = state.bag.find(q => q.id === id), def = api.parcelOf(id), care = !def.meter || e.value > TN.careLine, W = job.when;
        const met = job.favour === 'weather' ? ((W === 'night' || W === 'nightOrRain') && CP.Sky.night()) || ((W === 'rain' || W === 'nightOrRain') && CP.Sky.wet() > .5) : job.favour === 'transit' ? !!e.rode : false;
        const bonus = met ? job.bonus || 0 : 0, toss = tossed ? TN.tossCoins : 0, coins = (job.pay || 0) + bonus + toss;
        state.bag = state.bag.filter(q => q !== e);
        settle();
        api.restart();
        if (api.used() === 0) state.trip = 0;
        state.done[id] = { stamps: 0, care, swift: false, time: Math.round(e.carried ?? e.time) };
        state.coins += coins;
        api.save();
        changed();
        return { side: true, favour: job.favour, met: met ? (job.favour === 'weather' ? W : job.by) : null, stamps: 0, care, swift: false, coins, size: 0, boxes: sizeOf(id), bonus: 0, favourBonus: bonus, tip: 0, toss, kind: 'plain', extra: 0, trip: state.trip, time: e.time };
      }
      const e = state.bag.find(q => q.id === id), def = api.parcelOf(id), kind = api.kindOf(id), care = (!def.meter && kind !== 'registered') || e.value > TN.careLine, swift = e.time <= e.swift, stamps = 1 + (care ? 1 : 0) + (swift ? 1 : 0), trip = state.trip + 1, bonus = Math.min(trip - 1, G.tripMost) * G.tripBonus, tip = def.passenger ? 0 : api.vehicle().tip || 0;
      // bigger things pay more: so much for each box after the first
      // express and registered post pay more, and more again when the one thing each asks for is done
      const extra = kind === 'express' ? TN.expressCoins + (swift ? TN.expressSwift : 0) : kind === 'registered' ? TN.registeredCoins + (care ? TN.registeredCare : 0) : 0;
      const size = Math.max(0, sizeOf(id) - 1) * TN.coinsPerBox, toss = tossed ? TN.tossCoins : 0, coins = TN.coins + size + (stamps - 1) * TN.coinsPerStamp + bonus + tip + toss + extra;
      state.bag = state.bag.filter(q => q !== e);
      settle();
      api.restart();
      // a trip lasts until the bag is empty
      state.trip = api.used() === 0 ? 0 : trip;
      state.done[id] = { stamps, care, swift, time: Math.round(e.carried ?? e.time) };
      state.stamps += stamps;
      state.coins += coins;
      api.save();
      changed();
      return { stamps, care, swift, coins, size, boxes: sizeOf(id), bonus, tip, toss, kind, extra, trip, time: e.time };
    },
    // the clocks in the bag run while you ride
    // keep: some vehicles keep warm and cold things longer. carried: a train or the ferry has you, and they wait
    update(dt, heat = 1, carried = false) {
      state.time += dt;
      if (carried) return;
      // (the insulated box from Island works slows the fading of anything warm or cold, on whatever you ride)
      const keep = (api.vehicle().keep ?? 1) * (api.hasUpgrade('upgradeInsulatedBox') ? TN.insulated : 1);
      for (const e of state.bag) {
        e.time += dt;
        e.carried += dt;
        // something warm cools by how long it's been aboard, however many stops there have been: the soup doesn't know about the clocks
        const meter = api.parcelOf(e.id).meter;
        if (meter === 'warm') { e.cool = (e.cool ?? e.time - dt) + dt * keep; e.value = Math.max(0, 100 - 50 * e.cool / e.span); }
        // something cold goes the same way, but how fast depends on where you ride it. heat: how hot it is just here
        else if (meter === 'cold') e.value = Math.max(0, e.value - 50 * dt / e.span * heat * keep);
      }
    },
    // a bump only matters to something fragile
    bump() {
      let hurt = false;
      // (shock springs from Island works take some of the bump)
      const hit = TN.bump * (api.vehicle().fragile ?? 1) * (api.hasUpgrade('upgradeShockSprings') ? TN.springs : 1);
      if (hit > 0) for (const e of state.bag) {
        if (api.parcelOf(e.id).meter === 'fragile') { e.value = Math.max(0, e.value - hit); hurt = true; }
        // registered post has nothing in it to break, but it's meant to arrive unmarked
        else if (api.kindOf(e.id) === 'registered' && !api.parcelOf(e.id).meter) { e.value = Math.max(0, e.value - hit * TN.registeredBump); hurt = true; }
      }
      if (hurt) changed();
      return hurt;
    },
    // slowed by something bulky on a rack, or anything strapped on top. Engine upgrades only help what has an engine
    topFactor: () => {
      const v = api.vehicle(), slowed = state.bag.some(e => e.at === 'top' || (v.rack && api.parcelOf(e.id).bulky));
      return (slowed ? TN.bulkySpeed : 1) * (v.engine === false ? 1 : 1 + state.engine * G.engineStep);
    },
    pickUpFactor: () => (api.vehicle().engine === false ? 1 : 1 + state.engine * G.engineGrip),
    // the swift clock is set for what you're riding: on anything slower than the pace swift times are worked out at, you get longer
    paceShare: () => Math.min(1, api.feel().top * (api.vehicle().engine === false ? 1 : 1 + state.engine * G.engineStep) / TN.swiftPace),
    /* ---------- the shed ---------- */
    nextEngine: () => G.engine[state.engine],
    // is there anything you could buy with what you've got?
    canSpend() {
      const prices = [api.nextEngine()];
      for (const v of G.vehicles) if (!state.vehicles.includes(v.id) && api.available(v)) prices.push(v.price);
      for (const kind of ['moped', 'helmet']) for (const q of G[kind + 's']) if (!state[kind + 's'].includes(q.id) && !q.after) prices.push(q.price);
      return prices.some(p => p !== undefined && p <= state.coins);
    },
    // once you've enough for the post scooter and its three boxes, you get shown the way to the shed, until you've been in once
    wantsFirstVehicle: () => state.opened && state.vehicles.length === 1 && !state.hints.shedSeen && state.coins >= api.vehicleOf('postscoot').price,
    // the engine, a step at a time
    buy() {
      const price = api.nextEngine();
      if (price === undefined || price > state.coins) return false;
      state.coins -= price;
      state.engine++;
      api.save();
      changed();
      return true;
    },
    // wears a colour you own, and buys it first if you don't. kind: 'moped' or 'helmet'
    wear(kind, id) {
      const owned = state[kind + 's'], q = G[kind + 's'].find(c => c.id === id);
      if (!owned.includes(id)) {
        if (q.price > state.coins) return false;
        state.coins -= q.price;
        owned.push(id);
      }
      state[kind] = id;
      api.save();
      changed();
      return true;
    },
    colourOf: e => api.parcelOf(e.id).colour || TN.trail.colours[e.hue % TN.trail.colours.length],
    // what's strapped on top, if anything: something too big for any box
    rack: () => { const e = state.bag.find(q => q.at === 'top'); return e ? api.parcelOf(e.id).load || 'sacks' : null; },
    // how much of the blue letter's address you can read
    blueStage: () => (api.did('l5') && api.did('l6') && api.did('l4') && api.did('j4') && api.did('j2') ? 4 : api.did('x2') ? 3 : api.did('s4') ? 2 : state.roads ? 1 : 0),
    // the lost pages you've found
    pageFound: id => !!state.pages[id],
    pagesFound: () => Object.keys(state.pages).length,
    // (since 0.282v finding something pays, once: whether it's new is looked at before it's written down, so nothing can be found twice
    // for coins. Each gives back the coins it paid)
    findPage(id) {
      const coins = state.pages[id] ? 0 : TN.pageCoins;
      state.pages[id] = true;
      state.coins += coins;
      api.save();
      changed();
      CP.bus.emit('found');
      return coins;
    },
    /* the postmarks (prompts 80 to 83): every post box's own, by its number in PLAN.boxes, the same as in CONTENT.postmarks. { day } once it's
       inked at its box, and { day, x, y, a } once it's pressed into the book: x and y where on the open book, each from 0 to 1, and a its tilt in
       degrees. Anything else in the save is passed over */
    postmark: n => { const p = state.postmarks[n]; return p && typeof p === 'object' && Number.isFinite(p.day) && CONTENT.postmarks[n] ? p : null; },
    postmarkPressed: n => { const p = api.postmark(n); return !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.a); },
    postmarksPressed: () => CONTENT.postmarks.filter((_, n) => api.postmarkPressed(n)).length,
    postmarksWaiting: () => CONTENT.postmarks.map((_, n) => n).filter(n => api.postmark(n) && !api.postmarkPressed(n)),
    // at its post box: the stamp's inked, and waits to be pressed. Gives back whether it's new
    inkPostmark(n) {
      if (api.postmark(n) || !CONTENT.postmarks[n]) return false;
      state.postmarks[n] = { day: CP.Sky.day() };
      api.save();
      changed();
      return true;
    },
    pressPostmark(n, x, y, a) {
      const p = api.postmark(n);
      if (!p || api.postmarkPressed(n)) return false;
      Object.assign(p, { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)), a });
      // a postmark can only be pressed once, so this pays once
      state.coins += TN.postmarkCoins;
      api.save();
      changed();
      return true;
    },
    // the pictures you've taken: each one is a sticker on your helmet, kept as a little picture
    stickerOf: id => state.stickers[id],
    stickersFound: () => Object.keys(state.stickers).length,
    putSticker(id, picture) {
      // a camera can be used again and again: only the first picture at each pays
      const coins = state.stickers[id] ? 0 : TN.stickerCoins;
      state.stickers[id] = picture;
      state.coins += coins;
      api.save();
      changed();
      CP.bus.emit('found');
      return coins;
    },
    // the torii gates you've ridden through
    gateFound: id => !!state.gates[id],
    gatesFound: () => Object.keys(state.gates).length,
    findGate(id) {
      const fresh = !state.gates[id];
      state.gates[id] = true;
      const coins = fresh ? TN.gateCoins + (api.gatesFound() >= PLAN.gates.length ? TN.gateAllCoins : 0) : 0;
      state.coins += coins;
      api.save();
      changed();
      CP.bus.emit('found');
      return coins;
    },
    // every torii, lost page and sticker: what finishing with everything opens up free ride for
    foundAll: () => api.gatesFound() >= PLAN.gates.length && api.pagesFound() >= PLAN.pages.length && api.stickersFound() >= PLAN.photos.length,
    // the trails on the road: on, unless you've turned them off in the bag
    trailsOn: () => state.arrow !== false,
    /* The trail has three settings, kept in `arrow`: full (the usual: nothing chosen, 'full', or true from an old save), quiet ('quiet') and
       off (false). Quiet was the usual from 0.279v to 0.284v, and it looked like a trail with holes in it (prompt 103), so now it's only
       there if you pick it in the bag. On quiet, the darts aren't drawn along a straight stretch of road you already know, far from
       where you're going; they come back at every bend, near the end, off the road, and on any road that's new to you. Which roads you know
       is kept in seenSegs: the map in squares of six units, each with how many times you've ridden into it on a road, up to three */
    trailMode: () => (state.arrow === false ? 'off' : state.arrow === 'quiet' ? 'quiet' : 'full'),
    nextTrailMode() { const now = api.trailMode(); state.arrow = now === 'full' ? 'quiet' : now === 'quiet' ? false : 'full'; api.save(); return api.trailMode(); },
    seenKey: (x, y) => Math.floor(x / (6 * CP.U)) + ',' + Math.floor(y / (6 * CP.U)),
    // you've ridden into this square on a road once more
    sawRoad(key) { const n = state.seenSegs[key] || 0; if (n < 3) { state.seenSegs[key] = n + 1; api.seenStamp = (api.seenStamp || 0) + 1; } },
    knows: (x, y) => (state.seenSegs[api.seenKey(x, y)] || 0) >= 2,
    hintOnce(id) {
      if (state.hints[id]) return false;
      state.hints[id] = true;
      return true;
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* it just won't be remembered */ }
    },
    forget() {
      try { localStorage.removeItem(KEY); } catch { /* nothing to forget */ }
    },
    // a game from a file takes this one's place (the title card's "Load from a file"). It's read, and mended if it needs it, the next time
    // the game loads, like any other save. Says whether the browser took it
    restore(saved) {
      try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch { return false; }
    },
    // for checks: everything that can be earned, so not a job that closed before it was taken
    // (favours earn no stamps, so they aren't in this)
    best: () => CONTENT.jobs.filter(j => !j.side && (state.done[j.id] || state.bag.some(e => e.id === j.id) || !(j.until && state.done[j.until]))).length * 3,
  };
  // anything aboard from before the clocks started again at every stop (0.251v): what it had left is what it has, and its numbers are numbers
  for (const e of state.bag) {
    if (!Number.isFinite(e.time)) e.time = 0;
    if (!Number.isFinite(e.swift) || e.swift <= 0) e.swift = TN.swiftLeast;
    if (!Number.isFinite(e.span) || e.span <= 0) e.span = e.swift;
    if (!Number.isFinite(e.carried)) e.carried = e.time;
    if (!Number.isFinite(e.value)) e.value = 100;
  }
  // anything aboard from before there were boxes gets a box now
  for (const e of state.bag) if (e.at === undefined) e.at = sizeOf(e.id) > 0 ? bestIn(state.vehicle, state.bag.filter(q => q.at !== undefined), e.id) || 'top' : null;
  // a game saved before parcels had sizes, or before a vehicle had the room it has now: everything is packed again, and if it won't all go, what
  // was taken last goes back to the post box or to whoever handed it over, to be picked up again. Only something that takes a box goes back
  // (something tied on top first, if there's more than one up there), so Hinata and the letters, which take no room, stay with you
  const misplaced = () => state.bag.some(e => sizeOf(e.id) > 0 && e.at !== 'top' && !fitsAt(state.vehicle, state.bag, e.id, e.at));
  if (misplaced() || state.bag.filter(e => e.at === 'top').length > 1) {
    let plan = api.repackFor(state.vehicle);
    while (!plan && state.bag.length) {
      const boxed = state.bag.filter(e => sizeOf(e.id) > 0), tops = boxed.filter(e => e.at === 'top'), goes = (tops.length > 1 ? tops : boxed).pop() || state.bag[state.bag.length - 1];
      state.bag.splice(state.bag.indexOf(goes), 1);
      plan = api.repackFor(state.vehicle);
    }
    for (const t of plan || []) state.bag.find(e => e.id === t.id).at = t.at;
    api.save();
  }
  return api;
})();
