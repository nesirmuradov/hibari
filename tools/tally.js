/* Writes down every delivery while a robot plays, for tuning pay and the speed stamp: when it was, how much was aboard, how long the ride took
   against what it was allowed, which stamps it earned and what it paid. Load it after tools/robot.js, on a new game:
     (0, eval)(await (await fetch('tools/tally.js')).text());
     const tally = CP.Tally.start(); await CP.Robot.play(); tally.sum()
   sum() gives the totals, what each quarter of the game earned, and the speed stamps lost by how much was aboard. */
'use strict';
CP.Tally = {
  start() {
    const post = CP.Post, real = post.deliver, rows = [];
    let earned = 0;
    post.deliver = id => {
      const e = post.state.bag.find(q => q.id === id), aboard = post.state.bag.length, time = e.time, allowed = e.swift, r = real(id);
      earned += r.coins;
      rows.push({ id, n: rows.length + 1, t: Math.round(CP.Robot.t || post.state.time), aboard, time: +time.toFixed(1), allowed: +allowed.toFixed(1), swift: r.swift, care: r.care, coins: r.coins, earned, inHand: post.state.coins, on: post.state.vehicle });
      return r;
    };
    return {
      rows,
      stop() { post.deliver = real; },
      sum() {
        const n = rows.length, last = rows[n - 1] || { t: 0, earned: 0 }, quarter = (from, to, by) => rows.filter(r => r[by] > from && r[by] <= to).reduce((sum, r) => sum + r.coins, 0);
        const byAboard = {};
        for (const r of rows) { const k = r.aboard > 3 ? '4+' : String(r.aboard), q = byAboard[k] || (byAboard[k] = { jobs: 0, lost: 0 }); q.jobs++; if (!r.swift) q.lost++; }
        return {
          jobs: n, seconds: last.t, earned: last.earned, perJob: +(last.earned / (n || 1)).toFixed(1),
          swiftLost: rows.filter(r => !r.swift).length, careLost: rows.filter(r => !r.care).length,
          // coins earned in each quarter of the jobs, and in each quarter of the time
          byJobs: [0, 1, 2, 3].map(k => quarter(n * k / 4, n * (k + 1) / 4, 'n')),
          byTime: [0, 1, 2, 3].map(k => quarter(last.t * k / 4, last.t * (k + 1) / 4, 't')),
          // the speed stamps lost, by how many things were aboard when it was handed over
          byAboard,
          // how many jobs in, and when, the coins earned so far first passed each of these
          reached: [80, 200, 400, 800, 1200, 1600, 2000, 2400].map(c => { const r = rows.find(q => q.earned >= c); return r ? `${c}: job ${r.n}, ${r.t}s` : `${c}: never`; }),
          lost: rows.filter(r => !r.swift).map(r => `${r.id} (${r.aboard} aboard, ${r.time}s of ${r.allowed}s)`),
        };
      },
    };
  },
};
