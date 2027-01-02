require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const G = JSON.parse(fs.readFileSync('/tmp/bk/odds.json'));
const am = o => o > 0 ? 1 + o / 100 : 1 + 100 / -o;
const rows = []; let used = 0;
for (const g of G) {
  const q = ['1st', '2nd', '3rd', '4th'].map(k => [+g['home_' + k + 'Qtr'], +g['away_' + k + 'Qtr']]);
  const fh = +g.home_final, fa = +g.away_final;
  if (q.flat().some(x => !(x >= 0)) || !(fh > 0) || !(g.close_over_under > 150) || !g.home_close_ml || !g.away_close_ml) continue;
  const ph = C.devigN([am(g.home_close_ml), am(g.away_close_ml)])[0];
  if (!(ph > 0.02 && ph < 0.98)) continue;
  used++;
  const T = g.close_over_under, fin = { total: fh + fa, h: fh, a: fa, finished: true };
  let sh = 0, sa = 0;
  for (let k = 0; k < 3; k++) {
    sh += q[k][0]; sa += q[k][1];
    const t = 12 * (k + 1), rem = 48 - t;
    const d = k === 1 ? { ht: true, sh, sa, crumb: 'Basketbol > ABD > NBA' } : { quarter: k + 2, minuteInQ: 0, sh, sa, crumb: 'Basketbol > ABD > NBA' };
    // sitenin canlı baremi (benzetim): şu anki skor + maç öncesi baremin kalan payı
    const line = Math.round((sh + sa + T * rem / 48) * 2) / 2 + (Number.isInteger(Math.round((sh + sa + T * rem / 48) * 2) / 2) ? 0.5 : 0);
    const r = C.analyzeBasketball(d, { S: C.DEFAULT_SETTINGS, priorTotal: T, priorMatchP: ph, lines: { bt: line } });
    if (r.status !== 'ok') continue;
    // basit site modeli: maç öncesi güç + şu anki fark (normal dağılım)
    const sd = 15.8 * Math.sqrt(rem / 48), pre = 15.8 * C.normCdf ? null : null;
    for (const m of r.markets) {
      const res = C.settle('basketbol', m.spec, fin); if (res !== 'won' && res !== 'lost') continue;
      rows.push({ season: g.season, at: ['1Ç sonu', 'Devre', '3Ç sonu'][k], cat: m.cat, label: m.label.replace(/^.* kazanır/, 'Kazanan'), side: m.spec.side || (m.spec.team === 0 ? 'ev' : 'dep'), p: m.p, y: res === 'won' ? 1 : 0, diff: sh - sa, fav: (ph >= 0.5) === (m.spec.team === 0) });
    }
  }
}
console.log('maç', used, 'tahmin adayı', rows.length);
const pct = x => (100 * x).toFixed(1);
const sum = (rs) => `${String(rs.length).padStart(6)} | tuttu %${pct(rs.reduce((s, r) => s + r.y, 0) / rs.length)} | model %${pct(rs.reduce((s, r) => s + r.p, 0) / rs.length)}`;
console.log('\nKalibrasyon (model % aralığı → gerçek):');
for (const cat of ['Basketbol Maç', 'Basketbol Toplam']) for (let b = 5; b < 10; b++) { const rs = rows.filter(r => r.cat === cat && r.p >= b / 10 && r.p < (b + 1) / 10); if (rs.length) console.log(cat.padEnd(17), `%${b * 10}-${b * 10 + 10}`, sum(rs)); }
console.log('\nSeçim (p ≥ eşik, giriş oranı ≥1.30 → p ≤ %82):');
for (const th of [0.60, 0.70, 0.74]) for (const cat of ['Basketbol Maç', 'Basketbol Toplam']) { const rs = rows.filter(r => r.cat === cat && r.p >= th && r.p <= 0.823); console.log(`eşik %${th * 100}`, cat.padEnd(17), sum(rs)); }
for (const at of ['1Ç sonu', 'Devre', '3Ç sonu']) { const rs = rows.filter(r => r.at === at && r.p >= 0.74 && r.p <= 0.823); console.log('  ', at.padEnd(8), sum(rs)); }
const tot = rows.filter(r => r.cat === 'Basketbol Toplam' && r.p >= 0.74 && r.p <= 0.823); for (const s of ['O', 'U']) console.log('   toplam', s === 'O' ? 'Üst' : 'Alt', sum(tot.filter(r => r.side === s)));
const ml = rows.filter(r => r.cat === 'Basketbol Maç' && r.p >= 0.74 && r.p <= 0.823); console.log('   kazanan favori', sum(ml.filter(r => r.fav)), '\n   kazanan sürpriz taraf', sum(ml.filter(r => !r.fav)));
fs.writeFileSync('/tmp/bk/rows.json', JSON.stringify(rows));
