// Tam sürüm: tek seferlik satın alma. Mağaza yoksa (tarayıcı) ya da ürün henüz açılmadıysa oyun tamamen açıktır
import { KL } from './sim.js';
import { cap } from './ortak.js';
export const URUN = 'com.serhattutak.uzunyol.tamsurum', FILO = 4, K = { fiyat: '', bek: 0, msj: '', tam: 1, urun: 0 };
const NP = () => cap()?.NativePurchases, native = () => !!window.Capacitor?.isNativePlatform?.() && !!NP(), oku = k => { try { return localStorage.getItem(k); } catch { return null; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch {} cap()?.Preferences?.set({ key: k, value: v }).catch?.(() => {}); };
const ayar = () => { K.tam = !native() || !K.urun || oku('uy-tam') === '1' ? 1 : 0; KL.k = K.tam ? 0 : FILO; }, ver = () => { yaz('uy-tam', '1'); ayar(); }, bizim = r => (r?.purchases || []).some(t => t.productIdentifier === URUN);
export async function baslat() {
  if (!native()) return ayar(); for (const k of ['uy-tam', 'uy-urun']) if (!oku(k)) { const v = await cap()?.Preferences?.get({ key: k }).catch(() => null); if (v?.value) try { localStorage.setItem(k, v.value); } catch {} }
  K.urun = oku('uy-urun') === '1' ? 1 : 0; ayar(); try { const r = await NP().getProduct({ productIdentifier: URUN }), p = r?.product || r; if (p?.priceString) { K.fiyat = p.priceString; K.urun = 1; yaz('uy-urun', '1'); ayar(); } } catch {}
  if (!K.tam) try { if (bizim(await NP().getPurchases({ onlyCurrentEntitlements: true }))) ver(); } catch {}
}
export async function al() { if (!native()) return true; if (K.bek) return false; K.bek = 1; K.msj = ''; try { const t = await NP().purchaseProduct({ productIdentifier: URUN, quantity: 1 }); if (t && (t.productIdentifier === URUN || t.transactionId)) { ver(); return true; } K.msj = 'Satın alma tamamlanmadı.'; return false; } catch (e) { K.msj = /cancel|iptal/i.test(String(e?.message || e)) ? 'Satın alma iptal edildi.' : 'Mağazaya ulaşılamadı. İnternetini kontrol edip yeniden dene.'; return false; } finally { K.bek = 0; } }
export async function geriYukle() { if (!native()) return true; if (K.bek) return false; K.bek = 1; K.msj = ''; try { try { await NP().restorePurchases(); } catch {} if (bizim(await NP().getPurchases({ onlyCurrentEntitlements: true }))) { ver(); return true; } K.msj = 'Bu Apple hesabında tam sürüm bulunamadı.'; return false; } catch { K.msj = 'Geri yükleme şu an yapılamadı. İnternetini kontrol et.'; return false; } finally { K.bek = 0; } }
/* Deneme: yalnız testte kilitli hâli görmek için */
export const dene = v => { K.tam = v ? 0 : 1; KL.k = v ? FILO : 0; };
