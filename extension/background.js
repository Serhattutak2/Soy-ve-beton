// Simge rozeti + Flashscore sayfası için SofaScore oran isteği.
// SofaScore başka siteden gelen istekleri reddedebiliyor (403). Önce doğrudan denenir; reddedilirse
// arka planda açık (ya da açılan) bir SofaScore sekmesinin içinden, sitenin kendi isteği gibi çekilir.
let mode = 'direct', sofaTab = null;
const okPath = p => typeof p === 'string' && /^\/api\/v1\/[A-Za-z0-9/_\-]+$/.test(p);

async function direct(path) {
  const r = await fetch('https://www.sofascore.com' + path, { headers: { Accept: 'application/json' }, credentials: 'include' });
  if (!r.ok) return { code: r.status };
  return { data: await r.json() };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getSofaTab() {
  if (sofaTab != null) { try { const t = await chrome.tabs.get(sofaTab); if (t && /sofascore\.com/.test(t.url || t.pendingUrl || '')) return sofaTab; } catch (e) {} sofaTab = null; }
  const found = await chrome.tabs.query({ url: '*://www.sofascore.com/*' });
  if (found && found.length) { sofaTab = found[0].id; return sofaTab; }
  const t = await chrome.tabs.create({ url: 'https://www.sofascore.com/tr', active: false });
  sofaTab = t.id;
  for (let i = 0; i < 40; i++) { await sleep(500); try { const x = await chrome.tabs.get(sofaTab); if (x.status === 'complete') break; } catch (e) { break; } }
  await sleep(1500);
  return sofaTab;
}
async function viaTab(path) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const id = await getSofaTab();
    try { const r = await chrome.tabs.sendMessage(id, { type: 'sofaProxy', path }); if (r) return r; } catch (e) { await sleep(1500); }
  }
  return { code: 'tab' };
}
async function sofaFetch(path) {
  if (mode === 'direct') {
    try { const r = await direct(path); if (!r.code || r.code === 404) return r; } catch (e) {}
    mode = 'tab'; // doğrudan istek reddedildi: sekme yoluna geç
  }
  return viaTab(path);
}

// Nesine canlı bülteni (iddaa canlı oranları) — 15 sn önbellek, sadece açık marketler ve gereken kodlar
let nesCache = { ts: 0, data: null };
const NES_IDS = new Set([53, 55, 67, 68, 287, 217, 524, 115, 168]);
async function nesineLive() {
  if (nesCache.data && Date.now() - nesCache.ts < 15000) return nesCache.data;
  const r = await fetch('https://bulten.nesine.com/api/bulten/getlivebultenfull', { headers: { Accept: 'application/json' } });
  if (!r.ok) return { err: 'HTTP ' + r.status };
  const j = await r.json();
  const evs = ((j.sg && j.sg.EA) || []).filter(e => e.TYPE === 1 || e.TYPE === 2 || e.TYPE === 23).map(e => ({
    t: e.TYPE, h: e.HN, a: e.AN,
    m: (e.MA || []).filter(m => m.MS === 1 && NES_IDS.has(m.MTID)).map(m => [m.MTID, m.SOV || 0, (m.OCA || []).map(o => o.O)])
  }));
  nesCache = { ts: Date.now(), data: { evs } };
  return nesCache.data;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'nesineLive') { nesineLive().then(sendResponse).catch(e => sendResponse({ err: String(e && e.message || e) })); return true; }
  if (msg && msg.type === 'badge' && sender.tab) {
    try { chrome.action.setBadgeText({ tabId: sender.tab.id, text: msg.text || '' }); } catch (e) {}
    try { chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: '#16a34a' }); } catch (e) {}
    return;
  }
  if (msg && msg.type === 'sofaFetch' && okPath(msg.path)) {
    sofaFetch(msg.path).then(sendResponse).catch(e => sendResponse({ code: 'net', err: String(e && e.message || e) }));
    return true;
  }
});
