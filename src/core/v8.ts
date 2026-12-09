// 1.2 oynanış (2): daire sahibi istekleri, döviz kredisi, usta yetenekleri, halka arz ve hisse.
import {Lt} from './i18n';
import type {World,Project,Master} from './types';
import {STAGES,CITIES} from './data';
import {ri,pick,chance,clamp,mon,log,cash,rep,stress,money,netWorth} from './util';
import {EV} from './events';
import type {Ev} from './events';
const def=(e:Ev)=>{EV[e.id]=e;};
const st=(w:World)=>w.firm?w.firm.stage:0;
const scale=(w:World)=>Math.max(30000,STAGES[Math.max(2,st(w))].cost);

// ---------------------------------------------------------------- daire sahiplerinin istekleri
const ISTEK=[
 {t:()=>Lt('salonla mutfak arasındaki duvarı kaldırmak'),k:.012,d:.012},
 {t:()=>Lt('mutfağı büyütmek, banyoya küvet koymak'),k:.010,d:.010},
 {t:()=>Lt('balkonu kapatıp odaya katmak'),k:.008,d:.008},
 {t:()=>Lt('parke yerine mermer döşetmek'),k:.014,d:.006},
 {t:()=>Lt('iki daireyi birleştirip dubleks yapmak'),k:.022,d:.02}];
const ownerP=(w:World)=>w.projects.filter(p=>p.status==='insa'&&p.prog>.25&&p.prog<.85&&p.units.some(u=>u.sold>0&&!u.own));
def({id:'v8_istek',kind:'not',gap:14,w:2,c:(w)=>ownerP(w).length>0,mk:(w)=>{const p=pick(w,ownerP(w));const u=pick(w,p.units.filter(u=>u.sold>0&&!u.own));return{p:p.id,b:(u.buyer||'').replace(Lt(' ve diğerleri'),'')||Lt('Bir daire sahibi'),l:u.l,i:ri(w,0,ISTEK.length-1)};},
 title:(w,a)=>Lt`Daire sahibinin isteği: ${a.b}`,text:(w,a)=>{const p=w.projects.find(x=>x.id===a.p);const I=ISTEK[a.i];return Lt`${a.b}, ${p?.name||''} projesindeki ${a.l} için şunu istiyor: ${I.t()}. Ücretini ödemeye hazır ama iş uzayacak.`;},
 o:(w,a)=>{const p=w.projects.find(x=>x.id===a.p);const I=ISTEK[a.i];const fee=Math.round(scale(w)*I.k/100)*100;return[
  {t:Lt`Kabul et, ücretini al (${money(fee)})`,f:(w)=>{w.cash+=fee;if(p){p.prog=Math.max(0,p.prog-I.d);p.income+=fee;}return Lt('Usta çizimi yeniden yaptı. Daire sahibi memnun, şantiye biraz yavaşladı.');}},
  {t:Lt('Bedava yap, adın konuşulsun'),f:(w)=>{if(p)p.prog=Math.max(0,p.prog-I.d);rep(w,1);return Lt('Daire sahibi herkese anlattı: "Bu müteahhit insanın sözünü dinliyor."');}},
  {t:Lt('Proje belli, değişiklik olmaz'),f:(w)=>{if(chance(w,.35)){rep(w,-1);return Lt('Daire sahibi kırıldı, satış ofisine şikâyet yazdı.');}return Lt('Daire sahibi homurdandı ama anlayışla karşıladı.');}}];}});

