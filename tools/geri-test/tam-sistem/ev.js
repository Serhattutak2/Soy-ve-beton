require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const src = fs.readFileSync('/tmp/bt/scripts/worker.js', 'utf8'); const statsAt = eval('(' + src.match(/function statsAt[\s\S]*?\n}\n/)[0] + ')');
const byId = {}; for (const f of fs.readdirSync('/tmp/bt/sb/c')) { } 
const M = Object.fromEntries(JSON.parse(fs.readFileSync('/tmp/bt/matches.json')).map(m => ['M' + String(m.id).slice(-7).padStart(7, '0'), m]));
let T = [], autoOk = 0, autoN = 0, matches = new Set(), scans = 0, shown = 0;
for (const f of fs.readdirSync('/tmp/e2e2').filter(f => /^out_\d+\.json$/.test(f))) {
  const d = JSON.parse(fs.readFileSync('/tmp/e2e2/' + f)); T.push(...d.track); d.matches.forEach(x => matches.add(x)); scans += d.log.length; shown += d.log.reduce((s, l) => s + (l.found || 0), 0);
}
const fin = {}; const rows = [];
for (const t of T) {
  const id = t.matchKey.slice(3), m = M[id]; if (!m) continue;
  if (!fin[id]) { const { st, sh, sa } = statsAt(m.E, '2H', 999); fin[id] = { h: sh, a: sa, corners: st.corners[0] + st.corners[1], cards: st.yellow[0] + st.yellow[1] + st.red[0] + st.red[1], finished: true }; }
  const r = C.settleFootball(t.spec, fin[id]); if (r !== 'won' && r !== 'lost') continue;
  if (t.result) { autoN++; if (t.result === r) autoOk++; }
  const mm = /^(\d+)'/.exec(t.at); const min = /Devre/.test(t.at) ? 45 : mm ? +mm[1] : null;
  rows.push({ id, y: r === 'won' ? 1 : 0, p: t.p, cat: t.cat, strat: t.strat, min, ts: t.ts, label: t.label, at: t.at, match: t.match });
}
const S = (rs) => rs.length ? `${String(rs.length).padStart(5)} tahmin  tuttu %${(100 * rs.reduce((s, r) => s + r.y, 0) / rs.length).toFixed(1)}  (model %${(100 * rs.reduce((s, r) => s + r.p, 0) / rs.length).toFixed(1)})` : '    0';
function ci(rs) { const g = {}; for (const r of rs) (g[r.id] = g[r.id] || []).push(r.y); const G = Object.values(g); let v = []; let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let b = 0; b < 1500; b++) { let a = 0, n = 0; for (let i = 0; i < G.length; i++) { const x = G[Math.floor(rnd() * G.length)]; a += x.reduce((s, y) => s + y, 0); n += x.length; } v.push(a / n); } v.sort((a, b) => a - b); return `%95 aralık %${(100 * v[37]).toFixed(1)}–%${(100 * v[1462]).toFixed(1)}`; }
console.log(`Maç ${matches.size}, tarama ${scans}, listede görünen toplam satır ${shown}`);
console.log('TÜM tahminler (ilk çıktığı an)', S(rows), ci(rows));
const el = rows.filter(r => r.p >= 0.78); console.log('  ELİT (%78+)         ', S(el), ci(el));
const nel = rows.filter(r => r.p < 0.78); console.log('  %74–78              ', S(nel));
console.log(`  maç başına ortalama tahmin: ${(rows.length / matches.size).toFixed(1)}`);
const first = {}; for (const r of rows.sort((a, b) => a.ts - b.ts)) if (!first[r.id]) first[r.id] = r; const F = Object.values(first);
console.log('Maç başına sadece İLK tahmin', S(F), ci(F));
const firstE = {}; for (const r of rows) if (r.p >= 0.78 && !firstE[r.id]) firstE[r.id] = r; const FE = Object.values(firstE);
console.log('Maç başına sadece ilk ELİT  ', S(FE), ci(FE));
console.log('\nMarket:'); const g = {}; for (const r of rows) (g[r.cat] = g[r.cat] || []).push(r); for (const [k, v] of Object.entries(g).sort((a, b) => b[1].length - a[1].length)) console.log('  ', k.padEnd(12), S(v));
console.log('Dakika:'); for (const [a, b] of [[15, 30], [35, 45], [50, 65], [70, 86]]) console.log(`   ${a}-${b}`.padEnd(15), S(rows.filter(r => r.min >= a && r.min <= b)));
console.log('Kalibrasyon:'); for (const [a, b] of [[0.74, 0.76], [0.76, 0.78], [0.78, 0.80], [0.80, 0.83]]) console.log(`   model %${a * 100}-${b * 100}`, S(rows.filter(r => r.p >= a && r.p < b)));
console.log(`Eklentinin kendi otomatik sonuçlandırması: ${autoN} kayıt, benimle aynı: ${autoOk}`);
fs.writeFileSync('/tmp/e2e2/rows.json', JSON.stringify(rows));
