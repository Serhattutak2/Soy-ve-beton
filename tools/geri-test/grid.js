const { Worker } = require('worker_threads'); const fs = require('fs');
const ms = JSON.parse(fs.readFileSync('/tmp/bt/matches.json')).filter((_, i) => i % 3 === 0); // her 3 maçtan 1'i (ayar seti)
const cfgs = []; for (const beta of [0.83, 1.5, 2.5, 4, 6, 10]) for (const momK of [0, 1]) cfgs.push({ beta, momK });
const parts = [ms.filter((_, i) => i % 2 === 0), ms.filter((_, i) => i % 2 === 1)];
Promise.all(parts.map(p => new Promise((res, rej) => { const w = new Worker('/tmp/bt/scripts/gridw.js', { workerData: { matches: p, cfgs } }); w.on('message', res); w.on('error', rej); }))).then(([a, b]) => {
  for (const k of Object.keys(a)) { const x = a[k], y = b[k]; const n = x.n + y.n, np = x.nPick + y.nPick; console.log(k, 'logloss', ((x.ll + y.ll) / n).toFixed(4), '| %60-80 bölgesi: ', np, 'tahmin, model %', ((x.sp + y.sp) / np * 100).toFixed(1), 'gerçek %', ((x.hit + y.hit) / np * 100).toFixed(1), 'logloss', ((x.llPick + y.llPick) / np).toFixed(4)); }
});
