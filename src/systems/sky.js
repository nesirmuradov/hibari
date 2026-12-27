/* The time of day and the weather. A day is five minutes of daylight and two of night, and every seventh day it rains on everybody. It's all
   counted in seconds since the first morning, which is remembered with everything else. The lengths are in content.js. */
'use strict';
CP.Sky = (() => {
  const T = CONTENT.tuning.sky, DAY = T.day, CYCLE = T.day + T.night, state = CP.Post.state, { clamp, smooth, lerp } = CP;
  const WHITE = [255, 255, 255], NIGHT = [84, 96, 160], DAWN = [232, 176, 156], OVERCAST = [.68, .72, .84];
  // how the light goes through a day: [seconds into it, colour]. In between, it's somewhere between the two
  const LIGHT = [[0, DAWN], [18, WHITE], [DAY - 36, WHITE], [DAY - 14, [255, 206, 150]], [DAY, [236, 150, 128]], [DAY + 16, [116, 106, 168]], [DAY + 30, NIGHT], [CYCLE - 22, NIGHT], [CYCLE - 8, [150, 122, 168]], [CYCLE, DAWN]];
  const into = () => state.clock % CYCLE, day = () => Math.floor(state.clock / CYCLE) + 1;
  const raining = () => day() % T.rainEvery === 0;
  let wet = raining() ? 1 : 0;
  const light = [255, 255, 255];
  const api = {
    DAY, CYCLE, into, day, raining,
    wet: () => wet,
    night: () => into() >= DAY,
    update(dt) {
      // a card or a big moment stops the clock, the same as it stops Biscuit
      // and the sun waits, on the way home
      // (a scene with no card up is a big moment too: the festival's night doesn't run on into dawn, 0.277v)
      if (!CP.Input.held && !CP.Post.carrying('z1') && !(CP.world && CP.world.story && CP.world.story.moment)) state.clock += dt;
      wet = clamp(wet + (raining() ? dt : -dt) / T.rainFade, 0, 1);
    },
    // the colour of the light right now, with the clouds in it. Shared, so don't keep it
    ambient() {
      const t = into();
      let k = 0;
      while (k < LIGHT.length - 2 && t >= LIGHT[k + 1][0]) k++;
      const [t0, a] = LIGHT[k], [t1, b] = LIGHT[k + 1], f = (t - t0) / (t1 - t0);
      for (let n = 0; n < 3; n++) light[n] = lerp(a[n], b[n], f) * lerp(1, OVERCAST[n], wet);
      return light;
    },
    // how far on the windows are: as the sun goes down, off again at dawn, and on through a rainy day too
    lights() {
      const t = into(), on = smooth(clamp((t - (DAY - 12)) / 24, 0, 1)) * (1 - smooth(clamp((t - (CYCLE - 14)) / 14, 0, 1)));
      return Math.max(on, wet * .8);
    },
    // how much sun there is to throw a shadow
    sun: () => (1 - smooth(clamp((into() - (DAY - 12)) / 24, 0, 1)) * (1 - smooth(clamp((into() - (CYCLE - 14)) / 14, 0, 1)))) * (1 - wet * .6),
    // the time on the clock. Daylight runs from morning to evening, and night takes the rest of the twenty-four hours
    time() {
      const t = into(), hours = t < DAY ? T.morning + t / DAY * (T.evening - T.morning) : T.evening + (t - DAY) / T.night * (24 - T.evening + T.morning), h = Math.floor(hours) % 24, m = Math.floor((hours % 1) * 6) * 10;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    },
    // the evening of the ride home, just as the lights come on. Never a rainy one
    toEvening() {
      let c = Math.floor(state.clock / CYCLE) + 1;
      if ((c + 1) % T.rainEvery === 0) c++;
      state.clock = c * CYCLE + DAY + 5;
      wet = 0;
    },
    // and the night of the festival, unless it's a dry night already
    toNight() {
      // (a night with under 30 seconds left isn't one: the festival would end at dawn. It goes back to the same night's start)
      if (into() >= DAY + 40 && into() < CYCLE - 30 && !raining()) return;
      let c = Math.floor(state.clock / CYCLE);
      if ((c + 1) % T.rainEvery === 0) c++;
      state.clock = c * CYCLE + DAY + 40;
      wet = 0;
    },
    // for testing: straight to the end of this day's daylight, and to the next rainy morning
    toDusk() { state.clock = Math.floor(state.clock / CYCLE) * CYCLE + (into() < DAY - 6 ? DAY - 6 : CYCLE + DAY - 6); },
    toRain() { const d = day(), next = d + T.rainEvery - d % T.rainEvery; state.clock = (next - 1) * CYCLE + 20; },
  };
  return api;
})();
