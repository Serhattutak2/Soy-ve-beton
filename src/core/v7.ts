import {Lt,locale} from './i18n';
// 1.2 oynanış: şantiye alarmı (süreli karar), daire pazarlığı, semt tercihi ve semt değeri, arsa açık artırması, usta kişilikleri.
import type {World,Project,Unit} from './types';
import {STAGES,CITIES} from './data';
import {ri,pick,chance,clamp,year,mon,log,cash,rep,stress,money} from './util';
import {EV} from './events';
import type {Ev} from './events';
import {market,buyerName,soldFrac,canSell} from './project';
const def=(e:Ev)=>{EV[e.id]=e;};
const st=(w:World)=>w.firm?w.firm.stage:0;
const scale=(w:World)=>Math.max(30000,STAGES[Math.max(2,st(w))].cost);
const active=(w:World)=>w.projects.filter(p=>p.status==='insa'&&p.floors>0&&!p.halt);
const hash=(s:string)=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);};

export * from './semt';
import {semt,semtMonth} from './semt';
// ---------------------------------------------------------------- usta kişilikleri
export const KISI:Record<string,{n:string;d:string;rate:number;def:number;loy:number}>={
 titiz:{n:Lt('Titiz'),d:Lt('Yavaş ama kusursuz: hata az, iş biraz geç.'),rate:.94,def:.72,loy:1},
 hizli:{n:Lt('Hızlı'),d:Lt('İşi uçurur ama arkasını toplamak gerekir.'),rate:1.12,def:1.22,loy:1},
 babacan:{n:Lt('Babacan'),d:Lt('Ekip onu sever, kolay kolay ayrılmaz.'),rate:1,def:.95,loy:.5},
 asabi:{n:Lt('Asabi'),d:Lt('Usta işçi ama sinirli: kavga çıkarabilir.'),rate:1.05,def:1,loy:1.4}};
export function kisi(w:World,m:any){if(!m.kisi){const ks=Object.keys(KISI);m.kisi=ks[hash(m.name+m.id)%ks.length];}return KISI[m.kisi];}
/** O branşın ustabaşının kişiliğinden gelen hız ve hata çarpanı */
export function mPers(w:World,tr:string){const f=w.firm;if(!f)return{rate:1,def:1};let best:any=null;for(const m of f.masters||[])if(m.tr===tr&&(!best||m.sk>best.sk))best=m;if(!best)return{rate:1,def:1};const k=kisi(w,best);const pk:string[]=best.perks||[];const win=mon(w)===11||mon(w)<2;return{rate:k.rate*(pk.includes('hiz')?1.08:1)*(pk.includes('kis')&&win?1.25:1),def:k.def*(pk.includes('goz')?.75:1)};}
export function mastersPers(w:World){const f=w.firm;if(!f)return;for(const m of f.masters||[]){const k=kisi(w,m);if(k.loy!==1)m.loy=clamp(m.loy+.06*(1-k.loy),0,100);}}
def({id:'usta_kavga',kind:'kotu',gap:60,c:(w)=>!!w.firm&&w.firm.masters.some(m=>kisi(w,m)===KISI.asabi)&&active(w).length>0,mk:(w)=>({id:w.firm!.masters.find(m=>kisi(w,m)===KISI.asabi)!.id}),
 title:(w,a)=>Lt`${w.firm!.masters.find(m=>m.id===a.id)?.name||Lt('Usta')} Usta kavga çıkardı`,text:(w,a)=>Lt`${w.firm!.masters.find(m=>m.id===a.id)?.name} Usta öğle arasında taşeronun adamıyla kapıştı. İki ekip birbirine girmek üzere; herkes sana bakıyor.`,
 o:(w,a)=>{const m=w.firm!.masters.find(x=>x.id===a.id);return[{t:Lt('Ustanın arkasında dur'),f:(w)=>{if(m)m.loy=clamp(m.loy+12,0,100);for(const p of active(w))p.prog=Math.max(0,p.prog-.01);return Lt('Usta sana minnettar. Taşeron iki gün işe gelmedi.');}},
  {t:Lt('İkisini de uyar, işe dönsünler'),f:(w)=>{if(m)m.loy=clamp(m.loy-4,0,100);return Lt('Homurdanarak dağıldılar. Akşam çay ocağında barıştılar.');}},
  {t:Lt`Ustaya bir hafta izin ver (${money(scale(w)*.002)})`,off:w.cash<scale(w)*.002,f:(w)=>{cash(w,-scale(w)*.002);if(m){m.loy=clamp(m.loy+5,0,100);m.sk=Math.min(95,m.sk+.5);}return Lt('Köyüne gitti, sakinleşip döndü. "Kafam rahatladı patron" dedi.');}}];}});
