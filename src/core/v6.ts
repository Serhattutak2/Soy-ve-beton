import {Lt} from './i18n';
// 1.1 güncellemesi: Ustanın defteri (kısa hedefler), şehrin müteahhitleri sıralaması ve yeni hikâye kartları.
// Hepsi oyunu gerçekten etkiler: hedefler para/itibar verir, sıralama ihale şansını ve haber kartlarını belirler.
import type {World} from './types';
import {STAGES,SURNAMES,LAST,CITIES} from './data';
import {ri,pick,chance,clamp,year,mon,pl,age,alive,log,cash,rep,stress,hatir,kids,spouse,money,ek} from './util';
import {EV} from './events';
import type {Ev} from './events';
const def=(e:Ev)=>{EV[e.id]=e;};
const hasF=(w:World)=>!!w.firm;
const st=(w:World)=>w.firm?w.firm.stage:0;
const scale=(w:World)=>Math.max(30000,STAGES[Math.max(2,st(w))].cost);
const nice=(n:number)=>{const p=Math.pow(10,Math.max(2,Math.floor(Math.log10(Math.max(1,n)))-1));return Math.round(n/p)*p;};

// ---------------------------------------------------------------- Ustanın defteri
export interface Goal{id:string;k:string;t:string;base:number;target:number;until:number;cash:number;rep:number;done?:number;}
type GT={k:string;ok:(w:World)=>boolean;mk:(w:World)=>{t:string;base:number;target:number;cash:number;rep:number;months:number}};
const val=(w:World,k:string):number=>{const f=w.firm;switch(k){
 case'bitir':return w.stats.projects;case'kazasiz':return w.stats.accidents;case'ihale':return w.flags.ihaleN||0;case'itibar':return f?f.rep:0;
 case'kasa':return w.cash;case'borc':return w.debt;case'usta':return f?(f.masters||[]).length:0;case'rutbe':return w.rank;case'firma':return f?1:0;
 case'birikim':return w.cash;case'kalite':return f?f.qual:0;case'kira':return w.rentals.reduce((a,r)=>a+r.n,0);default:return 0;}};
