require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const R = JSON.parse(fs.readFileSync('/tmp/bt/replay.json')).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
const MARGIN = 1.06, bookOdds = p => p ? Math.max(1.01, 1 / (p * MARGIN)) : null;
function runVersion(ver) { // ver: 'old' | 'new' | 'learn'
  const track = []; const picks = []; let pendingRows = []; let lastDate = null;
  let stratPerf = {};
  for (const M of R) {
    if (ver === 'learn' && M.date !== lastDate) { track.push(...pendingRows); pendingRows = []; stratPerf = C.stratStats(track); lastDate = M.date; }
    const seen = new Set(), waiting = {};
    for (let i = 0; i < M.pts.length; i++) {
      const pt = M.pts[i];
      let cand = (ver === 'old' ? pt.candO : pt.candN).map(x => ({ ...x }));
      if (ver !== 'old') {
        cand = cand.filter(x => !(ver === 'learn' && C.stratAdj(stratPerf, x.strat).block));
        for (const x of cand) x.score = x.g + (ver === 'learn' ? C.stratAdj(stratPerf, x.strat).bonus : 0) + (x.momA ? 5 : 0);
        cand.sort((a, b) => b.score - a.score);
      } else cand.sort((a, b) => b.g - a.g);
      const shown = [], perCat = {};
      for (const x of cand) { if (shown.length >= 2) break; if (perCat[x.cat]) continue; perCat[x.cat] = 1; shown.push(x); }
      for (const x of shown) {
        if (seen.has(x.id)) continue; seen.add(x.id);
        const entry = (1 / x.p) * 1.07, bo = bookOdds(pt.book[x.id]);
        const row = { match: `${M.home} - ${M.away}`, date: M.date, L: M.L, at: pt.at, score: `${pt.sh}-${pt.sa}`, label: x.label, cat: x.cat, strat: x.strat || x.cat, p: x.p, g: x.g, momA: !!x.momA, res: x.res, bookO: bo, entry, played: null, playOdds: null, playAt: null };
        picks.push(row); pendingRows.push({ strat: row.strat, p: x.p, result: x.res, oddsAt: bo });
        if (bo && bo >= entry) { row.played = true; row.playOdds = bo; row.playAt = pt.at; } else waiting[x.id] = row;
      }
      // giriş oranını bekleyen tahminler: oran yükseldiyse (ve market hâlâ açıksa) gir
      for (const [id, row] of Object.entries(waiting)) {
        if (row.playAt === pt.at) continue;
        const pb = pt.book[id]; if (pb == null || pb <= 0.02 || pb >= 0.985) continue;
        const bo = bookOdds(pb); if (bo >= row.entry && bo <= 4) { row.played = true; row.playOdds = bo; row.playAt = pt.at; delete waiting[id]; }
      }
    }
  }
  return picks;
}
const pct = x => (x * 100).toFixed(1) + '%';
function summary(rows) {
  const s = rows.filter(r => r.res === 'won' || r.res === 'lost');
  const w = s.filter(r => r.res === 'won').length;
  const pl = s.filter(r => r.played); const pnl = pl.reduce((a, r) => a + (r.res === 'won' ? r.playOdds - 1 : -1), 0);
  const avgO = pl.length ? pl.reduce((a, r) => a + r.playOdds, 0) / pl.length : 0;
  return { n: s.length, hit: s.length ? w / s.length : 0, avgP: s.length ? s.reduce((a, r) => a + r.p, 0) / s.length : 0, played: pl.length, playHit: pl.length ? pl.filter(r => r.res === 'won').length / pl.length : 0, avgO, roi: pl.length ? pnl / pl.length : 0, pnl };
}
const res = {};
for (const v of ['old', 'new', 'learn']) res[v] = runVersion(v);
const out = { versions: {}, byCat: {}, byStrat: {}, byMin: {}, calib: [], goalSoon: {}, sample: [] };
for (const v of ['old', 'new', 'learn']) out.versions[v] = summary(res[v]);
// v2.8 + öğrenme kırılımları
const L = res.learn;
const group = (rows, f) => { const g = {}; for (const r of rows) (g[f(r)] = g[f(r)] || []).push(r); return Object.fromEntries(Object.entries(g).map(([k, v]) => [k, summary(v)]).sort((a, b) => b[1].n - a[1].n)); };
out.byCat = group(L, r => r.cat); out.byStrat = group(L, r => r.strat);
out.byMin = group(L, r => r.at === 'HT' ? 'Devre arası' : r.at <= 30 ? '15-30' : r.at <= 40 ? '35-40' : r.at <= 65 ? '50-65' : r.at <= 75 ? '70-75' : '80-85');
out.byLeague = group(L, r => r.L);
out.momA = { baski: summary(L.filter(r => r.momA)), normal: summary(L.filter(r => !r.momA)) };
out.byG = group(L, r => r.g >= 76 ? '76+' : r.g >= 73 ? '73-75' : '70-72');
out.oldByCat = group(res.old, r => r.cat);
// tüm marketlerde kalibrasyon (model % vs gerçekleşen)
const bins = Array.from({ length: 10 }, () => ({ n: 0, p: 0, y: 0 }));
let gsY = 0, gsN = 0, ngY = 0, ngN = 0, p10gs = 0, p10ng = 0;
for (const M of R) for (const pt of M.pts) {
  for (const [, p, y] of pt.all) { const b = bins[Math.min(9, Math.floor(p * 10))]; b.n++; b.p += p; b.y += y; }
  if (pt.at === 'HT' || pt.at > 80) continue;
  if (pt.mom && pt.mom.gs) { gsN++; gsY += pt.goalNext10; p10gs += pt.p10; } else { ngN++; ngY += pt.goalNext10; p10ng += pt.p10; }
}
out.calib = bins.map((b, i) => ({ aralik: `%${i * 10}-${i * 10 + 10}`, n: b.n, model: b.n ? b.p / b.n : null, gercek: b.n ? b.y / b.n : null }));
out.goalSoon = { golYakinAnlari: gsN, gercek10dkGol: gsY / gsN, modelP10: p10gs / gsN, digerAnlar: ngN, digerGercek: ngY / ngN, digerModel: p10ng / ngN };
out.sample = L.filter(r => r.date === '2016-04-09').slice(0, 40);
fs.writeFileSync('/tmp/bt/eval.json', JSON.stringify(out, null, 1));
const fmt = s => `${s.n} tahmin, tuttu ${pct(s.hit)} (model ${pct(s.avgP)}) | oynanan ${s.played} isabet ${pct(s.playHit)} ort.oran ${s.avgO.toFixed(2)} ROI ${pct(s.roi)}`;
for (const v of ['old', 'new', 'learn']) console.log(v.padEnd(6), fmt(out.versions[v]));
console.log('\n-- market (v2.8+öğrenme)'); for (const [k, s] of Object.entries(out.byCat)) console.log(k.padEnd(20), fmt(s));
console.log('\n-- strateji'); for (const [k, s] of Object.entries(out.byStrat)) console.log(k.padEnd(26), fmt(s));
console.log('\n-- dakika'); for (const [k, s] of Object.entries(out.byMin)) console.log(k.padEnd(12), fmt(s));
console.log('\n-- lig'); for (const [k, s] of Object.entries(out.byLeague)) console.log(k.padEnd(6), fmt(s));
console.log('\n-- güven'); for (const [k, s] of Object.entries(out.byG)) console.log(k.padEnd(6), fmt(s));
console.log('\n-- baskı uyumlu', fmt(out.momA.baski), '\n-- diğer', fmt(out.momA.normal));
console.log('\n-- eski sürüm market'); for (const [k, s] of Object.entries(out.oldByCat)) console.log(k.padEnd(20), fmt(s));
console.log('\n-- kalibrasyon'); for (const b of out.calib) console.log(b.aralik.padEnd(9), b.n, b.model && pct(b.model), b.gercek && pct(b.gercek));
console.log('\n-- gol yakın', JSON.stringify(out.goalSoon));