def({id:'usta_titiz',kind:'not',gap:70,c:(w)=>!!w.firm&&w.firm.masters.some(m=>kisi(w,m)===KISI.titiz)&&w.projects.some(p=>p.status==='insa'&&p.cheap>0),mk:(w)=>({id:w.firm!.masters.find(m=>kisi(w,m)===KISI.titiz)!.id}),
 title:(w,a)=>Lt`${w.firm!.masters.find(m=>m.id===a.id)?.name||Lt('Usta')} Usta malzemeyi beğenmedi`,text:(w,a)=>Lt`"Patron, bu ucuz malzemeyle ben imzamı atmam." ${w.firm!.masters.find(m=>m.id===a.id)?.name} Usta eldivenlerini çıkardı.`,
 o:(w,a)=>{const m=w.firm!.masters.find(x=>x.id===a.id);return[{t:Lt`Malzemeyi değiştir (${money(scale(w)*.006)})`,off:w.cash<scale(w)*.006,f:(w)=>{cash(w,-scale(w)*.006);for(const p of w.projects)if(p.status==='insa'&&p.cheap>0)p.cheap=Math.max(0,p.cheap-1);if(m)m.loy=clamp(m.loy+8,0,100);return Lt('Usta yeniden işe başladı. Bina daha sağlam olacak.');}},
  {t:Lt('Malzeme bu, işine bak'),f:(w)=>{if(m)m.loy=clamp(m.loy-15,0,100);return Lt('Usta işe döndü ama gözünü kaçırıyor. Sadakati düştü.');}}];}});
def({id:'usta_oglu',kind:'iyi',gap:9999,c:(w)=>!!w.firm&&w.firm.masters.some(m=>kisi(w,m)===KISI.babacan&&!m.app),mk:(w)=>({id:w.firm!.masters.find(m=>kisi(w,m)===KISI.babacan&&!m.app)!.id}),
 title:(w,a)=>Lt`${w.firm!.masters.find(m=>m.id===a.id)?.name||Lt('Usta')} Usta oğlunu getirdi`,text:(w,a)=>Lt(`"Patron, bu benim oğlan. Okulu bıraktı, bari yanımda zanaat öğrensin." Delikanlı utangaç ama elleri sağlam.`),
 o:(w,a)=>{const m=w.firm!.masters.find(x=>x.id===a.id);return[{t:Lt('Çırak olarak al'),f:(w)=>{if(m){m.app=Lt('Oğlu');m.appSk=25;m.loy=clamp(m.loy+15,0,100);}return Lt('Baba oğul aynı iskelede. Usta her akşam oğlunu anlatıyor.');}},
  {t:Lt('Okula geri gönder, masrafı benden'),f:(w)=>{cash(w,-scale(w)*.003);if(m)m.loy=clamp(m.loy+20,0,100);rep(w,1);return Lt('Usta gözleri dolarak elini sıktı. Bu iyiliği unutmayacak.');}}];}});

// ---------------------------------------------------------------- şantiye alarmı (süreli karar)
// Kartta 15 saniyelik geri sayım var; süre dolarsa "late" sonucu uygulanır.
export interface AlarmEv extends Ev{alarm:number;late:(w:World,a:any)=>string;}
const pj=(w:World,a:any)=>w.projects.find(p=>p.id===a.p);
const slow=(w:World,a:any,x:number)=>{const p=pj(w,a);if(p)p.prog=Math.max(0,p.prog-x);};
const alarm=(e:Omit<AlarmEv,'kind'|'gap'>&{gap?:number})=>def({kind:'kotu',gap:e.gap??40,...e} as any);
alarm({id:'al_vinc',alarm:15,c:(w)=>active(w).some(p=>p.floors>=4),mk:(w)=>({p:pick(w,active(w).filter(p=>p.floors>=4)).id}),title:()=>Lt('ALARM: Vinç halatı aşındı!'),
 text:(w,a)=>Lt`${pj(w,a)?.name}: Vinççi bağırıyor, halat lif lif açılmış ve yük havada. Hemen karar ver!`,
 o:(w,a)=>[{t:Lt('Yükü indir, vinci durdur'),f:(w)=>{slow(w,a,.01);return Lt('Yük yavaşça indi. Halat değişti, yarım gün kaybettin ama kimse yaralanmadı.');}},
  {t:Lt('Altını boşalt, işe devam'),f:(w)=>{if(chance(w,.35)){w.stats.accidents++;cash(w,-scale(w)*.01);rep(w,-2);return Lt('Halat koptu! Kimse yokmuş ama malzeme paramparça, müfettiş geldi.');}return Lt('Şansın yaver gitti, halat dayandı. Akşam değiştirdin.');}}],
 late:(w,a)=>{w.stats.accidents++;cash(w,-scale(w)*.015);rep(w,-3);slow(w,a,.02);return Lt('Kararsız kaldın. Halat koptu, yük şantiyeye düştü. Bir işçi yaralandı; inceleme başladı.');}});
