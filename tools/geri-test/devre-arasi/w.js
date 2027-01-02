const { workerData, parentPort } = require('worker_threads');
require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA;
const CR = { E0: 'Futbol > İngiltere > Premier League', D1: 'Futbol > Almanya > Bundesliga', I1: 'Futbol > İtalya > Serie A', F1: 'Futbol > Fransa > Ligue 1', SP1: 'Futbol > İspanya > LaLiga' };
const out = [];
for (const g of workerData) {
  const p1x2 = C.devigN(g.o), pO = g.ou ? C.devigN(g.ou)[0] : null;
  const ctx = { S: C.DEFAULT_SETTINGS, prior1x2: p1x2, priorTotal: pO ? C.totalFromOver(pO, 2.5) : undefined, n: 3000, rng: C.mulberry32(g.i + 987654) };
  const r = C.analyzeFootball({ period: 'HT', minute: 45, sh: g.hh, sa: g.ha, home: 'H', away: 'A', stats: {}, crumb: CR[g.L] }, ctx);
  const fin = { h: g.fh, a: g.fa, corners: null, cards: null, finished: true };
  const c = r.markets.filter(m => !m.info && !m.rule && m.cat !== 'Kombine' && m.spec.t !== 'ng' && m.cat !== 'Korner' && m.cat !== 'Kart')
    .map(m => ({ cat: m.cat, strat: m.strat, p: m.p, y: C.settleFootball(m.spec, fin) })).filter(x => x.y === 'won' || x.y === 'lost');
  out.push({ i: g.i, L: g.L, y: g.y, all: c.map(x => [x.cat, Math.round(x.p * 1000) / 1000, x.y === 'won' ? 1 : 0, x.strat]) });
}
parentPort.postMessage(out);