// ---------------------------------------------------------------- döviz kredisi
export const fxTL=(w:World)=>(w.fxDebt||0)*w.econ.fx;
export function fxBorrow(w:World,n:number,limit:number){if(w.debt+fxTL(w)+n>limit)return false;w.cash+=n;w.fxDebt=(w.fxDebt||0)+n/w.econ.fx;log(w,Lt`Döviz kredisi çekildi: ${money(n)}.`,'not');return true;}
export function fxRepay(w:World,n:number){n=Math.min(n,fxTL(w),w.cash);if(n<=0)return false;w.cash-=n;w.fxDebt=Math.max(0,(w.fxDebt||0)-n/w.econ.fx);if(w.fxDebt<1e-6)w.fxDebt=0;return true;}
function fxMonth(w:World){if(!w.fxDebt)return;const i=fxTL(w)*w.econ.rate*.4/12;w.cash-=i;
 const last=w.flags.fxLast||w.econ.fx;if(w.econ.fx>last*1.18&&!w.flags.fxWarn){w.flags.fxWarn=1;w.cards.unshift({id:'_kur',a:{}});}if(w.econ.fx<last*1.05)w.flags.fxWarn=0;w.flags.fxLast=w.econ.fx;}
def({id:'_kur',kind:'kotu',gap:0,title:()=>Lt('Kur sıçradı'),text:(w)=>Lt`Döviz bir gecede fırladı. Döviz kredinin TL karşılığı artık ${money(fxTL(w))}. Banka müdürü "yapılandıralım mı?" diye arıyor.`,
 o:(w)=>[{t:Lt`TL krediye çevir (%3 masraf)`,f:(w)=>{const v=fxTL(w)*1.03;w.debt+=v;w.fxDebt=0;return Lt('Döviz borcu TL krediye çevrildi. Kur riski bitti, faiz yükseldi.');}},
  {t:Lt('Bekle, kur geri iner'),f:(w)=>{stress(w,4);return Lt('Her sabah ilk iş kura bakıyorsun.');}}]});

// ---------------------------------------------------------------- usta yetenekleri
export const PERKS:Record<string,{n:()=>string;d:()=>string}>={
 kis:{n:()=>Lt('Kışın da döker'),d:()=>Lt('Kış aylarında bu branş %25 hızlı çalışır.')},
 goz:{n:()=>Lt('Hata bulur'),d:()=>Lt('Bu branşta gizli hata %25 azalır.')},
 cirak:{n:()=>Lt('Çırak yetiştirir'),d:()=>Lt('Çırağı iki kat hızlı ustalaşır.')},
 hiz:{n:()=>Lt('Eli çabuk'),d:()=>Lt('Bu branş %8 hızlı çalışır.')}};
const allowed=(m:Master)=>(m.sk>=70?1:0)+(m.sk>=82?1:0);
function perkMonth(w:World){const f=w.firm;if(!f||w.cards.some(c=>c.id==='_yetenek'))return;const m=(f.masters||[]).find(m=>(m.perks||[]).length<allowed(m));if(!m)return;
 const opts=Object.keys(PERKS).filter(k=>!(m.perks||[]).includes(k));const a=pick(w,opts);const b=pick(w,opts.filter(k=>k!==a))||a;w.cards.push({id:'_yetenek',a:{id:m.id,a,b}});}
def({id:'_yetenek',kind:'iyi',gap:0,title:(w,a)=>Lt`${w.firm?.masters.find(m=>m.id===a.id)?.name||''} Usta ustalaştı`,
 text:(w,a)=>{const m=w.firm?.masters.find(x=>x.id===a.id);return Lt`${m?.name||''} Usta yıllardır aynı işi yapıyor, artık elinde bir hüner var. Hangisini geliştirsin? ${PERKS[a.a].n()}: ${PERKS[a.a].d()} ${PERKS[a.b].n()}: ${PERKS[a.b].d()}`;},
 o:(w,a)=>[a.a,a.b].filter((x,i,arr)=>arr.indexOf(x)===i).map(k=>({t:PERKS[k].n(),f:(w:World)=>{const m=w.firm?.masters.find(x=>x.id===a.id);if(m)(m.perks=m.perks||[]).push(k);return Lt`Usta yeni hünerini ilk gün gösterdi: ${PERKS[k].n()}.`;}}))});