const GTS:GT[]=[
 {k:'rutbe',ok:(w)=>!hasF(w)&&w.rank<3,mk:(w)=>({t:Lt`${[Lt('Kalfalığa'),Lt('Ustalığa'),Lt('Ustabaşılığa')][w.rank]} yüksel`,base:w.rank,target:w.rank+1,cash:0,rep:0,months:30})},
 {k:'birikim',ok:(w)=>!hasF(w),mk:(w)=>{const t=nice(Math.max(4000,w.cash*1.6+3000));return{t:Lt`Kenara ${money(t)} biriktir`,base:0,target:t,cash:0,rep:0,months:24};}},
 {k:'firma',ok:(w)=>!hasF(w)&&w.rank>=2,mk:()=>({t:Lt('Kendi firmanı kur'),base:0,target:1,cash:0,rep:0,months:36})},
 {k:'bitir',ok:(w)=>hasF(w),mk:(w)=>{const n=st(w)<6?1:2;return{t:n===1?Lt('Bir projeyi bitir ve teslim et'):Lt`${n} projeyi bitir`,base:w.stats.projects,target:w.stats.projects+n,cash:scale(w)*.04*n,rep:1,months:18+n*6};}},
 {k:'kazasiz',ok:(w)=>hasF(w)&&w.projects.some(p=>p.status==='insa'),mk:(w)=>({t:Lt('12 ay hiç iş kazası yaşama'),base:w.stats.accidents,target:w.stats.accidents,cash:scale(w)*.03,rep:2,months:12})},
 {k:'ihale',ok:(w)=>hasF(w)&&w.offers.some(o=>STAGES[o.stage].kind==='ihale'),mk:(w)=>({t:Lt('Bir ihale kazan'),base:w.flags.ihaleN||0,target:(w.flags.ihaleN||0)+1,cash:scale(w)*.03,rep:1,months:18})},
 {k:'itibar',ok:(w)=>hasF(w)&&w.firm!.rep<95,mk:(w)=>{const t=Math.min(100,Math.ceil(w.firm!.rep+5));return{t:Lt`İtibarını ${t} puana çıkar`,base:w.firm!.rep,target:t,cash:scale(w)*.03,rep:0,months:24};}},
 {k:'kasa',ok:(w)=>hasF(w),mk:(w)=>{const t=nice(Math.max(w.cash*1.5,scale(w)*.4));return{t:Lt`Kasada ${money(t)} olsun`,base:0,target:t,cash:0,rep:2,months:24};}},
 {k:'borc',ok:(w)=>hasF(w)&&w.debt>scale(w)*.05,mk:(w)=>({t:Lt('Banka borcunu kapat'),base:w.debt,target:0,cash:0,rep:2,months:30})},
 {k:'usta',ok:(w)=>hasF(w)&&(w.firm!.masters||[]).length<3,mk:(w)=>{const n=(w.firm!.masters||[]).length;return{t:Lt('Kadroya bir ustabaşı daha al'),base:n,target:n+1,cash:scale(w)*.02,rep:1,months:18};}},
 {k:'kalite',ok:(w)=>hasF(w)&&w.firm!.qual<85,mk:(w)=>{const t=Math.min(90,Math.ceil(w.firm!.qual+6));return{t:Lt`Firmanın işçilik kalitesini ${t} yap`,base:w.firm!.qual,target:t,cash:scale(w)*.03,rep:1,months:30};}},
 {k:'kira',ok:(w)=>hasF(w)&&st(w)>=3,mk:(w)=>{const n=w.rentals.reduce((a,r)=>a+r.n,0);return{t:Lt('Kiraya vermek için bir daire elinde tut'),base:n,target:n+1,cash:0,rep:1,months:30};}},
];
function progress(w:World,g:Goal){const v=val(w,g.k);if(g.k==='kazasiz')return v>g.base?-1:clamp(1-(g.until-w.m)/12,0,1);if(g.k==='borc')return g.base<=0?1:clamp(1-v/g.base,0,1);
 if(g.k==='kasa'||g.k==='birikim')return clamp(v/g.target,0,1);const d=g.target-g.base;return d<=0?1:clamp((v-g.base)/d,0,1);}
export function goalProg(w:World,g:Goal){return progress(w,g);}
function newGoal(w:World,have:Goal[]):Goal|null{const ks=new Set(have.map(g=>g.k));const c=GTS.filter(t=>!ks.has(t.k)&&t.ok(w));if(!c.length)return null;const t=pick(w,c);const m=t.mk(w);
 return{id:t.k+w.m,k:t.k,t:m.t,base:m.base,target:m.target,until:w.m+m.months,cash:Math.round(m.cash/100)*100,rep:m.rep};}
export function goalsMonth(w:World){const G:Goal[]=w.flags.goals||(w.flags.goals=[]);
 for(const g of G.slice()){if(g.done){if(w.m-g.done>=1)G.splice(G.indexOf(g),1);continue;}const p=progress(w,g);
  if(p>=1){g.done=w.m;if((g as any).weekly)(w.flags.rozet=w.flags.rozet||[]).push(Lt`Haftalık mücadele ${(g as any).weekly%100}. hafta`);if(g.cash)cash(w,g.cash);if(g.rep&&w.firm)rep(w,g.rep);w.flags.goalN=(w.flags.goalN||0)+1;w.flags.goalToast=g.t+(g.cash?` · +${money(g.cash)}`:'')+(g.rep?Lt` · itibar +${g.rep}`:'');log(w,Lt`Defterden bir hedef tamam: ${g.t}.`,'iyi');}
  else if(p<0||w.m>=g.until){G.splice(G.indexOf(g),1);}}
 // firma kurulunca işçi hedefleri anlamsızlaşır
 for(const g of G.slice())if(!g.done&&hasF(w)&&['rutbe','birikim','firma'].includes(g.k))G.splice(G.indexOf(g),1);
 while(G.filter(g=>!g.done&&!(g as any).weekly).length<3){const n=newGoal(w,G);if(!n)break;G.push(n);}}

