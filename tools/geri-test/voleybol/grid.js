require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const M = JSON.parse(fs.readFileSync('/tmp/vb/matches.json'));
function run(sd, half) {
  const S = JSON.parse(JSON.stringify(C.DEFAULT_SETTINGS)); S.volleyball.priorSd = sd; let ll = 0, n = 0, sel = 0, hit = 0, sp = 0;
  M.forEach((m, mi) => { if (mi % 2 !== half) return;
    const fin = { setsH: 0, setsA: 0, sets: m.sets.map(s => s[s.length - 1]), finished: true }; for (const s of fin.sets) s[0] > s[1] ? fin.setsH++ : fin.setsA++;
    let sh = 0, sa = 0;
    for (let si = 0; si < m.sets.length; si++) { const done = fin.sets.slice(0, si);
      for (const at of [0, 20, 40]) { const pts = m.sets[si]; let cur = [0, 0]; if (at) { const p = pts.find(x => x[0] + x[1] === at); if (!p || p === pts[pts.length - 1]) continue; cur = p; }
        const r = C.analyzeVolleyball({ home: 'H', away: 'A', setsH: sh, setsA: sa, sets: done, cur, finished: false }, { S, n: 2000, rng: C.mulberry32(mi * 1000 + si * 50 + at) });
        for (const mk of r.markets) { const res = C.settle('voleybol', mk.spec, fin); if (res !== 'won' && res !== 'lost') continue; const y = res === 'won' ? 1 : 0, q = Math.min(0.995, Math.max(0.005, mk.p)); ll -= y ? Math.log(q) : Math.log(1 - q); n++; if (mk.p >= 0.74 && mk.p <= 0.823) { sel++; hit += y; sp += mk.p; } } } fin.sets[si][0] > fin.sets[si][1] ? sh++ : sa++; } });
  return `sd ${sd} yarı ${half}: logloss ${(ll / n).toFixed(4)} | %74-82: ${sel} tahmin, tuttu %${(100 * hit / sel).toFixed(1)} model %${(100 * sp / sel).toFixed(1)}`;
}
for (const sd of [0.24, 0.32, 0.40, 0.50]) console.log(run(sd, 0), '||', run(sd, 1));
