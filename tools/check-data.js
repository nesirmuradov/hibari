/* Checks that everything in the game's data points at something that exists, in a second, with no browser:
     node tools/check-data.js
   Every job's parcel, people and earlier jobs; that every job can open in some order; every vehicle's job; every person, place, station,
   port, torii, camera and lost page having both a spot on the plan and its words; and every hint the code asks for. It prints what's
   wrong and ends with an error if anything is, so it can be run before every version (the audit of 10 November, section 7). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['assets/plan.js', 'content.js']) vm.runInContext(read(f), ctx, { filename: f });
const { PLAN, CONTENT } = ctx, W = CONTENT.ui, wrong = [], notes = [], bad = text => wrong.push(text), has = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k);
const jobs = CONTENT.jobs, byId = new Map(jobs.map(j => [j.id, j])), people = CONTENT.people, spots = PLAN.people;

/* ---------- jobs ---------- */
if (byId.size !== jobs.length) bad(`two jobs share an id: ${jobs.map(j => j.id).filter((id, k, all) => all.indexOf(id) !== k).join(', ')}`);
for (const j of jobs) {
  const at = `job ${j.id}`;
  if (!has(CONTENT.parcels, j.parcel)) bad(`${at}: no parcel called "${j.parcel}"`);
  if (!['box', 'blue'].includes(j.source) && !has(people, j.source)) bad(`${at}: it's handed over by "${j.source}", who isn't in people`);
  if (!['box', 'blue'].includes(j.source) && !has(spots, j.source)) bad(`${at}: "${j.source}" has no spot on the plan`);
  if (!has(people, j.to)) bad(`${at}: it goes to "${j.to}", who isn't in people`);
  if (!has(spots, j.to)) bad(`${at}: "${j.to}" has no spot on the plan`);
  for (const n of j.needs || []) if (!byId.has(n)) bad(`${at}: it needs job "${n}", which doesn't exist`);
  if (!Array.isArray(j.needs)) bad(`${at}: no list of the jobs it needs`);
  if (j.until && !byId.has(j.until)) bad(`${at}: it closes after job "${j.until}", which doesn't exist`);
  if (!j.address || typeof j.address !== 'string') bad(`${at}: no address`);
  if (j.kind !== undefined && !['express', 'registered'].includes(j.kind)) bad(`${at}: its kind is "${j.kind}", which isn't express or registered`);
  // favours (0.282v): what each kind of favour has to say about itself
  if (j.side) {
    if (!['clue', 'photo', 'weather', 'transit', 'passenger'].includes(j.favour)) bad(`${at}: a favour of no known kind ("${j.favour}")`);
    if (!Number.isFinite(j.pay)) bad(`${at}: a favour with no pay`);
    if (j.favour === 'photo' && !PLAN.photos.some(q => q.id === j.photo)) bad(`${at}: it wants a picture at camera "${j.photo}", which isn't on the plan`);
    if (j.favour === 'weather' && !['night', 'rain', 'nightOrRain'].includes(j.when)) bad(`${at}: no "when" for its bonus (night, rain or nightOrRain)`);
    if (j.favour === 'transit' && !['train', 'ferry'].includes(j.by)) bad(`${at}: no "by" for its bonus (train or ferry)`);
    for (const key of ['rider', 'says']) if (j[key] !== undefined && !(has(people, j[key]) && has(spots, j[key]))) bad(`${at}: its ${key} is "${j[key]}", who isn't a person with a spot`);
  } else if (j.favour !== undefined || j.rider !== undefined) bad(`${at}: it has a favour's fields but isn't marked side`);
  if (!j.from) bad(`${at}: nobody it's from`);
  // a spoken line is its words, or { text, expr, emote, choices } (0.278v); what's read in a letter is always plain words
  const spoken = line => (typeof line === 'string' && !!line.trim()) || (line && typeof line === 'object' && typeof line.text === 'string' && !!line.text.trim() && (!line.choices || (Array.isArray(line.choices) && line.choices.length === 2 && line.choices.every(c => c && typeof c.label === 'string' && c.label.trim() && c.reply))));
  for (const key of ['give', 'thanks', 'hurt', 'read']) if (j[key] !== undefined && !(Array.isArray(j[key]) && j[key].every(line => (key === 'read' ? typeof line === 'string' && line.trim() : spoken(line))))) bad(`${at}: its "${key}" isn't a list of lines`);
  if (!['box', 'blue'].includes(j.source) && !j.give) notes.push(`${at}: ${j.source} hands it over without a word`);
  if (!j.thanks && !j.stops) notes.push(`${at}: nobody says thank you`);
}
// every job can open: there's an order in which each one's needs are done before it
{
  const done = new Set();
  for (let again = true; again;) { again = false; for (const j of jobs) if (!done.has(j.id) && (j.needs || []).every(n => done.has(n))) { done.add(j.id); again = true; } }
  for (const j of jobs) if (!done.has(j.id)) bad(`job ${j.id}: it can never open, because what it needs goes round in a circle or doesn't exist`);
}
/* ---------- Island works (0.283v) ---------- */
for (const u of CONTENT.upgrades || []) {
  if (!u.name || !u.note || !Number.isFinite(u.price) || !['rack', 'kit'].includes(u.kind)) bad(`upgrade ${u.id}: it's missing its name, its note, its price or its kind`);
  if (u.after && !byId.has(u.after)) bad(`upgrade ${u.id}: it comes after job "${u.after}", which doesn't exist`);
  if (u.kind === 'rack' && !(PLAN.racks || []).some(r => r.id === u.id)) bad(`upgrade ${u.id}: a rack with no place on the plan`);
  if (byId.has(u.id)) bad(`upgrade ${u.id}: a job has the same name`);
}
/* ---------- vehicles, paint, and what else waits on a job ---------- */
for (const v of CONTENT.garage.vehicles) {
  for (const key of ['after', 'gift']) if (typeof v[key] === 'string' && !byId.has(v[key])) bad(`vehicle ${v.id}: it comes after job "${v[key]}", which doesn't exist`);
  if (!has(CONTENT.garage.classes, v.kind)) bad(`vehicle ${v.id}: no class of vehicle called "${v.kind}"`);
  if (!v.name || !v.good || !v.bad || !(v.from || v.own)) bad(`vehicle ${v.id}: it's missing its name, what it's good and bad at, or whose it was`);
}
for (const kind of ['mopeds', 'helmets']) for (const c of CONTENT.garage[kind]) if (c.after && !byId.has(c.after)) bad(`${kind} colour ${c.id}: it comes after job "${c.after}", which doesn't exist`);
for (const [id, p] of Object.entries(people)) {
  // a thing that post goes to, like the scarecrow or the stone fox, has no name
  if (!p.name && !(spots[id] && spots[id].thing)) bad(`person ${id}: no name`);
  for (const after of Object.keys(p.after || {})) if (!byId.has(after)) bad(`person ${id}: has lines for after job "${after}", which doesn't exist`);
  if (!has(spots, id)) notes.push(`person ${id}: has words but no spot on the plan`);
}
for (const [id, p] of Object.entries(spots)) {
  if (!has(people, id)) bad(`${id} stands on the plan but isn't in people, so has no name or words`);
  if (p.sit && !byId.has(p.sit.after)) bad(`${id}: sits down after job "${p.sit.after}", which doesn't exist`);
}
/* ---------- everything on the plan that has a name on the screen ---------- */
const named = (what, ids, names) => { for (const id of ids) if (!has(names, id)) bad(`${what} "${id}" is on the plan but has no name on the screen`); };
named('place', PLAN.places.map(p => p.id), { ...W.places, ...W.signs });
named('station', PLAN.rails.flatMap(r => r.stations.map(s => s.id)), W.rail.stations);
named('port', PLAN.ports.map(p => p.id), W.ferry.ports);
named('torii', PLAN.gates.map(g => g.id), W.gates.names);
named('camera', PLAN.photos.map(q => q.id), W.stickers.names);
named('lost page', PLAN.pages.map(q => q.id), W.pages.words);
for (const s of PLAN.signposts) for (const [, names] of s.ways) for (const n of names) if (!has(W.places, n) && !has(W.signs, n)) bad(`a signpost at ${s.x}, ${s.y} points to "${n}", which has no name on the screen`);
{
  const ids = PLAN.rails.flatMap(r => r.stations.map(s => s.id)), twice = ids.filter((id, k) => ids.indexOf(id) !== k);
  if (twice.length) bad(`two stations share an id: ${twice.join(', ')}`);
}
/* ---------- every hint, note and card the code asks for is written ---------- */
{
  const files = fs.readdirSync(path.join(root, 'src'), { recursive: true }).filter(f => String(f).endsWith('.js')).map(f => 'src/' + f), code = files.map(read).join('\n');
  // a hint is asked for as ui.hints.name or W.hints.name, or as H.name in a file that says H is the hints
  const asked = new Set();
  for (const f of files) {
    const text = read(f), short = /\bH = CONTENT\.ui\.hints\b/.test(text);
    for (const m of text.matchAll(short ? /(?:ui\.hints|W\.hints|\bH)\.([a-zA-Z]+)\b/g : /(?:ui\.hints|W\.hints)\.([a-zA-Z]+)\b/g)) asked.add(m[1]);
  }
  for (const k of asked) if (!has(W.hints, k)) bad(`the code shows the hint "${k}", which isn't written`);
  for (const k of [...code.matchAll(/hintOnce\('([a-zA-Z]+)'\)/g)].map(m => m[1])) if (!/^[a-zA-Z]+$/.test(k)) bad(`an odd hint name: ${k}`);
  for (const k of [...code.matchAll(/CONTENT\.ui\.pilot\.([a-zA-Z]+)/g)].map(m => m[1])) if (!has(W.pilot, k)) bad(`the code says Auto's "${k}", which isn't written`);
  for (const k of [...code.matchAll(/CONTENT\.story\.([a-zA-Z]+)/g)].map(m => m[1])) if (!has(CONTENT.story, k)) bad(`the code plays the story's "${k}", which isn't written`);
  for (const k of [...code.matchAll(/(?:post|Post|CP\.Post)\.(?:did|carrying|open)\('([a-z0-9]+)'\)/g)].map(m => m[1])) if (!byId.has(k)) bad(`the code asks about job "${k}", which doesn't exist`);
}
/* ---------- a few sums ---------- */
const letters = jobs.filter(j => j.parcel === 'letter').length;
console.log(`${jobs.length} jobs (${letters} letters), ${Object.keys(people).length} people, ${CONTENT.garage.vehicles.length} vehicles, ${PLAN.places.length} places, ${PLAN.rails.reduce((n, r) => n + r.stations.length, 0)} stations, ${PLAN.ports.length} ports, ${PLAN.gates.length} torii, ${PLAN.photos.length} cameras, ${PLAN.pages.length} lost pages.`);
if (notes.length && process.argv.includes('--notes')) console.log('\nWorth a look, but not wrong:\n' + notes.map(n => '  ' + n).join('\n'));
if (wrong.length) { console.log(`\n${wrong.length} thing${wrong.length === 1 ? '' : 's'} wrong:\n` + wrong.map(n => '  ' + n).join('\n')); process.exit(1); }
console.log('Nothing points at anything that isn\'t there.');