// ---------------------------------------------------------------- Şehrin müteahhitleri
const SUF=[Lt('Yapı'),Lt('İnşaat'),Lt('Grup'),Lt('Yapı Kooperatifi'),Lt('Mimarlık İnşaat'),Lt('Holding')];
function bgFirms(w:World){if(!w.flags.firmlar){const used=new Set([w.surname,w.rival.name.split(' ')[0],...w.rivals.map(r=>r.name.split(' ')[0])]);const L:{n:string;s:number}[]=[];
  for(let i=0;i<6;i++){let s=pick(w,SURNAMES);let k=0;while(used.has(s)&&k++<20)s=pick(w,SURNAMES);used.add(s);L.push({n:s+' '+SUF[i%SUF.length],s:ri(w,1,6)+i*2});}w.flags.firmlar=L;}return w.flags.firmlar as {n:string;s:number}[];}
export function ranking(w:World){const L:{n:string;s:number;me?:boolean;p:number}[]=[];
 L.push({n:w.rival.name,s:w.rival.stage,p:w.rival.stage*10+3});for(const r of w.rivals)L.push({n:r.name,s:r.stage,p:r.stage*10+(r.name.length%5)});
 for(const f of bgFirms(w))L.push({n:f.n,s:f.s,p:f.s*10+(f.n.length%4)});
 if(w.firm)L.push({n:w.firm.name,s:w.firm.stage,p:w.firm.stage*10+w.firm.rep/20,me:true});
 L.sort((a,b)=>b.p-a.p);return L;}
export function myRank(w:World){const L=ranking(w);const i=L.findIndex(x=>x.me);return i<0?0:i+1;}
export function rankMonth(w:World){if(!w.firm)return;if(mon(w)===0)for(const f of bgFirms(w)){if(chance(w,.22))f.s=Math.min(LAST-2,f.s+1);if(w.econ.phase==='kriz'&&chance(w,.25))f.s=Math.max(0,f.s-1);}
 const r=myRank(w);const old=w.flags.sira||99;if(r<old&&r<=5&&w.m-(w.flags.siraM??-99)>=24){w.flags.siraM=w.m;w.cards.push({id:'_sira',a:{r,n:w.firm.name}});}w.flags.sira=r;}
export function rankBonus(w:World){const r=w.flags.sira||99;return r===1?.06:r<=3?.03:0;}
def({id:'_sira',kind:'iyi',title:(w,a)=>a.r===1?Lt('Gazete manşeti: Şehrin bir numarası'):Lt('Gazete: Büyükler ligine bir isim daha'),
 text:(w,a)=>Lt`${CITIES[w.city]?.n||Lt('Şehir')} gazetesi bu sabah yazdı: "${a.n} artık şehrin ${a.r}. büyük müteahhit firması." ${a.r===1?Lt('Artık herkes senin ne yapacağına bakıyor. İhalede adın bir adım önde.'):Lt('Belediyede, bankada, arsa sahibinin kapısında adın daha çabuk tanınıyor.')}`,
 o:(w,a)=>[{t:Lt('Gazeteyi çerçeveletip ofise as'),f:(w)=>{rep(w,a.r===1?2:1);return Lt('Bekleme salonunda duvarda duruyor. Gelen her müşteri okuyor.');}},
  {t:Lt('Aldırma, işe bak'),f:(w)=>{if(w.firm)w.firm.qual=Math.min(95,w.firm.qual+1);return Lt('Ustalar duydu, sesini çıkarmadı. Ertesi gün iş yine sabah yedide başladı.');}}]});

// ---------------------------------------------------------------- Yeni hikâye kartları (12)
def({id:'esnaf_bakkal',kind:'not',gap:90,c:(w)=>w.buildings.length>0,mk:(w)=>({b:pick(w,w.buildings).name}),title:()=>Lt('Bakkal Rıza\'nın veresiye defteri'),
 text:(w,a)=>Lt`${a.b} binasının altındaki bakkal, sitenin kirası yüzünden kepenk kapatmak üzere. "Senin binan, senin mahallen" diyor.`,
 o:(w,a)=>[{t:Lt`Bir yıl kirasını sen karşıla (${money(scale(w)*.006)})`,off:w.cash<scale(w)*.006,f:(w)=>{cash(w,-scale(w)*.006);rep(w,1);hatir(w,3);return Lt('Bakkal açık kaldı. Mahallede "insanlığı var" diye konuşuluyor.');}},
  {t:Lt('Ticaret bu, karışmam'),f:(w)=>Lt('Kepenk indi. Yerine zincir market açıldı; ışıkları gece de yanıyor.')}]});
