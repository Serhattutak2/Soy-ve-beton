const { Worker } = require('worker_threads'); const fs = require('fs');
const ms = JSON.parse(fs.readFileSync('/tmp/tr/matches.json')); const lim = +process.argv[2] || ms.length;
const sel = ms.slice(0, lim); const K = 2, parts = Array.from({ length: K }, (_, i) => sel.filter((_, j) => j % K === i));
const t0 = Date.now();
Promise.all(parts.map(p => new Promise((res, rej) => { const w = new Worker('/tmp/bt/scripts/worker_tr.js', { workerData: { matches: p } }); w.on('message', res); w.on('error', rej); })))
  .then(r => { const all = r.flat(); fs.writeFileSync(process.argv[3] || '/tmp/bt/replay.json', JSON.stringify(all)); console.log(all.length, 'maç', ((Date.now() - t0) / 1000).toFixed(0) + ' sn'); });
