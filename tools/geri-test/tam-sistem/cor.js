const fs = require('fs'); const rows = JSON.parse(fs.readFileSync('/tmp/e2e2/rows.json'));
const M = Object.fromEntries(JSON.parse(fs.readFileSync('/tmp/bt/matches.json')).map(m => ['M' + String(m.id).slice(-7).padStart(7, '0'), m]));
const S = rs => rs.length ? `${String(rs.length).padStart(5)} tuttu %${(100 * rs.reduce((s, r) => s + r.y, 0) / rs.length).toFixed(1)} (model %${(100 * rs.reduce((s, r) => s + r.p, 0) / rs.length).toFixed(1)})` : '0';
const cr = rows.filter(r => r.cat === 'Korner').map(r => { const m = M[r.id]; const min = r.min; const per = /Devre/.test(r.at) ? 1.5 : min <= 45 ? 1 : 2; const c = m.E.filter(e => e[3] === 'corner' && (per === 1 ? e[0] === 1 && e[1] < min : per === 1.5 ? e[0] === 1 : (e[0] === 1 || e[1] < min))).length; const L = +r.label.split(' ')[0]; const total = m.E.filter(e => e[3] === 'corner').length; return { ...r, need: L - c, c, L, total }; });
console.log('korner', S(cr), '\nkalan gereken korner:'); for (const n of [0.5, 1.5, 2.5, 3.5, 4.5]) console.log('  ', n, S(cr.filter(r => r.need === n)));
for (const n of [5.5, 6.5, 7.5, 8.5]) console.log('  ', n, S(cr.filter(r => r.need === n)));
console.log('dakika'); for (const [a, b] of [[15, 30], [35, 45], [50, 65], [70, 86]]) console.log('  ', a, b, S(cr.filter(r => r.min >= a && r.min <= b)));
const nc = rows.filter(r => r.cat !== 'Korner'); console.log('KORNER HARİÇ', S(nc));
