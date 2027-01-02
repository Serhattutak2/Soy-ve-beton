require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const M = JSON.parse(fs.readFileSync('/tmp/vb/matches.json'));
const S = C.DEFAULT_SETTINGS; const rows = [];
M.forEach((m, mi) => {
  const fin = { setsH: 0, setsA: 0, sets: m.sets.map(s => s[s.length - 1]), finished: true };
  for (const s of fin.sets) s[0] > s[1] ? fin.setsH++ : fin.setsA++;
  let sh = 0, sa = 0;
  for (let si = 0; si < m.sets.length; si++) {
    const done = fin.sets.slice(0, si);
    for (const at of [0, 10, 20, 30, 40]) {
      const pts = m.sets[si]; let cur = [0, 0];
      if (at > 0) { const p = pts.find(x => x[0] + x[1] === at); if (!p || p === pts[pts.length - 1]) continue; cur = p; }
      const d = { home: 'H', away: 'A', setsH: sh, setsA: sa, sets: done, cur, finished: false };
      const r = C.analyzeVolleyball(d, { S, n: 3000, rng: C.mulberry32(mi * 1000 + si * 50 + at) });
      for (const mk of r.markets) {
        const res = C.settle('voleybol', mk.spec, fin); if (res !== 'won' && res !== 'lost') continue;
        rows.push({ mi, set: si + 1, at, cat: mk.cat, label: mk.label, p: mk.p, y: res === 'won' ? 1 : 0, st: `${sh}-${sa}` });
      }
    }
    fin.sets[si][0] > fin.sets[si][1] ? sh++ : sa++;
  }
});
const pct = x => (100 * x).toFixed(1), sum = rs => rs.length ? `${String(rs.length).padStart(5)} | tuttu %${pct(rs.reduce((s, r) => s + r.y, 0) / rs.length)} | model %${pct(rs.reduce((s, r) => s + r.p, 0) / rs.length)}` : '0';
console.log('maç', M.length, 'aday', rows.length, '\nKalibrasyon:');
for (let b = 5; b < 10; b++) console.log(`%${b * 10}-${b * 10 + 10}`, sum(rows.filter(r => r.p >= b / 10 && r.p < (b + 1) / 10)));
const sel = rows.filter(r => r.p >= 0.74 && r.p <= 0.823);
console.log('\n%74-82 seçim:', sum(sel));
const cats = [...new Set(rows.map(r => r.cat))];
for (const c of cats) console.log('  ', c.padEnd(22), sum(sel.filter(r => r.cat === c)));
for (const st of ['0-0', '1-0', '0-1', '1-1', '2-0', '0-2', '2-1', '1-2', '2-2']) { const x = sel.filter(r => r.st === st); if (x.length) console.log('   set durumu', st, sum(x)); }
for (const at of [0, 10, 20, 30, 40]) console.log('   set içi sayı', at, sum(sel.filter(r => r.at === at)));
fs.writeFileSync('/tmp/vb/rows.json', JSON.stringify(rows));