alarm({id:'al_mikser',alarm:15,c:(w)=>active(w).length>0,mk:(w)=>({p:pick(w,active(w)).id}),title:()=>Lt('ALARM: Beton mikseri yolda kaldı'),
 text:(w,a)=>Lt`${pj(w,a)?.name}: Döşeme yarıya kadar döküldü, son mikser trafikte. Soğuk derz oluşmak üzere!`,
 o:(w,a)=>[{t:Lt`Yakındaki santralden acil beton (${money(scale(w)*.004)})`,off:w.cash<scale(w)*.004,f:(w)=>{cash(w,-scale(w)*.004);return Lt('İkinci mikser 20 dakikada geldi. Döküm kesintisiz bitti.');}},
  {t:Lt('Döşemeyi kirişte kes, yarın devam'),f:(w)=>{slow(w,a,.008);return Lt('Usta derzi doğru yere aldı. İş bir gün uzadı ama yapı güvende.');}}],
 late:(w,a)=>{const p=pj(w,a);if(p)p.defects.push({trade:'beton',sev:6,txt:Lt('Soğuk derz'),found:false});return Lt('Beton sertleşti, döşemede soğuk derz kaldı. Şimdilik kimse görmedi.');}});
alarm({id:'al_iskele',alarm:15,c:(w)=>active(w).some(p=>p.floors>=3),mk:(w)=>({p:pick(w,active(w).filter(p=>p.floors>=3)).id}),title:()=>Lt('ALARM: İskele sallanıyor'),
 text:(w,a)=>Lt`${pj(w,a)?.name}: Rüzgâr çıktı, dış cephe iskelesinin bir bağlantısı gevşemiş. Üstte dört işçi var.`,
 o:(w,a)=>[{t:Lt('Herkes aşağı, iskeleyi bağla'),f:(w)=>{slow(w,a,.006);rep(w,1);return Lt('İşçiler indi, iskele sabitlendi. İş güvenliği uzmanı seni tebrik etti.');}},
  {t:Lt('Emniyet kemeri tak, çalışmaya devam'),f:(w)=>{if(chance(w,.25)){w.stats.accidents++;rep(w,-2);return Lt('Bir işçi kayıp düştü, kemer onu tuttu ama kolu kırıldı.');}return Lt('Kemerler takıldı, iş durmadı. Ucuz atlattın.');}}],
 late:(w,a)=>{w.stats.accidents++;rep(w,-3);cash(w,-scale(w)*.01);return Lt('Geç kaldın. İskelenin bir bölümü çöktü; iki işçi hastanede.');}});
alarm({id:'al_zabita',alarm:15,c:(w)=>active(w).length>0,mk:(w)=>({p:pick(w,active(w)).id}),title:()=>Lt('ALARM: Zabıta kapıda'),
 text:(w,a)=>Lt`${pj(w,a)?.name}: Zabıta, kaldırıma taşan malzeme için tutanak tutmak üzere. Komşular da toplanmış.`,
 o:(w,a)=>[{t:Lt('Hemen toparlat, özür dile'),f:(w)=>{slow(w,a,.003);return Lt('Yarım saatte kaldırım boşaldı. Zabıta uyarıyla yetindi.');}},
  {t:Lt`Cezayı öde, iş durmasın (${money(scale(w)*.002)})`,f:(w)=>{cash(w,-scale(w)*.002);rep(w,-1);return Lt('Ceza kesildi. Komşular söyleniyor.');}}],
 late:(w,a)=>{cash(w,-scale(w)*.004);rep(w,-1);slow(w,a,.005);return Lt('Tutanak tutuldu, şantiye bir gün mühürlendi. Hem ceza hem kayıp.');}});
