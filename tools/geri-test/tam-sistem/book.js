// Simülasyon için "Nesine" oranları: maç öncesi güç + skor + dakika + korner/kart sayısını bilen basit bahis sitesi modeli
require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const src = fs.readFileSync('/tmp/bt/scripts/worker.js', 'utf8'); const statsAt = eval('(' + src.match(/function statsAt[\s\S]*?\n}\n/)[0] + ')');
const ms = JSON.parse(fs.readFileSync('/tmp/bt/matches.json')); const tune = new Set(ms.filter((_, i) => i % 3 === 0).map(m => m.id));
const pool = ms.filter(m => !tune.has(m.id)); const [A, B] = [+process.argv[2], +process.argv[3]];
const CR = { E0: 'Futbol > İngiltere > Premier League', D1: 'Futbol > Almanya > Bundesliga', I1: 'Futbol > İtalya > Serie A', F1: 'Futbol > Fransa > Ligue 1', SP1: 'Futbol > İspanya > LaLiga' };
const DEC = [15, 20, 25, 30, 35, 40, 'HT', 50, 55, 60, 65, 70, 75, 80, 85];
const out = {};
const S = JSON.parse(JSON.stringify(C.DEFAULT_SETTINGS)); S.allowCornersCards = true; S.momentum = false;
for (const m of pool.slice(A, B)) {
  out[m.id] = {};
  const p1x2 = C.devigN(m.o1x2), pT = C.totalFromOver(C.devigN(m.ou)[0], 2.5);
  for (const at of DEC) {
    const per = at === 'HT' ? 'HT' : at <= 45 ? '1H' : '2H', mm = at === 'HT' ? 45 : at;
    const { st, sh, sa } = statsAt(m.E, per, mm);
    const d = { period: per, minute: mm, sh, sa, home: 'H', away: 'A', stats: { corners: st.corners, yellow: st.yellow, red: st.red }, crumb: CR[m.L] };
    const r = C.analyzeFootball(d, { S, prior1x2: p1x2, priorTotal: pT, n: 4000, rng: C.mulberry32(m.id + 77 + String(at).length * 13 + (+mm)) });
    const P = Object.fromEntries(r.markets.map(x => [x.id, x.p]));
    out[m.id][at] = P;
  }
}
fs.writeFileSync(`/tmp/e2e2/book_${A}.json`, JSON.stringify(out));
console.log('tamam', Object.keys(out).length);
