/* What finishing the game opens up, remembered between plays: the choice of camera when you play again and, if you found every
   collectible, free riding. And two switches: the arcade feel's test (prompt 44) and the recorded music (prompt 61), and how loud the sound and
   the music are, from 0 to 1 in tenths (prompt 80). Nothing else reads the browser's storage, and the game plays fine without it. */
'use strict';
CP.Unlocks = (() => {
  const KEY = 'delivery-artist.unlocks.2', fresh = () => ({ finished: false, everything: false, camera: CONTENT.tuning.camera, freeRide: false, arcade: true, arcadeChosen: false, recorded: true, soundLevel: 1, musicLevel: 1 }), state = fresh();
  // only what's the kind of thing it should be (the audit of 10 November, 1.4)
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved && typeof saved === 'object') for (const k of Object.keys(state)) if (typeof saved[k] === typeof state[k]) state[k] = saved[k]; } catch { /* starts fresh */ }
  // the arcade feel is the usual ride since 0.279v. Anyone who never chose gets it, whatever was kept before (it used to be a test, off
  // unless switched on); whoever has pressed V since keeps what they picked
  if (!state.arcadeChosen) state.arcade = true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* it just won't be remembered */ } };
  return {
    state,
    // the game's end calls this. everything: every collectible was found
    // with every collectible, free ride is on straight away, so it's there as soon as you keep riding
    finish(everything) {
      state.finished = true;
      if (everything && !state.everything) state.freeRide = true;
      state.everything = state.everything || everything;
      save();
    },
    choose(camera, freeRide) {
      state.camera = camera;
      state.freeRide = freeRide && state.everything;
      save();
    },
    // the arcade feel's test switch: kept in this browser, not in the game's save
    setArcade(on) {
      state.arcade = !!on;
      state.arcadeChosen = true;
      save();
    },
    // recorded music or the code-made music, kept in this browser too
    setRecorded(on) {
      state.recorded = !!on;
      save();
    },
    // how loud the sound (everything but the music) or the music is: 0 to 1, in tenths
    setLevel(which, v) {
      state[which] = Math.round(Math.min(1, Math.max(0, v)) * 10) / 10;
      save();
      CP.Audio.setLevels(state.soundLevel, state.musicLevel);
    },
    forget() {
      Object.assign(state, fresh(), { arcade: state.arcade, arcadeChosen: state.arcadeChosen, recorded: state.recorded, soundLevel: state.soundLevel, musicLevel: state.musicLevel });
      save();
    },
    // what a saved file says finishing opened up, for the next time the game loads
    restore(saved) {
      try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch { return false; }
    },
  };
})();