def({id:'dugun_davet',kind:'iyi',gap:80,c:(w)=>w.firm!==null&&(w.firm.masters||[]).length>0,mk:(w)=>({m:pick(w,w.firm!.masters).name}),title:(w,a)=>Lt`${a.m} oğlunu evlendiriyor`,
 text:(w,a)=>Lt`${a.m} Usta düğün davetiyesini iki eliyle uzattı. Köyde, mevsimin en güzel haftasında. Şantiye bir gün aksar.`,
 o:(w,a)=>[{t:Lt('Git, takı tak, halaya dur'),f:(w)=>{cash(w,-scale(w)*.003);stress(w,-6);if(w.firm)w.firm.qual=Math.min(95,w.firm.qual+2);return Lt('Gece yarısı davulun önünde döndün. Ustalar ertesi hafta daha erken geldi.');}},
  {t:Lt('Zarf gönder, şantiyede kal'),f:(w)=>{cash(w,-scale(w)*.002);return Lt('Zarf ulaştı. Usta teşekkür etti ama bir şey kırıldı gibi.');}}]});
def({id:'bayram_ikramiye',kind:'not',gap:110,c:(w)=>hasF(w)&&[3,6].includes(mon(w)),title:()=>Lt('Bayram geliyor'),
 text:()=>Lt('Şantiyede herkes memleketi konuşuyor. Ustabaşı soruyor: "Bu bayram ikramiye var mı patron?"'),
 o:(w)=>[{t:Lt`Herkese ikramiye ver (${money(scale(w)*.01)})`,off:w.cash<scale(w)*.01,f:(w)=>{cash(w,-scale(w)*.01);if(w.firm)w.firm.qual=Math.min(95,w.firm.qual+3);stress(w,-3);return Lt('Bayram dönüşü kimse eksik değildi. İş hızlandı.');}},
  {t:Lt('Bu yıl olmaz, iş sıkışık'),f:(w)=>{if(w.firm)w.firm.qual=Math.max(10,w.firm.qual-2);return Lt('Üç kişi bayramdan dönmedi. Kalanlar gözünü kaçırıyor.');}}]});
def({id:'eski_arkadas',kind:'not',gap:9999,c:(w)=>hasF(w)&&st(w)>=4&&w.gen===1,title:()=>Lt('Amelelikten eski bir arkadaş'),
 text:(w)=>Lt`İlk şantiyede beraber harç taşıdığın Hüseyin kapında. Yüzü kırışmış, elleri aynı. "${pl(w).name}, iş var mı?" diyor.`,
 o:()=>[{t:Lt('Kendi şantiyende ustabaşı yap'),f:(w)=>{if(w.firm){w.firm.masters=w.firm.masters||[];w.firm.masters.push({id:w.nid++,name:Lt('Hüseyin'),tr:'betoncu',by:w.m-12*age(w,pl(w)),sk:58,loy:95,since:w.m});}stress(w,-3);return Lt('İlk gün herkesten önce geldi. "Seni de böyle başlarken gördüm" dedi ustalara.');}},
  {t:Lt('Biraz para ver, gönder'),f:(w)=>{cash(w,-scale(w)*.002);return Lt('Teşekkür etti. Kapıdan çıkarken dönüp baktı.');}}]});
