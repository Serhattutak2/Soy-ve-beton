import {Lt} from './i18n';
// Semt tercihi ve semt değeri: fiyat/satış hesabında kullanılan saf fonksiyonlar (döngüsel import olmasın diye ayrı).
import type {World,Project} from './types';
import {STAGES} from './data';
import {clamp,mon,log} from './util';
const hash=(s:string)=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);};
// ---------------------------------------------------------------- semt tercihi ve semt değeri
/** Semtin alıcı profili: 0 genç/öğrenci (küçük daire), .5 karma, 1 aile (büyük daire). Lüks projelerde aileler/üst gelir. */
export function hoodPref(p:{city:string;hood:string;stage:number}){if(STAGES[p.stage].mm>=1.6)return 1;const h=hash(p.city+p.hood)%3;return h===0?0:h===1?.5:1;}
export const PREF_TXT=[Lt('Bu semtte öğrenciler ve genç çiftler ev arıyor: küçük daireler hızlı satılır.'),Lt('Bu semtte her türlü alıcı var: karma plan iyi gider.'),Lt('Bu semtte aileler ev arıyor: büyük daireler hızlı satılır.')];
export const prefTxt=(p:{city:string;hood:string;stage:number})=>PREF_TXT[Math.round(hoodPref(p)*2)];
/** Satış hızı çarpanı: daire tipi semtin aradığına ne kadar uyuyor */
export function planFit(p:Project){if(p.mix===undefined)return 1;return 1.22-Math.abs(p.mix-hoodPref(p))*.6;}
/** Semt itibarı (-10..+10): sağlam binalar yükseltir, kısılmış işler düşürür */
export function semt(w:World,city:string,hood:string){return (w.flags.semt||{})[city+'|'+hood]||0;}
export function semtMul(w:World,p:{city:string;hood:string}){return 1+semt(w,p.city,p.hood)*.015;}
export function semtAdd(w:World,p:Project,q:string){const S=w.flags.semt||(w.flags.semt={});const k=p.city+'|'+p.hood;const d=(q==='sag'?2:q==='kis'?-2.5:.8)+(p.park?.6:0)+(p.look?.cumba?.3:0);S[k]=clamp((S[k]||0)+d,-10,10);
 if(Math.abs(S[k])>=6&&!w.flags['semtN'+k]){w.flags['semtN'+k]=1;log(w,S[k]>0?Lt`${p.hood} artık senin binalarınla anılıyor: oradaki daireler daha pahalı.`:Lt`${p.hood} semtinde adın kötüye çıktı: oradaki daireler zor satılıyor.`,S[k]>0?'iyi':'kotu');}}
export function semtMonth(w:World){if(mon(w)!==0)return;const S=w.flags.semt;if(!S)return;for(const k in S){S[k]*=.94;if(Math.abs(S[k])<.2)delete S[k];}}