// ---------------------------------------------------------------- halka arz ve hisse
export const listed=(w:World)=>!!w.flags.ipo;
export function marketCap(w:World){return Math.max(scale(w)*2,netWorth(w)*1.25)*(.75+(w.firm?w.firm.rep:0)/220)*clamp(w.econ.stock,.5,1.8);}
export const sharePct=(w:World)=>w.flags.hisse??100;
export function sellShares(w:World,pct:number){const own=sharePct(w);if(!listed(w)||own-pct<20)return 0;const v=Math.round(marketCap(w)*pct/100*.97);w.flags.hisse=own-pct;w.cash+=v;log(w,Lt`%${pct} hisse satıldı: ${money(v)}. Payın %${own-pct}.`,'not');return v;}
export function buyShares(w:World,pct:number){const own=sharePct(w);if(!listed(w)||own+pct>100)return 0;const v=Math.round(marketCap(w)*pct/100*1.05);if(w.cash<v)return 0;w.cash-=v;w.flags.hisse=own+pct;log(w,Lt`%${pct} hisse geri alındı: ${money(v)}. Payın %${own+pct}.`,'not');return v;}
export function ipoDone(w:World){w.flags.ipo=1;w.flags.hisse=70;}
function shareMonth(w:World){if(!listed(w))return;const own=sharePct(w);
 if(mon(w)===3){const div=Math.round(marketCap(w)*.02*(100-own)/100);if(w.cash>div*3){w.cash-=div;log(w,Lt`Ortaklara temettü ödendi: ${money(div)}.`,'not');}}
 if(own<50&&mon(w)===6&&chance(w,.5)&&!w.cards.some(c=>c.id==='_kurul'))w.cards.push({id:'_kurul',a:{}});}
def({id:'_kurul',kind:'kotu',gap:0,title:()=>Lt('Yönetim kurulu toplandı'),text:(w)=>Lt`Payın %${sharePct(w)}'e düştü, artık çoğunluk sende değil. Büyük ortaklar \"temkinli büyüme\" istiyor ve masada seni kenara itecek bir önerge var.`,
 o:(w)=>[{t:Lt`Hisse geri al (%5)`,off:w.cash<marketCap(w)*.0525,f:(w)=>{buyShares(w,5);return Lt('Hisseyi geri aldın, önerge masadan kalktı.');}},
  {t:Lt('Onların istediği gibi olsun'),f:(w)=>{rep(w,-1);stress(w,5);w.cash+=Math.round(scale(w)*.02);return Lt('Ortaklar memnun, sen değilsin. Büyük kararlar artık toplantıda alınıyor.');}}]});

// ---------------------------------------------------------------- hava durumu (oynanışa etki eder)
export type Hava=''|'yagmur'|'sis'|'kar';
function weatherMonth(w:World){const c=CITIES[w.city];const m=mon(w);const wi=c?c.winter:.3;let h:Hava='';
 if(m===11||m<2){h=chance(w,.25+wi*.5)?'kar':chance(w,.3)?'sis':chance(w,.3)?'yagmur':'';}
 else if(m===2||m===3||m===9||m===10){h=chance(w,.38)?'yagmur':chance(w,.14)?'sis':'';}
 else if(m===4||m===8){h=chance(w,.15)?'yagmur':'';}
 w.flags.hava=h;}
export const HAVA_N:Record<string,()=>string>={yagmur:()=>Lt('Yağmurlu'),sis:()=>Lt('Sisli'),kar:()=>Lt('Karlı')};
/** Hava etkisi: yağmur betonu, çatıyı ve cepheyi; sis vinç işini yavaşlatır */
export function weatherMul(w:World,item:string,floors:number){const h=w.flags.hava;if(h==='yagmur')return ['temel','beton','cati','cephe','siva','hafriyat'].includes(item)?.82:.97;if(h==='sis')return floors>=5?.9:1;return 1;}
export function v8Month(w:World){fxMonth(w);perkMonth(w);shareMonth(w);weatherMonth(w);}