def({id:'gazeteci_roportaj',kind:'not',gap:100,c:(w)=>hasF(w)&&st(w)>=6,title:()=>Lt('Gazeteci röportaj istiyor'),
 text:()=>Lt('Yerel gazete "şehri inşa edenler" dizisi hazırlıyor. Muhabir soruyor: "Başarınızın sırrı ne?"'),
 o:()=>[{t:Lt('"Sağlam beton, verilen söz"'),f:(w)=>{rep(w,1);return Lt('Manşet: "Söz senet, beton sağlam." Telefonlar çaldı.');}},
  {t:Lt('"Doğru insanları tanımak"'),f:(w)=>{hatir(w,3);rep(w,-1);return Lt('Okuyan anladı. Bazı kapılar açıldı, bazı müşteriler küstü.');}},
  {t:Lt('Röportaj vermem'),f:()=>Lt('Muhabir omuz silkti. Dizide adın geçmedi.')}]});
def({id:'cocuk_santiye',kind:'iyi',gap:9999,c:(w)=>hasF(w)&&kids(w,pl(w)).some(k=>alive(k)&&age(w,k)>=8&&age(w,k)<=12),mk:(w)=>({k:kids(w,pl(w)).filter(k=>age(w,k)>=8&&age(w,k)<=12)[0].id}),
 title:(w,a)=>Lt`${w.people[a.k].name} şantiyeye gelmek istiyor`,text:(w,a)=>Lt`${w.people[a.k].name} okul tatilinde baretini kendisi yapmış: kartondan, sarıya boyamış. "Baba, ben de geleyim mi?"`,
 o:(w,a)=>[{t:Lt('Al yanına, bir gün şantiyeyi gezdir'),f:(w)=>{const k=w.people[a.k];k.bond=Math.min(100,k.bond+10);k.work=Math.min(100,(k.work||0)+8);return Lt('Akşam yemekte vinçten, betondan başka bir şey konuşmadı.');}},
  {t:Lt('Şantiye çocuk yeri değil'),f:(w)=>{const k=w.people[a.k];k.edu=Math.min(100,k.edu+4);return Lt('Kartondan bareti odasının duvarına astı.');}}]});
def({id:'mahalle_parki',kind:'not',gap:140,c:(w)=>hasF(w)&&st(w)>=5,title:()=>Lt('Mahalleli park istiyor'),
 text:()=>Lt('Yaptığın sitenin karşısındaki boş arsa çöplük olmuş. Muhtar imza listesiyle geldi: "Bir park yapsan, adını veririz."'),
 o:(w)=>[{t:Lt`Parkı yap (${money(scale(w)*.02)})`,off:w.cash<scale(w)*.02,f:(w)=>{cash(w,-scale(w)*.02);rep(w,3);w.flags.park=(w.flags.park||0)+1;return Lt('Çocuk sesleri. Tabelada soyadın yazıyor. Satışlar da biraz hızlandı.');}},
  {t:Lt('Belediyenin işi'),f:(w)=>{rep(w,-1);return Lt('Çöplük duruyor. Müşteriler binayı gezerken pencereden bakmamaya çalışıyor.');}}]});
def({id:'kar_yagdi',kind:'kotu',gap:100,c:(w)=>hasF(w)&&[0,1,11].includes(mon(w))&&w.projects.some(p=>p.status==='insa'),title:()=>Lt('Kar bastırdı'),
 text:()=>Lt('Gece kar yağdı, sabah termometre eksi sekiz. Beton dökülecek gündü. Şantiye şefi bekliyor.'),
 o:(w)=>[{t:Lt`Antifriz katkı, ısıtıcı, battaniye (${money(scale(w)*.004)})`,off:w.cash<scale(w)*.004,f:(w)=>{cash(w,-scale(w)*.004);return Lt('Beton tuttu. Ustalar sobanın başında çay içti.');}},
  {t:Lt('Dökümü ertele'),f:(w)=>{for(const p of w.projects)if(p.status==='insa')p.prog=Math.max(0,p.prog-.015);return Lt('İki hafta kayıp. Ama donmuş beton dökmedin.');}},
  {t:Lt('Dök gitsin, bir şey olmaz'),f:(w)=>{const p=w.projects.find(x=>x.status==='insa');if(p)p.defects.push({trade:'beton',txt:Lt('Donmuş beton'),sev:8,found:false});return Lt('Döküldü. Kimse bir şey demedi. Henüz.');}}]});
