const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'); const fs = require('fs');
if (isMainThread) {
  const ms = JSON.parse(fs.readFileSync('/tmp/bt/matches.json')).filter((_, i) => i % 3 === 0);
  const cfgs = []; for (const bc of [0.45, 1, 2, 4]) for (const gk of [10, 30]) cfgs.push({ bc, gk });
  Promise.all([0, 1].map(h => new Promise(r => { const w = new Worker(__filename, { workerData: { ms: ms.filter((_, i) => i % 2 === h), cfgs } }); w.on('message', r); }))).then(([a, b]) => {
    for (const k of Object.keys(a)) { const x = a[k], y = b[k]; const n = x.n + y.n, ns = x.ns + y.ns; console.log(k, 'korner logloss', ((x.ll + y.ll) / n).toFixed(4), `| %74-83: ${ns} tahmin tuttu %${(100 * (x.h + y.h) / ns).toFixed(1)} model %${(100 * (x.sp + y.sp) / ns).toFixed(1)} | geç (70+) %74-83: ${x.nl + y.nl} tuttu %${(100 * (x.hl + y.hl) / (x.nl + y.nl)).toFixed(1)}`); }
  });
} else {
  require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA;
  const src = fs.readFileSync('/tmp/bt/scripts/worker.js', 'utf8'); const statsAt = eval('(' + src.match(/function statsAt[\s\S]*?\n}\n/)[0] + ')');
  const CR = { E0: 'Futbol > İngiltere > Premier League', D1: 'Futbol > Almanya > Bundesliga', I1: 'Futbol > İtalya > Serie A', F1: 'Futbol > Fransa > Ligue 1', SP1: 'Futbol > İspanya > LaLiga' };
  const out = {};
  for (const cfg of workerData.cfgs) {
    const S = JSON.parse(JSON.stringify(C.DEFAULT_SETTINGS)); S.football.cornerBc = cfg.bc; S.football.cornerGK = cfg.gk;
    const o = { ll: 0, n: 0, ns: 0, h: 0, sp: 0, nl: 0, hl: 0 };
    for (const M of workerData.ms) {
      const fs2 = statsAt(M.E, '2H', 999); const F = { h: fs2.sh, a: fs2.sa, corners: fs2.st.corners[0] + fs2.st.corners[1], cards: 0, finished: true };
      for (const mn of [20, 30, 'HT', 55, 65, 75, 82]) {
        const per = mn === 'HT' ? 'HT' : mn <= 45 ? '1H' : '2H', m = mn === 'HT' ? 45 : mn; const { st, sh, sa } = statsAt(M.E, per, m);
        const r = C.analyzeFootball({ period: per, minute: m, sh, sa, home: 'H', away: 'A', stats: st, crumb: CR[M.L] }, { S, prior1x2: C.devigN(M.o1x2), priorTotal: C.totalFromOver(C.devigN(M.ou)[0], 2.5), n: 2000, rng: C.mulberry32(M.id + m) });
        const cNow = st.corners[0] + st.corners[1];
        for (let L = cNow + 0.5; L <= cNow + 9.5; L++) { // her barem için Üst olasılığı (simülasyondan)
          const mk = r.markets.find(x => x.id === `cor_O_${L}`); let p;
          if (mk) p = mk.p; else continue;
          const y = F.corners > L ? 1 : 0, q = Math.min(0.995, Math.max(0.005, p)); o.ll -= y ? Math.log(q) : Math.log(1 - q); o.n++;
          if (p >= 0.74 && p <= 0.83) { o.ns++; o.h += y; o.sp += p; if (m >= 70) { o.nl++; o.hl += y; } }
        }
      }
    }
    out[JSON.stringify(cfg)] = o;
  }
  parentPort.postMessage(out);
}
