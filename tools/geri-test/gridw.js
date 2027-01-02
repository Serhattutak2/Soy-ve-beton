const { workerData, parentPort } = require('worker_threads');
require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA;
const src = require('fs').readFileSync('/tmp/bt/scripts/worker.js', 'utf8');
const statsAt = eval('(' + src.match(/function statsAt[\s\S]*?\n}\n/)[0] + ')');
const CRUMB = { E0: 'Futbol > İngiltere > Premier League', D1: 'Futbol > Almanya > Bundesliga', I1: 'Futbol > İtalya > Serie A', F1: 'Futbol > Fransa > Ligue 1', SP1: 'Futbol > İspanya > LaLiga' };
const DEC = [20, 30, 'HT', 55, 65, 75, 85];
const res = {};
for (const cfg of workerData.cfgs) {
  const S = JSON.parse(JSON.stringify(C.DEFAULT_SETTINGS)); S.football.xgBeta = cfg.beta; S.football.momK = cfg.momK; if (cfg.momK === 0) S.momentum = false;
  let ll = 0, n = 0, llPick = 0, nPick = 0, hit = 0, sp = 0;
  for (const M of workerData.matches) {
    const p1x2 = C.devigN(M.o1x2), pO = C.devigN(M.ou)[0], priorTotal = C.totalFromOver(pO, 2.5);
    const fin = statsAt(M.E, '2H', 999); const F = { h: fin.sh, a: fin.sa, corners: fin.st.corners[0] + fin.st.corners[1], cards: fin.st.yellow[0] + fin.st.yellow[1] + fin.st.red[0] + fin.st.red[1], finished: true };
    const snaps = [];
    let di = 0;
    for (let minute = 1; minute <= 90 && di < DEC.length; minute++) {
      if (DEC[di] === minute || (DEC[di] === 'HT' && minute === 46)) {
        const per = DEC[di] === 'HT' ? 'HT' : minute <= 45 ? '1H' : '2H', m = DEC[di] === 'HT' ? 45 : minute;
        const { st, sh, sa } = statsAt(M.E, per, m);
        const r = C.analyzeFootball({ period: per, minute: m, sh, sa, home: 'H', away: 'A', stats: st, crumb: CRUMB[M.L] }, { S, snaps, prior1x2: p1x2, priorTotal, n: 2000, rng: C.mulberry32(M.id * 10 + di) });
        for (const mk of r.markets) { if (mk.cat === 'Kombine' || mk.cat === 'Korner' || mk.cat === 'Kart' || mk.cat === 'Sıradaki Gol') continue; const y = C.settleFootball(mk.spec, F) === 'won' ? 1 : 0; const q = Math.min(0.995, Math.max(0.005, mk.p)); const l = -(y ? Math.log(q) : Math.log(1 - q)); ll += l; n++; if (mk.p >= 0.6 && mk.p <= 0.8) { llPick += l; nPick++; hit += y; sp += mk.p; } }
        di++;
      }
      const { st, sh, sa } = statsAt(M.E, minute <= 45 ? '1H' : '2H', minute + 1);
      snaps.push({ m: minute, xg: st.xg, s: { xg: st.xg, shots: st.shots, sot: st.sot, corners: st.corners, boxShots: st.boxShots }, sh, sa });
    }
  }
  res[JSON.stringify(cfg)] = { ll, n, llPick, nPick, hit, sp };
}
parentPort.postMessage(res);
