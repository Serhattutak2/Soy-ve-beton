const fs = require('fs'); const { Worker } = require('worker_threads');
const f = x => { const v = parseFloat(x); return v > 1 ? v : null; };
const games = []; let i = 0;
for (const fn of fs.readdirSync('/tmp/ht/odds')) {
  const [L, y] = fn.replace('.csv', '').split('_'); const lines = fs.readFileSync('/tmp/ht/odds/' + fn, 'latin1').split(/\r?\n/); const h = lines[0].split(',');
  const ix = k => h.indexOf(k);
  for (const ln of lines.slice(1)) { const c = ln.split(','); if (c.length < 10) continue; const get = k => ix(k) >= 0 ? c[ix(k)] : null;
    const o = ['H', 'D', 'A'].map(s => f(get('PSC' + s)) || f(get('PS' + s)) || f(get('B365' + s)) || f(get('BbAv' + s)));
    if (o.some(x => !x) || get('HTHG') === '' || get('FTHG') === '') continue;
    const ou = f(get('BbAv>2.5')) && f(get('BbAv<2.5')) ? [f(get('BbAv>2.5')), f(get('BbAv<2.5'))] : null;
    games.push({ i: i++, L, y: +y, o, ou, hh: +get('HTHG'), ha: +get('HTAG'), fh: +get('FTHG'), fa: +get('FTAG') }); } }
console.log('maç', games.length);
const parts = [games.filter((_, j) => j % 2 === 0), games.filter((_, j) => j % 2 === 1)]; const t0 = Date.now();
Promise.all(parts.map(p => new Promise(res => { const w = new Worker('/tmp/ht/w.js', { workerData: p }); w.on('message', res); }))).then(r => { fs.writeFileSync('/tmp/ht/res.json', JSON.stringify(r.flat())); console.log('bitti', ((Date.now() - t0) / 1000).toFixed(0), 'sn'); });