def({id:'mimar_ogrenci',kind:'iyi',gap:9999,c:(w)=>hasF(w)&&st(w)>=7,title:()=>Lt('Stajyer mimar'),
 text:()=>Lt('Mimarlık son sınıf öğrencisi Elif staj istiyor. Çizimleri iddialı: cumbalı cepheler, ortak bahçeler.'),
 o:()=>[{t:Lt('Al, fikirlerini dinle'),f:(w)=>{if(w.firm)w.firm.qual=Math.min(95,w.firm.qual+2);rep(w,1);w.flags.stajyer=1;return Lt('İlk projede bahçeyi onun dediği gibi yaptın. Daireler daha çabuk satıldı.');}},
  {t:Lt('Bizim işimiz beton, sanat değil'),f:()=>Lt('Elif başka bir firmaya gitti. Birkaç yıl sonra adını dergilerde gördün.')}]});
def({id:'komsu_catlak',kind:'kotu',gap:120,c:(w)=>w.projects.some(p=>p.status==='insa'&&p.floors>=5),title:()=>Lt('Komşu binada çatlak'),
 text:()=>Lt('Yan apartmanın yöneticisi kapıda: "Sizin kazıdan sonra merdiven boşluğunda çatlak çıktı!" Elinde telefonla çekilmiş fotoğraflar.'),
 o:(w)=>[{t:Lt`Bilirkişi getir, gerekirse onar (${money(scale(w)*.008)})`,off:w.cash<scale(w)*.008,f:(w)=>{cash(w,-scale(w)*.008);rep(w,1);return Lt('Çatlak sıvadaymış, taşıyıcıda değil. Yine de onardın. Yönetici sana çay ikram etti.');}},
  {t:Lt('Bizden değil, eski bina'),f:(w)=>{if(chance(w,.4)){cash(w,-scale(w)*.02);rep(w,-2);return Lt('Mahkemeye gitti. Bilirkişi kazıyı suçladı. Hem tazminat hem kötü ad.');}return Lt('Yönetici söylendi ama bir şey yapmadı.');}}]});
def({id:'yagmur_su',kind:'not',gap:110,c:(w)=>w.buildings.some(b=>b.state==='ayakta'&&b.owner===w.surname),mk:(w)=>({b:pick(w,w.buildings.filter(b=>b.state==='ayakta'&&b.owner===w.surname)).name}),title:(w,a)=>Lt`${a.b}: bodrumu su bastı`,
 text:(w,a)=>Lt`Sağanaktan sonra ${a.b} binasının bodrumunu su bastı. Site yöneticisi garantiyi hatırlatıyor.`,
 o:(w)=>[{t:Lt`Drenajı yeniden yap (${money(scale(w)*.006)})`,off:w.cash<scale(w)*.006,f:(w)=>{cash(w,-scale(w)*.006);rep(w,1);return Lt('Yeni drenaj döşendi. Bir dahaki yağmurda bodrum kuru kaldı.');}},
  {t:Lt('Garanti süresi doldu'),f:(w)=>{rep(w,-2);return Lt('Sakinler bir yorum yazdı: "Bu firmadan ev almayın." Satış ofisinde birkaç kişi sordu.');}}]});
def({id:'eski_ev',kind:'not',gap:9999,c:(w)=>hasF(w)&&st(w)>=9,title:()=>Lt('Doğduğun evin önünden geçtin'),
 text:(w)=>Lt`Yolun düştü. Çocukluğunun evi hâlâ orada, ${w.flags.koy?Lt('köyün girişinde'):Lt('mahallenin dibinde')}. Kiremitleri kırık, kapısı kilitli.`,
 o:(w)=>[{t:Lt`Satın al, aslına uygun onar (${money(scale(w)*.015)})`,off:w.cash<scale(w)*.015,f:(w)=>{cash(w,-scale(w)*.015);stress(w,-10);w.flags.eskiEv=1;return Lt('Bahar geldiğinde avludaki asma yeniden yeşerdi. Bazı akşamlar oraya gidip oturuyorsun.');}},
  {t:Lt('Durup bir süre baktın'),f:(w)=>{stress(w,-3);return Lt('Arabaya bindin. Radyoyu açmadın.');}}]});