alarm({id:'al_elektrik',alarm:15,c:(w)=>active(w).length>0,mk:(w)=>({p:pick(w,active(w)).id}),title:()=>Lt('ALARM: Şantiyede kablo kıvılcım attı'),
 text:(w,a)=>Lt`${pj(w,a)?.name}: Pano yanında kablodan kıvılcım çıkıyor, altında ıslak zemin var.`,
 o:(w,a)=>[{t:Lt('Şalteri indir, elektrikçiyi çağır'),f:(w)=>{slow(w,a,.004);return Lt('Elektrikçi kabloyu değiştirdi. Kimse çarpılmadı.');}},
  {t:Lt('Bant sar, iş bitsin'),f:(w)=>{if(chance(w,.3)){w.stats.accidents++;rep(w,-2);return Lt('Bir işçi çarpıldı; neyse ki hafif atlattı. Müfettiş not aldı.');}return Lt('Bant tuttu, iş bitti. Akşam kabloyu değiştirdin.');}}],
 late:(w,a)=>{w.stats.accidents++;cash(w,-scale(w)*.008);return Lt('Kısa devre panoyu yaktı, bir işçi elektrik çarpmasıyla hastanede.');}});
alarm({id:'al_firtina',alarm:15,c:(w)=>active(w).some(p=>p.floors>=5)&&[0,1,2,10,11].includes(mon(w)),mk:(w)=>({p:pick(w,active(w).filter(p=>p.floors>=5)).id}),title:()=>Lt('ALARM: Fırtına geliyor'),
 text:(w,a)=>Lt`${pj(w,a)?.name}: Meteoroloji turuncu uyarı verdi. Vinç açıkta, çatıda gevşek malzeme var.`,
 o:(w,a)=>[{t:Lt('Vinci serbest bırak, malzemeyi bağla'),f:(w)=>{slow(w,a,.005);return Lt('Fırtına geçti, şantiyede tek çivi kımıldamadı.');}},
  {t:Lt('İşe devam, belki geçer'),f:(w)=>{if(chance(w,.4)){cash(w,-scale(w)*.012);return Lt('Rüzgâr çatıdaki levhaları uçurdu, karşı binanın camları kırıldı. Tazminat ödedin.');}return Lt('Fırtına başka yöne döndü.');}}],
 late:(w,a)=>{cash(w,-scale(w)*.015);slow(w,a,.01);return Lt('Hazırlık yapılamadı. Vincin kolu döndü, malzeme uçtu; hasarı ödemek zorundasın.');}});
/** Süre dolunca: kartı kaldır, gecikme sonucunu uygula */
export function alarmLate(w:World){const c=w.cards[0];if(!c)return'';const e=EV[c.id] as AlarmEv;if(!e||!e.alarm)return'';w.cards.shift();const r=e.late(w,c.a);w.result=r;return r;}

// ---------------------------------------------------------------- daire pazarlığı
const sellable=(w:World)=>w.projects.filter(p=>canSell(p)&&p.units.some(u=>!u.own&&!u.rent&&u.sold<u.n&&!/Dükkân|mağaza|Otel/.test(u.t)));
function sellOne(w:World,p:Project,u:Unit,price:number,buyer:string){u.sold++;w.cash+=price;p.income+=price;if(u.n===1)u.buyer=buyer;else if(!u.buyer)u.buyer=buyer+Lt(' ve diğerleri');p.sold=soldFrac(p);}
def({id:'alici',kind:'iyi',gap:7,w:3,c:(w)=>sellable(w).length>0,mk:(w)=>{const p=pick(w,sellable(w));const us=p.units.filter(u=>!u.own&&!u.rent&&u.sold<u.n&&!/Dükkân|mağaza|Otel/.test(u.t));const u=pick(w,us);const list=Math.round(market(w,p,u)*u.pr/100)*100;
  const max=Math.round(list*(.93+w.econ.demand*.1+semt(w,p.city,p.hood)*.006+rnd01(w)*.06)/100)*100;return{p:p.id,u:p.units.indexOf(u),list,offer:Math.round(list*(.84+rnd01(w)*.06)/100)*100,max,r:1,b:buyerName(w)};},
 title:(w,a)=>a.r===1?Lt(`Satış ofisine bir alıcı geldi`):Lt`${a.b} yeniden masada`,text:(w,a)=>{const p=w.projects.find(x=>x.id===a.p);const u=p?.units[a.u];return Lt`${a.b}, ${p?.name} projesindeki ${u?.l||'daire'} (${u?.m2} m²) için pazarlık ediyor. Liste fiyatı ${money(a.list)}. ${a.r===1?Lt('Teklifi'):Lt('Yeni teklifi')}: ${money(a.offer)}.${a.r>=3?Lt(' "Bu son sözüm" diyor.'):''}`;},
 o:(w,a)=>{const p=w.projects.find(x=>x.id===a.p);const u=p?.units[a.u];const ok=!!p&&!!u&&u.sold<u.n;const mid=Math.round((a.offer+a.list)/2/100)*100;return[
  {t:Lt`Kabul et (${money(a.offer)})`,off:!ok,f:(w)=>{sellOne(w,p!,u!,a.offer,a.b);return Lt`El sıkıştınız. ${a.b} kaparoyu bıraktı, tapu randevusu alındı.`;}},
  ...(a.r<3?[{t:Lt`Karşı teklif: ${money(mid)}`,off:!ok,f:(w:World)=>{if(mid<=a.max){sellOne(w,p!,u!,mid,a.b);return Lt`"Peki, anlaştık." ${money(mid)} ile satıldı.`;}if(chance(w,.3+.1*a.r))return Lt`${a.b} kalkıp gitti: "Ben başka yere bakarım."`;const n=Math.round(Math.min(a.max,a.offer+(mid-a.offer)*.6)/100)*100;w.cards.unshift({id:'alici',a:{...a,offer:n,r:a.r+1}});return Lt('Alıcı düşünüyor, yeni bir teklifle döndü.');}}]:[]),
  {t:Lt`Mutfak hediye, liste fiyatı (${money(a.list)})`,off:!ok||w.cash<a.list*.02,f:(w)=>{if(chance(w,a.list<=a.max*1.03?.75:.35)){cash(w,-Math.round(a.list*.02));sellOne(w,p!,u!,a.list,a.b);return Lt`Ankastre mutfak hediyesi işe yaradı: ${money(a.list)} ile satıldı.`;}return Lt`${a.b} "Mutfağa ihtiyacım yok" deyip gitti.`;}},
  {t:Lt('Bu fiyata olmaz'),f:()=>Lt('Alıcı gitti. Daire satış listesinde duruyor.')}];}});
