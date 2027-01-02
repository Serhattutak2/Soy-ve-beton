// Bir grup maçı dakika dakika tekrar oynatır; her karar anında eklentinin çekirdeğiyle (core.js) analiz yapar.
const { workerData, parentPort } = require('worker_threads');
require('/home/claude/soy-ve-beton/extension/core.js'); const C = globalThis.CTA;
const CRUMB = { WC18: 'Futbol > Dünya > Dünya Kupası', WC22: 'Futbol > Dünya > Dünya Kupası', EU20: 'Futbol > Avrupa > Euro', EU24: 'Futbol > Avrupa > Euro', CA24: 'Futbol > Güney Amerika > Copa America', AF23: 'Futbol > Afrika > Afrika Kupası', ISL: 'Futbol > Hindistan > ISL', MLS: 'Futbol > ABD > MLS', L1_22: 'Futbol > Fransa > Ligue 1', L1_21: 'Futbol > Fransa > Ligue 1', BL_23: 'Futbol > Almanya > Bundesliga', E0: 'Futbol > İngiltere > Premier League', D1: 'Futbol > Almanya > Bundesliga', I1: 'Futbol > İtalya > Serie A', F1: 'Futbol > Fransa > Ligue 1', SP1: 'Futbol > İspanya > LaLiga' };
const DEC = [15, 20, 25, 30, 35, 40, 'HT', 50, 55, 60, 65, 70, 75, 80, 85];
function statsAt(E, period, m) { // Flashscore dakikası m anında birikmiş istatistik
  const st = { xg: [0, 0], shots: [0, 0], sot: [0, 0], boxShots: [0, 0], corners: [0, 0], fouls: [0, 0], yellow: [0, 0], red: [0, 0] }, h2 = { xg: [0, 0], shots: [0, 0], sot: [0, 0], boxShots: [0, 0], corners: [0, 0] };
  let sh = 0, sa = 0;
  for (const e of E) {
    const [p, mn, s, t] = e;
    const inc = period === '1H' ? (p === 1 && mn < m) : period === 'HT' ? p === 1 : (p === 1 || (p === 2 && mn < m));
    if (!inc) continue;
    const tg = [st]; if (p === 2) tg.push(h2);
    if (t === 'shot') { for (const o of tg) { o.xg[s] += e[4]; o.shots[s]++; o.sot[s] += e[5]; o.boxShots[s] += e[6]; } if (e[7]) { if (s === 0) sh++; else sa++; } }
    else if (t === 'og') { if (s === 0) sh++; else sa++; }
    else if (t === 'corner') for (const o of tg) o.corners[s]++;
    else if (t === 'foul') st.fouls[s]++;
    else if (t === 'card') { if (e[4] === 'Yellow Card') st.yellow[s]++; else st.red[s]++; }
  }
  st.xg = st.xg.map(x => Math.round(x * 100) / 100); h2.xg = h2.xg.map(x => Math.round(x * 100) / 100);
  Object.defineProperty(st, 'h2', { value: h2, enumerable: false });
  return { st, sh, sa };
}
function finalState(M) {
  const { st, sh, sa } = statsAt(M.E, '2H', 999);
  return { h: sh, a: sa, corners: st.corners[0] + st.corners[1], cards: st.yellow[0] + st.yellow[1] + st.red[0] + st.red[1], finished: true };
}
const S28 = C.DEFAULT_SETTINGS, S27 = JSON.parse(JSON.stringify(C.DEFAULT_SETTINGS)); S27.momentum = true; S27.football.xgBeta = 0.83; S27.football.calK = 1;
const out = [];
for (const M of workerData.matches) {
  const p1x2 = M.o1x2.every(x => x > 1) ? C.devigN(M.o1x2) : null; // turnuvalarda oran yok → lig ortalaması
  const pO = M.ou[0] > 1 && M.ou[1] > 1 ? C.devigN(M.ou)[0] : null;
  const priorTotal = pO ? C.totalFromOver(pO, 2.5) : null;
  const fin = finalState(M);
  const snapsNew = [], snapsOld = [];
  const rec = { id: M.id, date: M.date, L: M.L, home: M.home, away: M.away, fin, pts: [] };
  // dakika dakika anlık görüntü (eklenti de her dakika kaydeder)
  let di = 0;
  for (let minute = 1; minute <= 90 && di < DEC.length; minute++) {
    const period = minute <= 45 ? '1H' : '2H';
    const isDec = DEC[di] === minute || (DEC[di] === 'HT' && minute === 46);
    if (isDec) {
      const per = DEC[di] === 'HT' ? 'HT' : period, m = DEC[di] === 'HT' ? 45 : minute;
      const { st, sh, sa } = statsAt(M.E, per, m);
      const d = { period: per, minute: m, sh, sa, home: M.home, away: M.away, stats: st, crumb: CRUMB[M.L] };
      const seed = M.id * 100 + di;
      const rN = C.analyzeFootball(d, { S: S28, snaps: snapsNew, prior1x2: p1x2, priorTotal, n: 3000, rng: C.mulberry32(seed) });
      const d0 = { ...d, stats: Object.assign({}, st) }; // eski sürüm: 2. yarı verisi ve yeni anlık görüntü yok
      const rO = C.analyzeFootball(d0, { S: S27, snaps: snapsOld, prior1x2: p1x2, n: 3000, rng: C.mulberry32(seed) });
      // bahis sitesi benzetimi: sadece maç öncesi oran + skor + dakika bilen model, %6 kâr payı
      const rB = C.analyzeFootball({ ...d, stats: {} }, { S: { ...S28, momentum: false }, prior1x2: p1x2, priorTotal, n: 3000, rng: C.mulberry32(seed + 7) });
      const book = {}; for (const mk of rB.markets) book[mk.id] = mk.p;
      const dq = 1 * (per === '1H' && m < 20 ? 0.95 : 1);
      const pick = (r, isNew) => r.markets.filter(mk => !mk.info && mk.cat !== 'Kombine' && mk.p >= 0.60 && mk.p <= 0.8 && mk.spec.t !== 'ng' && (!isNew || !mk.rule))
        .map(mk => ({ id: mk.id, label: mk.label, cat: mk.cat, spec: mk.spec, p: mk.p, g: C.confidence(mk.p, mk.p, null, dq), strat: mk.strat, rule: mk.rule || null, pBook: book[mk.id] ?? null, res: C.settleFootball(mk.spec, fin) }))
        .filter(x => x.g >= 70);
      const mom = rN.info.mom;
      const candN = pick(rN, true), candO = pick(rO, false);
      const candC = rN.markets.filter(mk => (mk.cat === 'Korner' || mk.cat === 'Kart') && mk.p >= 0.55 && mk.p <= 0.9).map(mk => ({ id: mk.id, label: mk.label, cat: mk.cat, spec: mk.spec, p: mk.p, rule: mk.rule || null, res: C.settleFootball(mk.spec, fin), cNow: st.corners[0] + st.corners[1], kNow: st.yellow[0] + st.yellow[1] + st.red[0] + st.red[1], cH: st.corners[0], cA: st.corners[1] }));
      for (const x of candN) { const sp = x.spec; x.momA = !!(mom && (mom.goalSoon && (sp.t === 'tot' && sp.side === 'O' || sp.t === 'btts' && sp.v) || mom.dominant != null && mom.notReflected && (sp.t === 'team' && sp.side === 'O' && sp.team === mom.dominant || sp.t === 'dc' && sp.rs.includes(mom.dominant)))); }
      // tüm marketlerin ham olasılığı (kalibrasyon için)
      const all = rN.markets.filter(mk => mk.cat !== 'Kombine').map(mk => [mk.cat, Math.round(mk.p * 1000) / 1000, C.settleFootball(mk.spec, fin) === 'won' ? 1 : 0]);
      rec.pts.push({ at: DEC[di], sh, sa, st: { xg: st.xg, sot: st.sot, corners: st.corners }, mom: mom ? { i: mom.intensity, pr: mom.pressure, gs: mom.goalSoon } : null, p10: rN.info.p10, goalNext10: null, candN, candO, candC, all, book: Object.fromEntries(Object.entries(book).map(([k, v]) => [k, Math.round(v * 1000) / 1000])) });
      di++;
    }
    // bu dakikanın sonunda anlık görüntü
    const { st, sh, sa } = statsAt(M.E, period, minute + 1);
    const keep = { xg: st.xg, shots: st.shots, sot: st.sot, corners: st.corners, boxShots: st.boxShots };
    snapsNew.push({ m: minute, xg: st.xg, s: keep, sh, sa }); snapsOld.push({ m: minute, xg: st.xg });
  }
  // "sonraki 10 dk gol" gerçekleşti mi
  for (const pt of rec.pts) { const m0 = pt.at === 'HT' ? 45 : pt.at; const a = statsAt(M.E, m0 <= 45 && pt.at !== 'HT' ? '1H' : '2H', m0 + (pt.at === 'HT' ? 11 : 10)); pt.goalNext10 = (a.sh + a.sa) > (pt.sh + pt.sa) ? 1 : 0; }
  out.push(rec);
}
parentPort.postMessage(out);
