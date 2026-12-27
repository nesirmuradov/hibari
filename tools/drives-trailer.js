// The ten drives for the trailer (prompt 105), for tools/drives.js
window.CL = {
  c01: { id: 'c01', name: 'biscuit_autumn_village_morning', sec: 8, veh: 'biscuit', via: ['R1e', 'l1', 'l2', 'l3', 'l4'], from: 0, lane: 10, room: 14, speed: 8, clock: 70, view: 270, cam: { yaw: -.05, turn: .5, at: [.42, .6] } },
  c02: { id: 'c02', name: 'kei_sports_car_sea_highway', sec: 8, veh: 'keisports', via: ['hw1', 'hw13'], from: 62, lane: 12, room: 12, seed: 8, speed: 12.5, clock: 120, view: 270, cam: { yaw: .15, turn: -.45, at: [.4, .58] } },
  c03: { id: 'c03', name: 'post_scooter_sakura_isle', sec: 8, veh: 'postscoot', via: ['bl4', 'bl0', 'bl1', 'bl2', 'bl3'], from: 1, lane: 6, speed: 4.9, clock: 60, view: 270, cam: { yaw: .2, turn: .55 } },
  c04: { id: 'c04', name: 'convertible_city_tower_day', sec: 8, veh: 'convertible', via: ['cW', 'b1', 'C1w', 'C1e', 'b1e', 'b2'], from: 36, lane: 10, speed: 6.6, clock: 110, view: 270, cam: { follow: true, yaw: 0, at: [.5, .7] } },
  c05: { id: 'c05', name: 'cafe_racer_city_night', sec: 8, veh: 'cafe', via: ['C1w', 'C1s', 'ms1', 'C2n', 'C2e', 'h4'], from: 28, lane: 10, speed: 5.4, clock: 333, view: 270, cam: { yaw: 3.0, turn: .5, at: [.5, .64] } },
  c06: { id: 'c06', name: 'hatchback_city_rain', sec: 8, veh: 'hatch', via: ['h1', 'h2', 'h3', 'h3c', 'C2w'], from: 24, lane: 12, room: 14, speed: 6.8, clock: 110, rain: true, view: 270, cam: { yaw: .45, turn: .4, at: [.42, .6] } },
  c07: { id: 'c07', name: 'rally_car_snowy_evening', sec: 8, veh: 'rally', via: ['sn1', 'sn2', 'sn3', 'sn4', 'sn5', 'sn6', 'sn7'], from: 12, lane: 12, speed: 7.6, clock: 311, snow: 1, view: 270, cam: { yaw: .2, turn: -.35, at: [.42, .62] } },
  c08: { id: 'c08', name: 'sidecar_island_bridges_golden_hour', sec: 8, veh: 'sidecar', via: ['dd', 'ee0', 'ff0', 'ff1'], from: 3, lane: 5, speed: 5.8, clock: 279, view: 270, cam: { yaw: -.2, turn: .3, at: [.45, .58] } },
  c09: { id: 'c09', name: 'tuk_tuk_tea_hills', sec: 8, veh: 'tuktuk', via: ['dr3', 'dt1', 'ch0', 'dt2', 'dr10'], from: 1, lane: 5, speed: 4.5, clock: 40, view: 270, cam: { yaw: .3, turn: -.6, at: [.5, .55] } },
  c10: { id: 'c10', name: 'kei_truck_lighthouse_dusk', sec: 8, veh: 'keitruck', via: ['L1e', 'lh1', 'lh2', 'lh3', 'lh4'], from: 12, lane: 5, speed: 4.6, clock: 300, view: 270, cam: { yaw: .1, turn: .3, at: [.56, .7] } },
};
window.tellAll = async (ids = Object.keys(CL), ts = [0, .2, .4, .6, .8, 1]) => {
  const out = {};
  for (const id of ids) { const c = CL[id], r = Drives.check(c); if (ts) await Drives.look(c, ts); out[id] = [r.went + '/' + r.road, r.over ? 'OVER' : '', 'later ' + r.later, 'taken ' + r.taken, 'seen ' + r.carsSeen, 'solid ' + r.solid, 'folk ' + r.folk, 'x ' + r.crossing, r.speed, 'turn ' + r.turn].join(' '); }
  return JSON.stringify(out, null, 1);
};