function rnd01(w:World){return ri(w,0,1000)/1000;}

// ---------------------------------------------------------------- arsa açık artırması
def({id:'artirma',kind:'not',gap:30,c:(w)=>!!w.firm&&st(w)>=4&&(w.landMkt||[]).length>0&&w.cash>((w.landMkt||[]).reduce((m,l)=>Math.max(m,l.val),0))*.8,mk:(w)=>{const l=(w.landMkt||[]).slice().sort((x,y)=>y.val-x.val)[0];const rv=w.rivals.length?pick(w,w.rivals).name:w.rival.name;return{l:l.id,price:Math.round(l.val*.9/1000)*1000,rmax:Math.round(l.val*(1.02+rnd01(w)*.3)/1000)*1000,rv,r:1};},
 title:(w,a)=>Lt`Arsa açık artırması: ${(w.landMkt||[]).find(l=>l.id===a.l)?.name||'arsa'}`,
 text:(w,a)=>{const l=(w.landMkt||[]).find(x=>x.id===a.l);return Lt`${l?.m2.toLocaleString(locale())} m² arsa icradan satışta. Salonda ${a.rv} da var. Şu anki fiyat ${money(a.price)}${a.r>1?Lt`, son teklif ${a.rv}'dan`:''}. Arsanın değeri yaklaşık ${money(l?.val||0)}.`;},
 o:(w,a)=>{const l=(w.landMkt||[]).find(x=>x.id===a.l);const next=Math.round(a.price*1.08/1000)*1000;return[
  {t:Lt`Artır: ${money(next)}`,off:!l||w.cash<next,f:(w)=>{if(next>a.rmax||chance(w,.12)){const i=(w.landMkt||[]).findIndex(x=>x.id===a.l);if(i<0)return'';const L=w.landMkt![i];cash(w,-next);L.paid=next;L.since=w.m;(w.lands||(w.lands=[])).push(L);w.landMkt!.splice(i,1);log(w,Lt`Açık artırmayla arsa alındı: ${L.name}.`,'iyi');return Lt`${a.rv} elini indirdi. Tokmak vuruldu: arsa ${money(next)} ile senin!`;}
   const rp=Math.round(next*1.06/1000)*1000;w.cards.unshift({id:'artirma',a:{...a,price:rp,r:a.r+1}});return Lt`${a.rv} hemen artırdı: ${money(rp)}.`;}},
  {t:Lt('Çekil'),f:(w)=>{const i=(w.landMkt||[]).findIndex(x=>x.id===a.l);if(i>=0)w.landMkt!.splice(i,1);return a.r>1?Lt`Arsa ${a.rv} ailesine kaldı. Gülümseyerek sana el salladı.`:Lt('Bu artırmaya girmedin.');}}];}});

export function v7Month(w:World){semtMonth(w);mastersPers(w);}
