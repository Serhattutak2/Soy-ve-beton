// SofaScore okuyucu: hook.js'in ilettiği (sayfanın kendi çektiği) JSON verilerini modele uygun hale getirir.
(function () {
  'use strict';
  const IS_SOFA = /sofascore\.com$/.test(location.hostname); // Flashscore'da yalnız oran ayrıştırıcı kullanılır
  const C = window.CTA;
  const cache = { ev: {}, evTs: {}, stats: {}, statsTs: {}, odds: {}, oddsTs: {}, feat: {}, featTs: {}, inc: {}, mom: {}, stand: {} };

  function ingest(url, j) {
    if (!j || typeof j !== 'object') return;
    let m;
    if (/\/_next\/data\//.test(url)) { const pp = j.pageProps || {}; if (pp.event && pp.event.id) { cache.ev[pp.event.id] = pp.event; cache.evTs[pp.event.id] = Date.now(); if (pp.incidents) cache.inc[pp.event.id] = pp.incidents; } return; }
    if ((m = url.match(/\/api\/v1\/event\/(\d+)(?:\/([a-z0-9/]+))?(?:\?|$)/))) {
      const id = m[1], sub = m[2] || '', now = Date.now();
      if (!sub) { if (j.event) { cache.ev[id] = j.event; cache.evTs[id] = now; } }
      else if (sub === 'statistics') { cache.stats[id] = j; cache.statsTs[id] = now; }
      else if (sub === 'incidents') cache.inc[id] = j;
      else if (sub === 'odds/1/all') { cache.odds[id] = j; cache.oddsTs[id] = now; }
      else if (sub === 'odds/1/featured') { cache.feat[id] = j; cache.featTs[id] = now; }
      else if (sub === 'graph/momentum') cache.mom[id] = j;
      return;
    }
    if (/standings\/total/.test(url)) { const k = url.match(/tournament\/(\d+)\/season\/(\d+)/); cache.stand[k ? k[1] + '/' + k[2] : url] = j; }
  }
  // Flashscore sekmesi için oran vekili: eklenti arka planı buraya sorar, istek sitenin kendi isteği olarak gider
  if (IS_SOFA && window.chrome && chrome.runtime && chrome.runtime.onMessage) chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || msg.type !== 'sofaProxy' || typeof msg.path !== 'string' || !/^\/api\/v1\/[A-Za-z0-9/_\-]+$/.test(msg.path)) return;
    fetch(msg.path, { headers: { Accept: 'application/json' } }).then(async r => sendResponse(r.ok ? { data: await r.json() } : { code: r.status })).catch(e => sendResponse({ code: 'net' }));
    return true;
  });
  if (IS_SOFA) window.addEventListener('message', e => { if (e.source === window && e.data && e.data.__cta === 'sofa') ingest(e.data.url, e.data.data); });

  function currentId() { const m = location.hash.match(/id:(\d+)/) || location.href.match(/[#&?]id[:=](\d+)/); return m ? m[1] : null; }
  function ssrEvent(id) {
    try {
      const nd = document.getElementById('__NEXT_DATA__'); if (!nd) return;
      const pp = JSON.parse(nd.textContent).props.pageProps || {};
      if (pp.event && String(pp.event.id) === String(id) && !cache.ev[id]) { cache.ev[id] = pp.event; cache.evTs[id] = Date.now(); if (pp.incidents && !cache.inc[id]) cache.inc[id] = pp.incidents; }
    } catch (e) {}
  }

  // ---------- oranlar ----------
  const dec = c => { if (c.decimalValue) return +c.decimalValue; const f = String(c.fractionalValue || '').split('/').map(Number); return f.length === 2 && f[1] ? Math.round((1 + f[0] / f[1]) * 1000) / 1000 : null; };
  const isOU = m => m.choices && m.choices.length === 2 && /^(over|üst)$/i.test(m.choices[0].name) && /^(under|alt)$/i.test(m.choices[1].name);
  function pairProbs(a, b) { const p = C.devigN([a, b]); return p; }
  // Üst/Alt baremleri tutarlı mı? (barem büyüdükçe Üst olasılığı düşmeli)
  function checkLadder(list) { // list: [{line, pO}]
    if (list.length < 2) return true;
    const s = list.slice().sort((a, b) => a.line - b.line);
    const same = s.every(x => Math.abs(x.pO - s[0].pO) < 0.005);
    if (same) return false;
    for (let i = 1; i < s.length; i++) if (s[i].pO > s[i - 1].pO + 0.005) return false;
    return true;
  }
  function parseOdds(sport, j, ts, inp_score) {
    const out = { odds: {}, pre: {}, liveLines: {}, flagged: [] };
    if (!j || !j.markets) return out;
    const age = Date.now() - ts;
    const tag = { src: 'SofaScore oranı', ts, age };
    const ladders = {};
    for (const m of j.markets) {
      if (!m.choices || m.choices.some(c => !dec(c))) continue;
      const name = (m.marketName || '').toLowerCase();
      const line = m.choiceGroup != null && !isNaN(+m.choiceGroup) ? +m.choiceGroup : null;
      if (!m.isLive) { // maç öncesi
        if (name === 'full time' && m.choices.length === 3) out.pre.p1x2 = C.devigN(m.choices.map(dec));
        if (name === 'full time' && m.choices.length === 2) out.pre.pMatch = C.devigN(m.choices.map(dec))[0];
        if (isOU(m) && line != null) (out.pre.ou = out.pre.ou || []).push({ name, line, pO: pairProbs(dec(m.choices[0]), dec(m.choices[1]))[0] });
        continue;
      }
      if (m.suspended) continue;
      const put = (id, c, pMkt, extra) => { out.odds[id] = { o: dec(c), pMkt, ...tag, ...(extra || {}) }; };
      // Barem/handikap oranları: SofaScore canlıda her bareme aynı oranı (≈1.83) veriyor, skordan
      // bağımsız ve gerçek değil (Aralık 2026 kontrolü). Bu yüzden canlıda baremli oran KULLANILMAZ.
      if (line != null || /handicap|spread/.test(name)) { if (isOU(m) && line != null) { const pr = pairProbs(dec(m.choices[0]), dec(m.choices[1])); (ladders[name] = ladders[name] || []).push({ line, pO: pr[0], pU: pr[1], cO: m.choices[0], cU: m.choices[1] }); } continue; }
      if (sport === 'futbol') {
        if (name === 'next goal' && m.choices.length === 3 && inp_score) { const p = C.devigN(m.choices.map(dec)); const b = `ng${inp_score[0]}${inp_score[1]}`; const ni = m.choices.findIndex(c => /no goal|gol yok/i.test(c.name)); const order = ni === 1 ? [0, 1, 2] : ni === 2 ? [0, 2, 1] : null; if (order) { put(b + '_0', m.choices[order[0]], p[order[0]]); put(b + '_n', m.choices[order[1]], p[order[1]]); put(b + '_1', m.choices[order[2]], p[order[2]]); } }
        else if (name === 'full time' && m.choices.length === 3) { const p = C.devigN(m.choices.map(dec)); put('ms_0', m.choices[0], p[0]); put('ms_2', m.choices[1], p[1]); put('ms_1', m.choices[2], p[2]); }
        else if (name === 'double chance' && m.choices.length === 3) { const p = C.devigN(m.choices.map(dec)); m.choices.forEach((c, i) => { const k = { '1X': 'dc_1X', 'X2': 'dc_X2', '12': 'dc_12' }[String(c.name).toUpperCase()]; if (k) put(k, c, p[i]); }); }
        else if (name === 'draw no bet' && m.choices.length === 2) { const p = C.devigN(m.choices.map(dec)); put('dnb_0', m.choices[0], p[0]); put('dnb_1', m.choices[1], p[1]); }
        else if (/both teams to score/.test(name) && m.choices.length === 2) { const p = C.devigN(m.choices.map(dec)); const yi = /yes|var/i.test(m.choices[0].name) ? 0 : 1; put('btts_Y', m.choices[yi], p[yi]); put('btts_N', m.choices[1 - yi], p[1 - yi]); }
      } else if (sport === 'basketbol') {
        if (name === 'full time' && m.choices.length === 2) { const p = C.devigN(m.choices.map(dec)); put('bml_0', m.choices[0], p[0]); put('bml_1', m.choices[1], p[1]); }
      } else if (sport === 'voleybol') {
        if (name === 'full time' && m.choices.length === 2) { const p = C.devigN(m.choices.map(dec)); put('v_win_0', m.choices[0], p[0]); put('v_win_1', m.choices[1], p[1]); }
      }
    }
    // Baremli oranlar (gol / korner / kart): SADECE tutarlıysa kullanılır. Ocak 2027 kontrolü: SofaScore çoğu maçta
    // baremlere sıradan bağımsız oran veriyor (ör. 5.5 ve 10.5 korner Üst ikisi de 1.91) → bu tür baremler reddedilir.
    const MAP = [[/^match goals$/, 'tot', sport === 'futbol'], [/^corners 2-way$|^corners$/, 'cor', sport === 'futbol'], [/^cards in match$/, 'card', sport === 'futbol']];
    for (const [name, list] of Object.entries(ladders)) {
      const mp = MAP.find(x => x[2] && x[0].test(name)); if (!mp) { out.ladderIgnored = true; continue; }
      let L = list.slice().sort((a, b) => a.line - b.line);
      if (mp[1] === 'tot' && inp_score) L = L.filter(x => x.line > inp_score[0] + inp_score[1]); // geçmiş barem (zaten sonuçlanmış) olamaz
      let ok = L.length >= 2;
      for (let i = 1; ok && i < L.length; i++) if (!(L[i].pO < L[i - 1].pO - 0.08 * (L[i].line - L[i - 1].line))) ok = false; // gerçek baremlerde her 1 birimde Üst olasılığı en az 8 puan düşer
      if (!ok) { out.flagged.push(name); out.ladderIgnored = true; continue; }
      for (const x of L) { out.odds[`${mp[1]}_O_${x.line}`] = { o: dec(x.cO), pMkt: x.pO, ...tag, ladder: true }; out.odds[`${mp[1]}_U_${x.line}`] = { o: dec(x.cU), pMkt: x.pU, ...tag, ladder: true }; }
    }
    if (age > 120000) for (const k of Object.keys(out.odds)) out.odds[k].stale = true;
    return out;
  }

  // ---------- okuma ----------
  function sportOf(ev) { const s = ((ev.tournament && ev.tournament.category && ev.tournament.category.sport && ev.tournament.category.sport.slug) || '').toLowerCase(); return s === 'football' ? 'futbol' : s === 'basketball' ? 'basketbol' : s === 'volleyball' ? 'voleybol' : null; }
  function standFor(ev) {
    for (const j of Object.values(cache.stand)) {
      for (const st of (j.standings || [])) {
        const rows = st.rows || [];
        const h = rows.find(r => r.team && r.team.id === ev.homeTeam.id), a = rows.find(r => r.team && r.team.id === ev.awayTeam.id);
        if (h && a) {
          const conv = r => ({ name: r.team.name, played: r.matches, a: r.scoresFor, b: r.scoresAgainst });
          return { ts: Date.now(), rows: rows.map(conv), home: conv(h), away: conv(a) };
        }
      }
    }
    return null;
  }
  const SK = { expectedGoals: 'xg', ballPossession: 'poss', totalShotsOnGoal: 'shots', shotsOnGoal: 'sot', totalShotsInsideBox: 'boxShots', totalShotsOutsideBox: 'outShots', bigChanceCreated: 'bigChances', touchesInOppBox: 'touchesBox', cornerKicks: 'corners', fouls: 'fouls', yellowCards: 'yellow', redCards: 'red' };

  function read() {
    const id = currentId(); if (!id) return null;
    ssrEvent(id);
    const ev = cache.ev[id];
    if (!ev) return { id, key: 'sofa/' + id, wait: 'Maç verisi bekleniyor… (sayfayı yenilersen gelir)' };
    return build({ id, ev, statsJ: cache.stats[id], statsTs: cache.statsTs[id], oddsJ: cache.odds[id], oddsTs: cache.oddsTs[id], featJ: cache.feat[id], featTs: cache.featTs[id], incJ: cache.inc[id], momJ: cache.mom[id], live: true });
  }
  // in: {id, ev, statsJ, statsTs, oddsJ, oddsTs, featJ, featTs, incJ, momJ, live}
  function build(inp) {
    const { id, ev } = inp;
    const sport = sportOf(ev);
    const key = 'sofa/' + id;
    const crumbArr = [sport === 'futbol' ? 'Futbol' : sport === 'basketbol' ? 'Basketbol' : sport === 'voleybol' ? 'Voleybol' : '', ev.tournament && ev.tournament.category && ev.tournament.category.name, ev.tournament && ((ev.tournament.uniqueTournament && ev.tournament.uniqueTournament.name) || ev.tournament.name)].filter(Boolean);
    const crumb = crumbArr.join(' > ');
    const home = ev.homeTeam.shortName || ev.homeTeam.name, away = ev.awayTeam.shortName || ev.awayTeam.name;
    const st = ev.status || {}, type = st.type, desc = (st.description || '').toLowerCase();
    const hs = ev.homeScore || {}, as = ev.awayScore || {};
    const now = Date.now() / 1000;
    const o = parseOdds(sport, inp.oddsJ, inp.oddsTs || 0, [hs.current || 0, as.current || 0]);
    // öne çıkan (yan panel) oranları da ekle (tam liste yoksa)
    if (inp.featJ && inp.featJ.featured) {
      const fo = parseOdds(sport, { markets: Object.values(inp.featJ.featured).filter(Boolean) }, inp.featTs || 0, [hs.current || 0, as.current || 0]);
      for (const [k, v] of Object.entries(fo.odds)) if (!o.odds[k] || o.odds[k].ts < v.ts) o.odds[k] = v;
      if (!o.pre.p1x2 && fo.pre.p1x2) o.pre.p1x2 = fo.pre.p1x2;
    }
    const res = { id, key, sport, crumb, ev, odds: o.odds, flagged: o.flagged, pre: o.pre, liveLines: o.liveLines, stand: standFor(ev), notes: [] };
    if (sport === 'futbol') {
      let period;
      if (type === 'notstarted') period = 'NS';
      else if (type === 'finished' || type === 'canceled' || type === 'postponed' || type === 'interrupted') period = 'FT';
      else if (/1st half/.test(desc)) period = '1H';
      else if (/2nd half/.test(desc)) period = '2H';
      else if (/halftime|half time/.test(desc)) period = 'HT';
      else period = 'ET';
      const t = ev.time || {};
      const cps = t.currentPeriodStartTimestamp || ev.currentPeriodStartTimestamp;
      let minute = period === '2H' ? 45 : 0;
      if ((period === '1H' || period === '2H') && cps) minute = (t.initial != null ? t.initial / 60 : minute) + Math.max(0, (now - cps) / 60);
      const stats = {};
      const sj = inp.statsJ;
      if (sj && sj.statistics) {
        const all = sj.statistics.find(x => x.period === 'ALL') || sj.statistics[0];
        for (const g of (all.groups || [])) for (const it of (g.statisticsItems || [])) { const k = SK[it.key]; if (k && !stats[k] && typeof it.homeValue === 'number') stats[k] = [it.homeValue, it.awayValue]; }
        const sAge = Date.now() - (inp.statsTs || 0);
        if (period !== 'FT' && sAge > 180000) res.notes.push(`İstatistikler ${Math.round(sAge / 60000)} dk önce güncellendi — "İstatistikler" sekmesine geç`);
      } else if (period !== 'NS') res.notes.push('İstatistikler henüz okunmadı — sayfada "İstatistikler" sekmesine bir kez tıkla');
      let evCards = null;
      const inc = inp.incJ;
      if (inc && inc.incidents) { evCards = { yellow: 0, redH: 0, redA: 0 }; for (const i of inc.incidents) if (i.incidentType === 'card') { if (/red/i.test(i.incidentClass || '')) { if (i.isHome) evCards.redH++; else evCards.redA++; } else evCards.yellow++; } }
      res.data = { period, minute, sh: hs.current || 0, sa: as.current || 0, home, away, stats, evCards, crumb, statusLabel: `${st.description || ''}${period === '1H' || period === '2H' ? ' ' + Math.floor(minute) + "'" : ''}` };
      if (ev.referee && ev.referee.games >= 5) res.referee = { avg: ((ev.referee.yellowCards || 0) + (ev.referee.redCards || 0) + (ev.referee.yellowRedCards || 0)) / ev.referee.games, games: ev.referee.games, name: ev.referee.name };
      const mom = inp.momJ;
      if (mom && mom.graphPoints && mom.graphPoints.length && (period === '1H' || period === '2H')) {
        const last = mom.graphPoints.filter(p => p.minute > minute - 10 && p.minute <= minute + 1);
        if (last.length >= 4 && Math.abs(mom.graphPoints[mom.graphPoints.length - 1].minute - minute) <= 4) res.pressure = last.reduce((s, p) => s + p.value, 0) / last.length / 100;
      }
      if (o.pre.ou) { const g = o.pre.ou.find(x => /goal/.test(x.name) && x.line === 2.5); if (g) res.priorTotal = Math.min(3.8, Math.max(1.8, C.totalFromOver(g.pO, 2.5))); }
    } else if (sport === 'basketbol') {
      const t = ev.time || {};
      const pl = (t.periodLength || (ev.defaultPeriodLength || 10) * 60) / 60, cnt = t.totalPeriodCount || ev.defaultPeriodCount || 4;
      let elapsed = t.played != null ? t.played / 60 : null;
      if (elapsed != null && t.clockRunning && t.playedLastUpdatedTimestamp) { // saat işliyorsa son güncellemeden beri geçen süreyi ekle (çeyrek sonunu geçmesin)
        const run = Math.max(0, now - t.playedLastUpdatedTimestamp) / 60;
        elapsed = Math.min(Math.ceil((elapsed + 1e-6) / pl) * pl, elapsed + run);
      }
      if (elapsed == null) { const n = [1, 2, 3, 4].filter(i => hs['period' + i] != null).length; elapsed = n ? (n - 0.5) * pl : null; res.notes.push('Oyun saati okunamadı, yaklaşık süre kullanıldı'); }
      res.data = { home, away, sh: hs.current || 0, sa: as.current || 0, notStarted: type === 'notstarted', finished: type === 'finished', ot: /overtime|uzatma/.test(desc), elapsedMin: elapsed, periodLen: pl, totalMin: pl * cnt, crumb, statusLabel: `${st.description || ''}${elapsed != null && type === 'inprogress' ? ' • ' + Math.floor(elapsed) + '. dk' : ''}` };
      if (o.pre.pMatch) res.priorMatchP = o.pre.pMatch;
    } else if (sport === 'voleybol') {
      const n = (hs.current || 0) + (as.current || 0);
      const sets = []; for (let i = 1; i <= n; i++) if (hs['period' + i] != null) sets.push([hs['period' + i], as['period' + i]]);
      const cur = hs['period' + (n + 1)] != null ? [hs['period' + (n + 1)], as['period' + (n + 1)]] : [0, 0];
      res.data = { home, away, setsH: hs.current || 0, setsA: as.current || 0, sets, cur, finished: type === 'finished', notStarted: type === 'notstarted', statusLabel: st.description || '', favorite: null };
      if (o.pre.pMatch) res.priorMatchP = o.pre.pMatch;
    }
    if (o.ladderIgnored && inp.live) res.notes.push('SofaScore\'un canlı alt/üst, korner, kart ve handikap oranları gerçek değil (her bareme aynı oran veriliyor). Bu marketlerde oranı kendi sitenden elle gir.');
    if (o.flagged.length) res.notes.push(`Şüpheli oranlar (baremler birbiriyle tutarsız, muhtemelen donmuş): ${o.flagged.join(', ')} — bunlara "Değerli" denmez`);
    return res;
  }
  window.CTA_SOFA_ODDS = { parseOdds, sportOf };
  if (IS_SOFA) window.CTA_SOFA = { read, build, cache, sportOf };
})();