export function v6Month(w:World){goalsMonth(w);rankMonth(w);}

// ---------------------------------------------------------------- usta ünvanları
export const UNVAN=(sk:number)=>sk<55?Lt('Usta'):sk<70?Lt('Kıdemli usta'):sk<82?Lt('Başusta'):Lt('Efsane usta');
/** Bitirilen her projede ustabaşları tecrübe kazanır; ünvan atlayınca haber verilir. Beceri işçilik kalitesine zaten yansır. */
export function mastersGain(w:World){if(!w.firm)return;for(const m of w.firm.masters||[]){const a=UNVAN(m.sk);m.sk=Math.min(95,m.sk+1.5);const b=UNVAN(m.sk);if(a!==b){log(w,Lt`${m.name} Usta artık ${b}.`,'iyi');w.flags.goalToast=Lt`${m.name} Usta ünvan aldı: ${b}`;if(b===Lt('Efsane usta')){(w.flags.rozet=w.flags.rozet||[]).push(Lt`Efsane usta: ${m.name}`);}}}}

// ---------------------------------------------------------------- günlük seri ödülü (gerçek takvim) ve haftalık mücadele
export function dailyReward(w:World,streak:number){const d=Math.min(7,streak);w.cards.unshift({id:'_gunluk',a:{d}});}
def({id:'_gunluk',kind:'iyi',title:(w,a)=>Lt`Hoş geldin! ${a.d}. gün`,text:(w,a)=>Lt`Üst üste ${a.d} gündür şantiyedesin. ${['',Lt('Kahveler senden.'),Lt('Ustalar seni görünce sevindi.'),Lt('Tedarikçi indirim teklif etti.'),Lt('Ekip moralli.'),Lt('Bankacı selam gönderdi.'),Lt('Mahalle seni konuşuyor.'),Lt('Bir haftadır her gün buradasın: Haftanın ustası!')][a.d]} Yarın da gel, ödül büyüsün.`,
 o:(w,a)=>{const d=a.d;const c=Math.round((w.firm?scale(w)*.004:Math.max(150,w.cash*.05))*(d>=7?3:1+d*.25)/10)*10;const ind=(d===3||d===6)&&!!w.firm;return[{t:ind?Lt(`Malzemede 3 ay %10 indirim al`):d===5?Lt('Ekibe moral: işçilik kalitesi +2'):`${money(c)} al`,f:(w)=>{
  if(ind){w.flags.indirimUntil=w.m+3;return Lt('Tedarikçi üç ay boyunca %10 indirimle çalışacak.');}
  if(d===5){if(w.firm)w.firm.qual=Math.min(95,w.firm.qual+2);else for(const k in w.skills)w.skills[k as keyof typeof w.skills]=Math.min(100,w.skills[k as keyof typeof w.skills]+1);return Lt('Çaylar senden, ekip bugün şarkı söyleyerek çalıştı.');}
  cash(w,c);if(d>=7){(w.flags.rozet=w.flags.rozet||[]).push(Lt('Haftanın ustası'));}return d>=7?Lt`Haftanın ustası rozeti ve ${money(c)} senin.`:Lt`${money(c)} kasaya girdi.`;}}];}});
export function addWeekly(w:World,wk:number){const G:Goal[]=w.flags.goals||(w.flags.goals=[]);if(G.some(g=>(g as any).weekly===wk))return;for(const g of G.slice())if((g as any).weekly&&!g.done)G.splice(G.indexOf(g),1);
 const ks=new Set(G.map(g=>g.k));const c=GTS.filter(t=>!ks.has(t.k)&&t.ok(w)&&!['rutbe','firma'].includes(t.k));if(!c.length)return;const t=pick(w,c);const m=t.mk(w);
 G.unshift({id:'h'+wk,k:t.k,t:m.t,base:m.base,target:m.target,until:w.m+Math.max(12,m.months),cash:Math.round((m.cash*2||scale(w)*.02)/100)*100,rep:m.rep+1,weekly:wk} as any);}
