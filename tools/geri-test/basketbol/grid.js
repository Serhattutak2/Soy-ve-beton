require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const G = JSON.parse(fs.readFileSync('/tmp/bk/odds.json')).filter((g, i) => i % 2 === 0); // ayar seti: maçların yarısı
const am = o => o > 0 ? 1 + o / 100 : 1 + 100 / -o;
const games = [];
for (const g of G) { const q = ['1st', '2nd', '3rd', '4th'].map(k => [+g['home_' + k + 'Qtr'], +g['away_' + k + 'Qtr']]); const fh = +g.home_final, fa = +g.away_final;
  if (q.flat().some(x => !(x >= 0)) || !(fh > 0) || !(g.close_over_under > 150) || !g.home_close_ml || !g.away_close_ml) continue;
  const ph = C.devigN([am(g.home_close_ml), am(g.away_close_ml)])[0]; if (!(ph > 0.02 && ph < 0.98)) continue; games.push({ q, fh, fa, T: g.close_over_under, ph }); }
function evalCfg(kMul, sigMul, calK) {
  const S = JSON.parse(JSON.stringify(C.DEFAULT_SETTINGS)); Object.assign(S.basketball, { kMul, sigMul, calK });
  let llT = 0, nT = 0, llM = 0, nM = 0, hT = 0, cT = 0;
  for (const g of games) { let sh = 0, sa = 0; const fin = { total: g.fh + g.fa, h: g.fh, a: g.fa, finished: true };
    for (let k = 0; k < 3; k++) { sh += g.q[k][0]; sa += g.q[k][1]; const rem = 48 - 12 * (k + 1);
      const L0 = Math.round((sh + sa + g.T * rem / 48) * 2) / 2, line = Number.isInteger(L0) ? L0 + 0.5 : L0;
      const d = k === 1 ? { ht: true, sh, sa, crumb: 'NBA' } : { quarter: k + 2, minuteInQ: 0, sh, sa, crumb: 'NBA' };
      const r = C.analyzeBasketball(d, { S, priorTotal: g.T, priorMatchP: g.ph, lines: { bt: line } });
      for (const m of r.markets) { const res = C.settle('basketbol', m.spec, fin); if (res !== 'won' && res !== 'lost') continue; const y = res === 'won' ? 1 : 0, q = Math.min(0.995, Math.max(0.005, m.p)); const l = -(y ? Math.log(q) : Math.log(1 - q));
        if (m.cat === 'Basketbol Toplam') { llT += l; nT++; if (m.p >= 0.6) { cT++; hT += y; } } else { llM += l; nM++; } } } }
  return { llT: llT / nT, llM: llM / nM, picksT: cT, hitT: cT ? hT / cT : 0 };
}
console.log('oyunlar', games.length);
for (const [k, s] of [[1, 1], [3, 1], [6, 1], [10, 1], [20, 1], [6, 1.3], [10, 1.3], [20, 1.3], [1000, 1.3], [1000, 1]]) { const r = evalCfg(k, s, 1); console.log(`kMul ${k} sigMul ${s}: toplam logloss ${r.llT.toFixed(4)} | %60+ tahmin ${r.picksT} tuttu %${(100 * r.hitT).toFixed(1)}`); }
for (const c of [1, 0.9, 0.85, 0.8]) { const r = evalCfg(1, 1, c); console.log(`kazanan calK ${c}: logloss ${r.llM.toFixed(4)}`); }
