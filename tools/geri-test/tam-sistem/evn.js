require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA; const fs = require('fs');
const src = fs.readFileSync('/tmp/bt/scripts/worker.js', 'utf8'); const statsAt = eval('(' + src.match(/function statsAt[\s\S]*?\n}\n/)[0] + ')');
const M = Object.fromEntries(JSON.parse(fs.readFileSync('/tmp/bt/matches.json')).map(m => ['M' + String(m.id).slice(-7).padStart(7, '0'), m]));
const tag = process.argv[2];
const T = []; let nm = 0;
for (const f of fs.readdirSync('/tmp/e2e2').filter(f => f.endsWith(`_m${tag}.json`))) { const d = JSON.parse(fs.readFileSync('/tmp/e2e2/' + f)); T.push(...d.track); nm += d.matches.length; }
const rows = [];
for (const t of T) { const m = M[t.matchKey.slice(3)]; const { st, sh, sa } = statsAt(m.E, '2H', 999); const r = C.settleFootball(t.spec, { h: sh, a: sa, corners: st.corners[0] + st.corners[1], cards: st.yellow[0] + st.yellow[1] + st.red[0] + st.red[1], finished: true }); if (r === 'won' || r === 'lost') rows.push({ y: r === 'won' ? 1 : 0, o: t.oddsAt, p: t.p, cat: t.cat, label: t.label, at: t.at, match: t.match }); }
const S = rs => { if (!rs.length) return '0'; const w = rs.reduce((s, r) => s + r.y, 0); const pnl = rs.reduce((s, r) => s + (r.y ? r.o - 1 : -1), 0); return `${rs.length} tahmin, tuttu %${(100 * w / rs.length).toFixed(1)}, ort. oran ${(rs.reduce((s, r) => s + r.o, 0) / rs.length).toFixed(2)}, kâr ${pnl >= 0 ? '+' : ''}${pnl.toFixed(1)} birim (ROI %${(100 * pnl / rs.length).toFixed(1)})`; };
console.log(`Kâr payı ${tag}: ${nm} maç → ${S(rows)}`);
const g = {}; for (const r of rows) (g[r.cat] = g[r.cat] || []).push(r); for (const [k, v] of Object.entries(g)) console.log('   ', k.padEnd(12), S(v));
console.log('   örnekler:', rows.slice(0, 6).map(r => `${r.match} ${r.at} ${r.label} @${r.o} ${r.y ? 'TUTTU' : 'YATTI'}`).join(' | '));
