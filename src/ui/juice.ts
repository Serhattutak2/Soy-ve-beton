import {Lt,locale} from '../core/i18n';
// Oyun hissi: aşama atlama ekranı, sayarak artan para, telefon titreşimi.
import type {World} from '../core/types';
import {STAGES,BT_NAMES,LAST} from '../core/data';
import {money} from '../core/util';

const H=()=>(window as any).Capacitor?.Plugins?.Haptics;
/** Titreşim: hafif (dokunuş), orta (para), başarı (hedef/tören), uyarı (kötü olay). Ayarlardan kapatılabilir. */
export function haptic(k:'light'|'medium'|'heavy'|'success'|'warning'){try{if(localStorage.getItem('sb_hap')==='0')return;}catch{}const h=H();if(!h)return;
 try{if(k==='success'||k==='warning')h.notification({type:k==='success'?'SUCCESS':'WARNING'});else h.impact({style:k==='light'?'LIGHT':k==='medium'?'MEDIUM':'HEAVY'});}catch{}}

// ---------------------------------------------------------------- sayarak artan para
let shown:number|null=null,target=0,raf=0,from=0,t0=0;
/** Her çizimden sonra çağrılır: HUD'daki kasayı eski değerden yeni değere 0,7 saniyede saydırır. */
export function countCash(cash:number){const el=document.querySelector('.hud .cash') as HTMLElement|null;if(!el)return;
 if(shown===null||Math.abs(cash-shown)<1){shown=cash;target=cash;el.textContent=money(cash);return;}
 if(cash!==target){from=shown;target=cash;t0=performance.now();el.classList.remove('up','dn');void el.offsetWidth;el.classList.add(cash>from?'up':'dn');}
 cancelAnimationFrame(raf);const step=()=>{const e=document.querySelector('.hud .cash') as HTMLElement|null;const k=Math.min(1,(performance.now()-t0)/700);const v=from+(target-from)*(1-Math.pow(1-k,3));shown=k>=1?target:v;if(e)e.textContent=money(shown);if(k<1)raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);}
export function resetCash(){shown=null;}

// ---------------------------------------------------------------- aşama atlama ekranı
const TIERS=[Lt('Mahalle'),Lt('Şehir'),Lt('Bölge'),Lt('Büyük'),Lt('Dünya')];
function unlocks(s:number){const st:any=STAGES[s],prev:any=STAGES[s-1]||{};const L:string[]=[];
 if(st.bt&&st.bt!==prev.bt&&BT_NAMES[st.bt])L.push(`${Lt`Yeni iş türü:`} <b>${BT_NAMES[st.bt]}</b>`);
 if(st.kind==='ihale'&&prev.kind!=='ihale')L.push(Lt('Kamu <b>ihalelerine</b> girebilirsin'));
 if(st.kind==='sat'&&prev.kind!=='sat')L.push(`<b>${Lt`Kat karşılığı`}</b> ${Lt`ve satış projeleri`}`);
 if(st.floors>(prev.floors||0))L.push(Lt`Binalar <b>${st.floors} kata</b> kadar`);
 if(st.m2>(prev.m2||0)*1.4)L.push(`${Lt`Proje büyüklüğü`} <b>${st.m2.toLocaleString(locale())} m²</b>`);
 if(st.tier>(prev.tier??st.tier))L.push(`${Lt`Yeni dönem:`} <b>${TIERS[st.tier]||Lt('Dünya')}</b> ligi`);
 if(s===14)L.push(`<b>${Lt`Yol ayrımı`}</b>${Lt`: firmanın uzmanlık alanını seçeceksin`}`);
 if(st.cert)L.push(`${Lt`Yeni`} <b>${Lt`yetki belgesi`}</b> ${Lt`sınırı`}`);
 return L.slice(0,5);}
export function levelUpHtml(w:World,s:number){const st=STAGES[s];return`<div class="lvup" data-a="lvx"><div class="lvbox"><div class="lvhz"></div><p class="lvk">${Lt`Yeni aşama · ${s+1}/${LAST+1}`}</p><h2>${st.n}</h2><p class="lvd">${st.d}</p>
 <ul>${unlocks(s).map(u=>`<li>${u}</li>`).join('')}</ul><div class="lvbar"><i style="width:${Math.round((s+1)/(LAST+1)*100)}%"></i></div><button class="y" data-a="lvx">${Lt`Devam`}</button></div></div>`;}

// ---------------------------------------------------------------- ihale zarf açılışı
/** Zarflar tek tek açılır (keşif bedelinin yüzdesi), en düşük teklif kazanır. */
export function tenderHtml(a:{t:string;mine:number;won:boolean;me:string;others:{n:string;p:number}[]}){
 const rows=[...a.others.map(o=>({n:o.n,p:o.p,me:false})),{n:a.me,p:a.mine,me:true}];const order:typeof rows=(a as any).ord?(a as any).ord.map((i:number)=>rows[i]):rows;
 const win=a.won?rows.find(r=>r.me)!:rows.filter(r=>!r.me).sort((x,y)=>x.p-y.p)[0];
 return`<div class="lvup tender" data-a="tdx"><div class="lvbox"><div class="lvhz"></div><p class="lvk">${Lt`İhale salonu · zarflar açılıyor`}</p><h2 style="font-size:28px">${a.t}</h2><p class="lvd">${Lt`Teklifler keşif bedelinin yüzdesi olarak okunuyor. En düşük geçerli teklif kazanır.`}</p>
 <ul class="tl">${order.map((r,i)=>`<li class="${r.me?'me':''} ${r===win?'win':''}" style="animation-delay:${.35+i*.75}s"><span>${r.me?'<b>'+r.n+'</b> '+Lt('(sen)'):r.n}</span><b>%${r.p.toLocaleString(locale())}</b></li>`).join('')}</ul>
 <p class="tres ${a.won?'ok':'no'}" style="animation-delay:${.6+order.length*.75}s">${a.won?Lt('İhale senin! Komisyon kararı okudu, salonda alkış.'):Lt`İhaleyi ${win.n} aldı (%${win.p.toLocaleString(locale())}).`}</p><button class="y" data-a="tdx">${Lt`Devam`}</button></div></div>`;}
