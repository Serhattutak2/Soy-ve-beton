import {Lt} from './i18n';
// Oyun verileri. Para sabit değerlidir: yıllar geçse de 1 ₺ aynı alım gücünü gösterir.
export const M2_PRICE=1400;
export const priceMul=(mul:number)=>.7+.3*mul;
export const landShare=(mul:number)=>.27+.2*mul;
export const MATS:Record<string,{n:string;u:string;p:number}>={
 demir:{n:Lt('Demir'),u:'ton',p:900},cimento:{n:Lt('Çimento'),u:'ton',p:110},kum:{n:Lt('Kum'),u:'m³',p:20},cakil:{n:Lt('Çakıl'),u:'m³',p:18},tugla:{n:Lt('Tuğla'),u:'adet',p:.6},kereste:{n:Lt('Kereste'),u:'m³',p:400},
 yalitim:{n:Lt('Yalıtım'),u:'m²',p:15},kiremit:{n:Lt('Kiremit'),u:'m²',p:3},dograma:{n:Lt('Kapı ve pencere'),u:'adet',p:60},elektrik:{n:Lt('Elektrik malzemesi'),u:Lt('takım'),p:20},tesisat:{n:Lt('Tesisat malzemesi'),u:Lt('takım'),p:30},seramik:{n:Lt('Seramik'),u:'m²',p:12},parke:{n:Lt('Parke'),u:'m²',p:18},boya:{n:Lt('Boya'),u:'kg',p:3}};
export const CREWS:Record<string,{n:string;y:number;sk:string}>={
 isci:{n:Lt('Düz işçi'),y:32,sk:'duvar'},hafriyat:{n:Lt('Kepçe operatörü'),y:70,sk:'beton'},kalipci:{n:Lt('Kalıpçı'),y:62,sk:'kalip'},demirci:{n:Lt('Demirci'),y:62,sk:'demir'},betoncu:{n:Lt('Betoncu'),y:52,sk:'beton'},duvarci:{n:Lt('Duvarcı'),y:58,sk:'duvar'},
 sivaci:{n:Lt('Sıvacı'),y:58,sk:'ince'},tesisatci:{n:Lt('Tesisatçı'),y:72,sk:'ince'},elektrikci:{n:Lt('Elektrikçi'),y:74,sk:'ince'},seramikci:{n:Lt('Seramikçi'),y:70,sk:'ince'},boyaci:{n:Lt('Boyacı'),y:52,sk:'ince'},marangoz:{n:Lt('Marangoz'),y:68,sk:'ince'}};
export interface ItemDef{id:string;n:string;ph:string;tr:string;md:number;mats:Record<string,number>;fee:number;wait:number;st?:number;gate?:(s:Stage)=>boolean;}
const I=(id:string,n:string,ph:string,tr:string,md:number,mats:Record<string,number>={},fee=0,wait=0,st=0,gate?:(s:Stage)=>boolean):ItemDef=>({id,n,ph,tr,md,mats,fee,wait,st,gate});
export const PHASES:Record<string,string>={haz:Lt('Hazırlık'),kaba:Lt('Kaba inşaat'),dis:Lt('Dış kabuk'),tes:Lt('Tesisat'),ince:Lt('İnce iş'),tes2:Lt('Teslim')};
export const ITEMS:ItemDef[]=[
 I('etut',Lt('Zemin etüdü'),'haz','',0,{},2,.5,1),I('proje',Lt('Mimari ve statik proje'),'haz','',0,{},5,.8),I('ruhsat',Lt('Yapı ruhsatı'),'haz','',0,{},3,1.2),I('kurulum',Lt('Şantiye kurulumu'),'haz','isci',.05,{kereste:.004}),I('hafriyat',Lt('Hafriyat'),'haz','hafriyat',.08,{},4),
 I('temel',Lt('Temel betonu'),'kaba','betoncu',.08,{cimento:.06,kum:.05,cakil:.08,demir:.006},0,0,3),I('yalitim',Lt('Temel su yalıtımı'),'kaba','isci',.03,{yalitim:.15},0,0,1),I('kalip',Lt('Kolon ve döşeme kalıbı'),'kaba','kalipci',.35,{kereste:.012},0,0,1),I('demir',Lt('Demir bağlama'),'kaba','demirci',.3,{demir:.04},0,0,4),I('beton',Lt('Beton dökümü'),'kaba','betoncu',.12,{cimento:.12,kum:.1,cakil:.15},0,0,4),I('merdiven',Lt('Merdiven'),'kaba','kalipci',.05,{demir:.002,cimento:.01}),
 I('duvar',Lt('Duvar örme'),'dis','duvarci',.3,{tugla:40,cimento:.02,kum:.03},0,0,1),I('cati',Lt('Çatı'),'dis','marangoz',.06,{kereste:.006,kiremit:.25}),I('pencere',Lt('Pencere montajı'),'dis','marangoz',.05,{dograma:.12}),I('cephe',Lt('Dış cephe ve mantolama'),'dis','sivaci',.1,{yalitim:.2,cimento:.015}),I('korkuluk',Lt('Balkon korkuluğu'),'dis','demirci',.02,{demir:.002}),
 I('elektrik',Lt('Elektrik tesisatı'),'tes','elektrikci',.08,{elektrik:.25}),I('su',Lt('Su tesisatı'),'tes','tesisatci',.07,{tesisat:.2}),I('gaz',Lt('Doğal gaz'),'tes','tesisatci',.03,{tesisat:.08}),I('kalorifer',Lt('Kalorifer'),'tes','tesisatci',.05,{tesisat:.15}),I('asansor',Lt('Asansör'),'tes','',0,{},6,.8,0,s=>s.flats>=8),I('yangin',Lt('Yangın tesisatı'),'tes','tesisatci',.02,{tesisat:.05},0,0,0,s=>s.m2>=1200),
 I('siva',Lt('İç sıva'),'ince','sivaci',.2,{cimento:.02,kum:.04}),I('sap',Lt('Şap'),'ince','sivaci',.06,{cimento:.015,kum:.03}),I('seramik',Lt('Seramik'),'ince','seramikci',.1,{seramik:.5}),I('parke',Lt('Parke'),'ince','marangoz',.04,{parke:.6}),I('boya',Lt('Boya'),'ince','boyaci',.07,{boya:.25}),I('mutfak',Lt('Mutfak ve banyo'),'ince','marangoz',.04,{dograma:.05}),I('kapi',Lt('İç kapılar'),'ince','marangoz',.03,{dograma:.06}),
 I('cevre',Lt('Çevre düzeni'),'tes2','isci',.03,{},1),I('denetim',Lt('Yapı denetim'),'tes2','',0,{},2,.6),I('iskan',Lt('İskân'),'tes2','',0,{},2,1)];
const BASE_IDS=ITEMS.map(i=>i.id);
/** Bina tipine özgü iş kalemleri: AVM'nin yürüyen merdiveni, kulenin çekirdeği, köprünün kablosu... Uzman firmaya giden işler peşin bedel ve bekleme süresiyle yürür. */
const TI=(bt:string,...l:ItemDef[])=>{for(const x of l){(x as any).bt=bt;ITEMS.push(x);}return l.map(x=>x.id);};
export const BT_ITEMS:Record<string,string[]>={
 site:TI('site',I('site_otopark',Lt('Kapalı otopark'),'kaba','betoncu',.06,{cimento:.05,kum:.04,cakil:.06,demir:.005}),I('site_havuz',Lt('Havuz ve peyzaj'),'tes2','seramikci',.03,{cimento:.01,seramik:.1},8,1),I('site_guvenlik',Lt('Güvenlik, kamera ve jeneratör'),'tes2','',0,{},4,.6)),
 belediye:TI('belediye',I('istinat',Lt('İstinat duvarı'),'kaba','betoncu',.04,{cimento:.04,demir:.004,cakil:.04}),I('kaldirim',Lt('Kaldırım, bordür ve aydınlatma'),'tes2','isci',.04,{cimento:.02,kum:.04,elektrik:.05})),
 toplu:TI('toplu',I('altyapi',Lt('Altyapı: yol, kanalizasyon, içme suyu'),'haz','hafriyat',.05,{cimento:.02,cakil:.05},6),I('donati',Lt('Sosyal donatı: okul, cami, park'),'tes2','duvarci',.05,{tugla:8,cimento:.02},6,1)),
 kentsel:TI('kentsel',I('tahliye',Lt('Hak sahipleriyle uzlaşma ve tahliye'),'haz','',0,{},6,2),I('yikim',Lt('Eski binanın yıkımı ve moloz'),'haz','hafriyat',.04,{},3)),
 otel:TI('otel',I('otel_sprink',Lt('Sprinkler ve yangın merdiveni'),'tes','tesisatci',.03,{tesisat:.08,demir:.002}),I('otel_mutfak',Lt('Endüstriyel mutfak ve çamaşırhane'),'tes','',0,{},14,1.2),I('otel_spa',Lt('Spa ve kapalı havuz'),'ince','seramikci',.05,{seramik:.3,yalitim:.05},10),I('otel_dekor',Lt('Oda dekorasyonu ve mobilya'),'ince','marangoz',.06,{dograma:.08,parke:.2},18)),
 avm:TI('avm',I('avm_otopark',Lt('Çok katlı otopark'),'kaba','kalipci',.08,{kereste:.004,cimento:.05,demir:.006}),I('avm_cephe',Lt('Cam cephe ve tabela'),'dis','',0,{},18,1.2),I('avm_yuruyen',Lt('Yürüyen merdiven ve panoramik asansör'),'tes','',0,{},22,1.5),I('avm_hvac',Lt('Merkezi iklimlendirme'),'tes','tesisatci',.05,{tesisat:.2},12),I('avm_kiraci',Lt('Kiracı karması ve mağaza teslimi'),'tes2','',0,{},6,2)),
 rezidans:TI('rezidans',I('rez_cephe',Lt('Giydirme cephe'),'dis','',0,{},20,1.2),I('rez_akilli',Lt('Akıllı ev ve bina otomasyonu'),'tes','elektrikci',.04,{elektrik:.3},8),I('rez_lobi',Lt('Lobi, concierge ve otel hizmetleri'),'ince','seramikci',.03,{seramik:.4},10),I('rez_fitness',Lt('Fitness ve kapalı havuz'),'ince','seramikci',.03,{seramik:.2},8)),
 kule:TI('kule',I('kule_ruzgar',Lt('Rüzgâr tüneli ve deprem analizi'),'haz','',0,{},8,2),I('kule_vinc',Lt('Tırmanır kule vinç kurulumu'),'haz','isci',.01,{},6,.6),I('kule_kazik',Lt('Fore kazık ve radye temel'),'kaba','betoncu',.06,{cimento:.08,demir:.01,cakil:.08},10,1),I('kule_cekirdek',Lt('Kayar kalıpla betonarme çekirdek'),'kaba','kalipci',.1,{kereste:.006,cimento:.06,demir:.012}),I('kule_cephe',Lt('Giydirme cam cephe'),'dis','',0,{},30,1.5),I('kule_asansor',Lt('Yüksek hızlı asansörler'),'tes','',0,{},24,2)),
 okul:TI('okul',I('okul_spor',Lt('Spor salonu'),'dis','kalipci',.03,{kereste:.004,cimento:.02},4),I('okul_lab',Lt('Laboratuvar, kütüphane ve sıra'),'ince','',0,{},6,.8)),
 hastane:TI('hastane',I('izolator',Lt('Sismik izolatör'),'kaba','',0,{},22,1.5),I('med_gaz',Lt('Medikal gaz tesisatı'),'tes','tesisatci',.04,{tesisat:.2},10),I('ameliyat',Lt('Ameliyathane ve temiz oda'),'ince','',0,{},26,1.5),I('hast_cihaz',Lt('Tıbbi cihaz montajı'),'tes2','',0,{},20,1.5)),
 stadyum:TI('stadyum',I('tribun',Lt('Prefabrik tribün'),'kaba','betoncu',.08,{cimento:.08,demir:.008,cakil:.06},6),I('celik_cati',Lt('Çelik çatı ve membran örtü'),'dis','',0,{},26,2),I('stad_isik',Lt('Aydınlatma ve dev ekran'),'tes','elektrikci',.03,{elektrik:.3},10),I('stad_cim',Lt('Hibrit çim ve drenaj'),'tes2','isci',.03,{kum:.1},8,1)),
 yol:TI('yol',I('yarma',Lt('Yarma ve dolgu'),'haz','hafriyat',.12,{},4),I('tunel',Lt('Tünel kazısı (NATM)'),'kaba','isci',.12,{cimento:.06,demir:.006},14,1.5),I('viyaduk',Lt('Viyadük ayakları ve kirişler'),'kaba','betoncu',.08,{cimento:.08,demir:.01,cakil:.08},6),I('asfalt',Lt('Asfalt serimi ve yol çizgisi'),'tes2','isci',.04,{cakil:.1},8,.6)),
 metro:TI('metro',I('tbm',Lt('TBM ile tünel kazısı'),'kaba','',0,{},40,4),I('istasyon',Lt('İstasyon kazısı ve kaba yapı'),'kaba','betoncu',.1,{cimento:.1,demir:.012,cakil:.1}),I('ray',Lt('Ray, katener ve sinyalizasyon'),'tes','elektrikci',.05,{elektrik:.3,demir:.004},20,1.5),I('m_yuruyen',Lt('İstasyon yürüyen merdivenleri'),'tes','',0,{},10,1)),
 kopru:TI('kopru',I('kopru_kazik',Lt('Deniz kazıkları ve keson'),'kaba','betoncu',.08,{cimento:.08,demir:.01},12,1.5),I('kopru_kule',Lt('Köprü kuleleri'),'kaba','kalipci',.08,{kereste:.004,cimento:.06,demir:.012}),I('kablo',Lt('Ana kablo çekimi ve askılar'),'tes','',0,{},40,3),I('tabliye',Lt('Çelik tabliye montajı'),'tes2','',0,{},30,2)),
 havalimani:TI('havalimani',I('pist',Lt('Pist, taksi yolu ve apron'),'kaba','hafriyat',.06,{cimento:.08,cakil:.12},10,1),I('atc',Lt('Hava trafik kontrol kulesi'),'kaba','kalipci',.02,{cimento:.02,demir:.003},6,.8),I('terminal',Lt('Terminal çelik çatısı'),'dis','',0,{},26,2),I('bagaj',Lt('Bagaj taşıma sistemi'),'tes','',0,{},20,1.5))};
export const BT_NAMES:Record<string,string>={konut:Lt('Apartman'),site:Lt('Site'),toplu:Lt('Toplu konut'),kentsel:Lt('Kentsel dönüşüm'),otel:Lt('Otel'),avm:'AVM',rezidans:Lt('Rezidans'),kule:Lt('Gökdelen'),okul:Lt('Okul'),hastane:Lt('Hastane'),stadyum:Lt('Stadyum'),yol:Lt('Otoyol'),metro:Lt('Metro'),kopru:Lt('Köprü'),havalimani:Lt('Havalimanı'),belediye:Lt('Belediye işi'),tadilat:Lt('Tadilat'),kurum:Lt('Kurumsal adım')};
/** Aşama → bina tipi */
export const BT_OF:string[]=['tadilat','konut','konut','konut','konut','kurum','konut','konut','belediye','toplu','site','kurum','site','kurum','okul','otel','kentsel','kurum','avm','site','toplu','hastane','site','rezidans','yol','kurum','okul','havalimani','kule','toplu','toplu','hastane','kule','hastane','stadyum','yol','metro','kopru','havalimani','kule'];
export const ITEM:Record<string,ItemDef>=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const SETS:Record<string,string[]>={full:BASE_IDS,tad:['siva','seramik','boya'],kat:['kurulum','kalip','demir','beton','duvar','cati','pencere','cephe','elektrik','su','siva','sap','seramik','boya','kapi'],kaba:['kurulum','hafriyat','temel','yalitim','kalip','demir','beton','merdiven','cevre','denetim'],kurum:[]};
const PH_ORD=['haz','kaba','dis','tes','ince','tes2'];
export const setItems=(s:Stage)=>{const base=SETS[s.set].filter(id=>!ITEM[id].gate||ITEM[id].gate!(s));const ex=s.bt&&s.set!=='tad'&&s.set!=='kat'?(BT_ITEMS[s.bt]||[]):[];if(!ex.length)return base;const out:string[]=[];for(const ph of PH_ORD){out.push(...base.filter(id=>ITEM[id].ph===ph),...ex.filter(id=>ITEM[id].ph===ph));}return out;};
export function unitCost(ids:string[]){let c=0;for(const id of ids){const d=ITEM[id];c+=d.fee;c+=d.md*(d.tr?CREWS[d.tr].y*1.15:0);for(const m in d.mats)c+=d.mats[m]*MATS[m].p;}return c;}
export interface Stage{bt?:string;yd?:boolean;n:string;d:string;tier:number;mo:number;cost:number;net:number;kind:'sat'|'ihale'|'kurum';rep:number;cert:number;req:number;floors:number;flats:number;m2:number;qm:number;mm:number;set:string;shops:number;}
const S=(n:string,d:string,tier:number,mo:number,kind:Stage['kind'],m2:number,flats:number,floors:number,rep:number,req:number,set='full',qm=1,mm=1,shops=0,kcost=0):Stage=>{const o:Stage={n,d,tier,mo,cost:kcost,net:0,kind,rep,cert:0,req,floors,flats,m2,qm,mm,set,shops};if(kind!=='kurum'){o.cost=m2*unitCost(setItems(o))*qm;o.net=kind==='sat'?m2*M2_PRICE*.82*mm*.5:o.cost*1.46;}return o;};
export const TIERS=[Lt('Mahalle'),Lt('İlçe'),Lt('Şehir'),Lt('Büyük Oyuncu'),Lt('Zirve'),Lt('Dünya')];
export const STAGES:Stage[]=[
S(Lt('Sıva, boya, tadilat'),Lt('Komşunun duvarıyla başlar her şey.'),0,2,'ihale',160,0,0,0,3,'tad'),
S(Lt('Gecekondu üstüne kat'),Lt('Ruhsat soran olursa dua et.'),0,5,'ihale',140,0,2,8,2,'kat'),
S(Lt('3-4 daireli ilk bina'),Lt('Mahalle arasında kat karşılığı, adını taşıyan ilk bina.'),0,8,'sat',380,4,4,14,2),
S(Lt('6 daireli apartman'),Lt('Aynı sokakta ikinci iş, kendi usta ekibin.'),0,10,'sat',640,6,5,20,2),
S(Lt('Köşe başı apartmanı'),Lt('Altta dükkânlar. Kira da getirir, kavga da.'),0,12,'sat',1000,8,6,25,1,'full',1,1.04,4),
S(Lt('İlk ofis ve tabela'),Lt('Muhasebeci, vergi düzeni, kapıda adın.'),0,3,'kurum',0,0,0,28,1,'kurum',1,1,0,3e4),
S(Lt('10-12 daireli apartman'),Lt('Kiralık vinç ilk kez senin için dönüyor.'),1,14,'sat',1300,12,7,32,2),
S(Lt('Yan yana iki blok'),Lt('İki bina aynı anda, iki kat bela.'),1,18,'sat',2600,24,8,36,2),
S(Lt('Belediye işleri'),Lt('Kaldırım, istinat duvarı, okul onarımı.'),1,10,'ihale',1600,0,0,38,2,'kaba'),
S(Lt('Kooperatif evleri'),Lt('Üyeler, aidatlar, bitmeyen toplantılar.'),1,24,'ihale',4400,40,6,42,1),
S(Lt('30 dairelik küçük site'),Lt('İlk kez bahçe duvarının içi senin.'),1,26,'sat',3400,30,6,45,1,'full',1.04,1.08),
S(Lt('Kendi kamyon ve kepçelerin'),Lt('Kiradan kurtuluş, bakımın başlangıcı.'),1,6,'kurum',0,0,0,46,1,'kurum',1,1,0,4e5),
S(Lt('60-100 daireli havuzlu site'),Lt('Broşürü olan ilk işin.'),2,30,'sat',11000,90,10,50,2,'full',1.1,1.2),
S(Lt('Satış ofisi ve reklam'),Lt('Maketten satış, televizyonda yüzün.'),2,4,'kurum',0,0,0,52,1,'kurum',1,1,0,5e5),
S(Lt('Devlet okulu ve sağlık ocağı'),Lt('Hakediş geç gelir ama gelir.'),2,20,'ihale',6000,0,4,55,1),
S(Lt('Küçük otel'),Lt('İnşaat bitince işletme derdi başlar.'),2,26,'sat',9000,60,9,57,1,'full',1.25,1.4),
S(Lt('İlk kentsel dönüşüm'),Lt('On iki malik, on iki ayrı dert.'),2,30,'sat',14000,120,12,60,1),
S(Lt('Kendi hazır beton santralin'),Lt('Betonuna artık kimseye sormadan güvenirsin.'),2,18,'kurum',0,0,0,62,1,'kurum',1,1,0,5e6),
S(Lt('İş hanı ya da küçük AVM'),Lt('Kiracı bulmak binayı dikmekten zor.'),2,30,'sat',30000,0,10,64,1,'full',1.3,1.5,80),
S(Lt('Devlet arazisi ihalesi'),Lt('Kârı devletle paylaşırsın, sırtın yere gelmez.'),3,36,'sat',36000,300,14,66,1,'full',1.1,1.15),
S(Lt('500-1000 konutluk toplu konut'),Lt('Binlerce aile, binlerce şikâyet.'),3,44,'sat',90000,800,12,68,1),
S(Lt('Hastane ya da kampüs'),Lt('Şartnamesi kitap gibi, denetimi sert.'),3,44,'ihale',50000,0,8,70,1,'full',1.5),
S(Lt('Büyük konut projesi'),Lt('Okuluyla çarşısıyla bir mahalle.'),3,54,'sat',150000,1200,18,73,1,'full',1.2,1.25),
S(Lt('İlk rezidans'),Lt('Lobide kahve, asansörde parfüm kokusu.'),3,48,'sat',45000,300,28,75,1,'full',2.2,2.6),
S(Lt('Yol, viyadük, köprü'),Lt('Ayakların yere değmeyen işler.'),3,44,'ihale',120000,0,0,77,1,'kaba',2),
S(Lt('Holdingleşme, halka arz'),Lt('Artık bir şirket değil, borsada bir kod.'),4,12,'kurum',0,0,0,80,1,'kurum',1,1,0,6e7),
S(Lt('Yurt dışı ihaleleri'),Lt('Başka ülke, başka kur, başka bela.'),4,48,'ihale',180000,0,14,82,1,'full',1.3),
S(Lt('Havalimanı ya da liman ortaklığı'),Lt('Ortak bulamayan ayakta kalamaz.'),4,72,'ihale',400000,0,6,84,1,'full',1.4),
S(Lt('Şehrin en yüksek kulesi'),Lt('Dedenin sözü burada tutulur.'),4,90,'sat',120000,500,64,86,1,'full',3,3.4),
S(Lt('Sıfırdan yeni bir şehir'),Lt('Bir hanedanın son imzası sandın. Değilmiş.'),4,120,'sat',300000,2800,30,90,1,'full',1.3,1.3),
S(Lt('Kafkasya\'da toplu konut'),Lt('Başka dil, başka kur, aynı beton.'),5,40,'sat',120000,1000,16,91,1,'full',1.2,1.3),
S(Lt('Afrika\'da hastane ve okullar'),Lt('Malzeme gemiyle gelir, sıtma uçakla.'),5,36,'ihale',60000,0,4,92,1,'full',1.3),
S(Lt('Körfez\'de otel kulesi'),Lt('Kum fırtınası, 50 derece, cezalı teslim tarihi.'),5,54,'ihale',90000,0,55,93,1,'full',2.6),
S(Lt('Şehir hastanesi'),Lt('Kamu-özel ortaklığı: yirmi beş yıl kira garantisi, yirmi beş yıl tartışma.'),5,50,'ihale',250000,0,10,94,1,'full',1.6),
S(Lt('Stadyum'),Lt('Çatısı açılır, tribünü kapanmaz.'),5,42,'ihale',80000,0,6,95,1,'full',1.8),
S(Lt('Otoyol ve tünel'),Lt('Dağın içinden geçen yol, bütçenin içinden de geçer.'),5,60,'ihale',400000,0,0,96,1,'kaba',1.5),
S(Lt('Metro hattı'),Lt('Şehrin altında, herkesin gözünün önünde.'),5,72,'ihale',300000,0,0,97,1,'kaba',2.4),
S(Lt('Asma köprü'),Lt('İki yakayı bağlarsın. Adın kazığa kazınır.'),5,84,'ihale',200000,0,0,98,1,'kaba',4),
S(Lt('Ülkenin en büyük havalimanı'),Lt('Konsorsiyumsuz düşünülemez, siyasetsiz hiç.'),5,96,'ihale',900000,0,5,99,1,'full',1.8),
S(Lt('Hanedan kuleleri'),Lt('Şehrin siluetinde soyadın. Bu kez gerçekten son imza.'),5,120,'sat',500000,3500,80,100,1,'full',3,3.6),
];
for(const i of[26,30,31,32])STAGES[i].yd=true;
STAGES[16].mm*=1.15;STAGES.forEach((o,i)=>{o.bt=BT_OF[i];if(o.kind!=='kurum'){o.cost=o.m2*unitCost(setItems(o))*o.qm;o.net=o.kind==='sat'?o.m2*M2_PRICE*.82*o.mm*.5:o.cost*1.46;}});
export const LAST=STAGES.length-1;
STAGES[0].net=STAGES[0].cost*1.8;STAGES[1].net=STAGES[1].cost*1.7;
for(const[i,r]of[[3,3],[6,3],[7,3],[10,2],[12,3],[16,2],[19,2],[20,2],[22,2]])STAGES[i].req=r;
export const CERT=['H','G','F','E','D','C','B','A'];
export const CERT_EXP=[0,4e5,2e6,8e6,3e7,12e7,3e8,12e8];
export const CERT_M2=[800,2500,6000,15000,45000,170000,400000,1e12];
export const SUPPLIERS=[{n:Lt('Ucuzcu Hasan'),d:Lt('%12 ucuz, faturası ve kalitesi şüpheli'),mul:.88,due:0},{n:Lt('Güven Yapı Market'),d:Lt('Piyasa fiyatı, peşin, sağlam'),mul:1,due:0},{n:Lt('Vadeci Kemal'),d:Lt('%6 pahalı, ödeme 4 ay sonra'),mul:1.06,due:4}];
export const RANKS=[Lt('Amele'),Lt('Kalfa'),Lt('Usta'),Lt('Ustabaşı')];
export const WAGE=[800,1200,1900,2800];
export const TRADES:Record<string,string>={demir:Lt('Demir'),beton:Lt('Beton'),kalip:Lt('Kalıp'),duvar:Lt('Duvar'),ince:Lt('İnce iş')};
export const DEFECTS:Record<string,string[]>={
 demir:[Lt('Etriye aralıkları açılmış'),Lt('Paslı demir kolona girmiş'),Lt('Filiz boyu kısa kesilmiş'),Lt('Kirişte demir eksik bağlanmış')],
 beton:[Lt('Betona su katılmış'),Lt('Vibratör vurulmadan döküm yapılmış'),Lt('Kür yapılmadan kalıp sökülmüş'),Lt('Kolon dibinde boşluk kalmış')],
 kalip:[Lt('Kalıp şişmiş, kolon kaçık'),Lt('Payanda erken alınmış'),Lt('Döşeme eğri çıkmış')],
 duvar:[Lt('Duvar bağı atlanmış'),Lt('Yangın merdiveni duvarı eksik'),Lt('Tuğlalar suya batırılmadan örülmüş')],
 ince:[Lt('Su yalıtımı atlanmış'),Lt('Tesisat betona gömülü bırakılmış'),Lt('Elektrik kablosu ince seçilmiş')],
};
export const EVENINGS:Record<string,{n:string;d:string}>={
 ek:{n:Lt('Ek iş'),d:Lt('Para gelir, beden öder.')},okul:{n:Lt('Akşam okulu'),d:Lt('Bilgi ve yükselme hızı.')},kahve:{n:Lt('Kahvehane'),d:Lt('Hatır ve iş haberleri.')},
 aile:{n:Lt('Aile'),d:Lt('Evdekiler seni unutmaz.')},dinlen:{n:Lt('Dinlenme'),d:Lt('Sağlık ve sinir toparlar.')}};
export const HOMES=[
 {n:Lt('Şantiye koğuşu'),p:0,r:0,c:0},{n:Lt('Kiralık bodrum'),p:0,r:180,c:1},{n:Lt('Gecekondu'),p:6e3,r:40,c:2},{n:Lt('Kiralık daire'),p:0,r:450,c:3},
 {n:Lt('Tapulu daire'),p:8e4,r:150,c:4},{n:Lt('Kendi apartmanında kat'),p:16e4,r:300,c:5},{n:Lt('Bahçeli villa'),p:9e5,r:2e3,c:6},{n:Lt('Köşk'),p:5e6,r:1e4,c:7},{n:Lt('Deniz kıyısında yalı'),p:25e6,r:4e4,c:8}];
export const CARS=[
 {n:Lt('Yok, dolmuş'),p:0,u:0,s:0},{n:Lt('Eski kamyonet'),p:5e3,u:120,s:1},{n:Lt('İkinci el sedan'),p:12e3,u:220,s:2},{n:Lt('Aile arabası'),p:35e3,u:400,s:3},
 {n:Lt('Alman sedanı'),p:12e4,u:1200,s:5},{n:Lt('Büyük SUV'),p:3e5,u:2500,s:6},{n:Lt('Makam aracı, şoförlü'),p:8e5,u:9e3,s:8},{n:Lt('İtalyan spor araba'),p:3e6,u:25e3,s:10}];
export const INV:Record<string,{n:string;d:string;min:number}>={
 altin:{n:Lt('Altın'),d:Lt('Krizde sığınak, patlamada uyur.'),min:1e3},doviz:{n:Lt('Döviz'),d:Lt('Kur fırlarsa kazandırır.'),min:1e3},borsa:{n:Lt('Borsa'),d:Lt('Patlamada uçar, krizde çakılır.'),min:2e3},
 tarla:{n:Lt('Şehir dışı tarla'),d:Lt('Yavaş değerlenir, imar gelirse katlanır.'),min:1e4},kira:{n:Lt('Kiralık daireler'),d:Lt('Düzenli kira, düşük risk.'),min:5e4}};
export const BIZ:Record<string,{n:string;d:string;p:number;inc:number;st:number}>={
 oto:{n:Lt('Oto yıkama ve lastik'),d:Lt('Küçük ama hep çalışır.'),p:8e4,inc:1200,st:3},
 otel:{n:Lt('Sahil oteli'),d:Lt('Yazın kazandırır, kışın sıkar.'),p:3e6,inc:3e4,st:12},
 ocak:{n:Lt('Taş ocağı'),d:Lt('Malzeme fiyatın %5 düşer, çevreci mahkemesi gelir.'),p:1e7,inc:8e4,st:17},
 tv:{n:Lt('Yerel gazete ve TV'),d:Lt('İtibarın daha yavaş erir.'),p:4e7,inc:2e5,st:21},
};
// terrain: sahil=deniz kıyısı, ic=ova, dag=dağ eteği. x,y: haritadaki yer. Deprem riski oyun içindir, kaba değerdir.
export interface CityDef{yd?:boolean;n:string;terrain:string;mul:number;dem:number;quake:number;winter:number;labor:number;x:number;y:number;hoods:string[];d:string;}
const Ct=(n:string,terrain:string,mul:number,dem:number,quake:number,winter:number,labor:number,lon:number,lat:number,hoods:string[],d:string):CityDef=>({n,terrain,mul,dem,quake,winter,labor,x:(lon-26)*100/19,y:(42-lat)*100/19,hoods,d});
export const CITIES:Record<string,CityDef>={
 istanbul:Ct('İstanbul','sahil',1.7,1.25,1.2,.2,1.1,29,41,['Fikirtepe','Bağcılar','Kartal','Ümraniye','Avcılar','Esenler','Maltepe','Pendik','Beylikdüzü','Şişli','Gaziosmanpaşa','Kağıthane'],Lt('Arsa çok pahalı, talep hiç bitmez, deprem riski yüksek.')),
 ankara:Ct('Ankara','ic',1.2,1.05,.45,.6,1,32.85,39.93,['Keçiören','Mamak','Etimesgut','Sincan','Dikmen','Batıkent','Demetevler','Çayyolu','Altındağ','Pursaklar'],Lt('Memur şehri. Devlet ihaleleri yakın, kışı sert.')),
 izmir:Ct('İzmir','sahil',1.4,1.12,1.15,.1,1,27.14,38.42,['Bornova','Karşıyaka','Buca','Çiğli','Bayraklı','Gaziemir','Konak','Balçova','Narlıdere'],Lt('Deniz manzarası değerli, fay hatları da yakın.')),
 bursa:Ct('Bursa','dag',1.1,1.05,1,.35,1,29.06,40.19,['Nilüfer','Osmangazi','Yıldırım','Görükle','Demirtaş','Hamitler','Çekirge'],Lt('Sanayi ve göç birlikte büyütüyor.')),
 antalya:Ct('Antalya','sahil',1.25,1.1,.7,.02,.9,30.71,36.89,['Muratpaşa','Kepez','Konyaaltı','Lara','Döşemealtı','Aksu'],Lt('Yabancı alıcı ve otel işi var, yazlar uzun.')),
 kocaeli:Ct('Kocaeli','sahil',1.05,1.02,1.35,.3,1,29.92,40.77,['İzmit','Gebze','Darıca','Körfez','Başiskele','Gölcük'],Lt('Fabrikalar, işçi konutları ve çok ciddi fay riski.')),
 adana:Ct('Adana','ic',.85,.95,.8,.02,.9,35.32,37,['Seyhan','Çukurova','Yüreğir','Sarıçam',Lt('Karataş Yolu')],Lt('Ucuz arsa, sıcak yaz, kalabalık aile evleri.')),
 mersin:Ct('Mersin','sahil',.9,.98,.5,.02,.9,34.63,36.8,['Yenişehir','Mezitli','Toroslar','Akdeniz','Tarsus'],Lt('Liman ve yazlık birlikte. Sakin bir pazar.')),
 konya:Ct('Konya','ic',.85,.97,.3,.65,.95,32.49,37.87,['Selçuklu','Meram','Karatay',Lt('Bosna Hersek'),'Sille'],Lt('Düz arazi, sağlam talep, deprem riski görece düşük.')),
 kayseri:Ct('Kayseri','dag',.85,1,.45,.8,.95,35.49,38.73,['Melikgazi','Kocasinan','Talas','Hacılar','İldem'],Lt('Tüccar şehri. Parayı sayarlar, kış uzundur.')),
 eskisehir:Ct('Eskişehir','ic',.9,.95,.65,.55,1,30.52,39.78,['Tepebaşı','Odunpazarı','Batıkent','Bağlar','Vişnelik'],Lt('Öğrenci evleri ve kiralık daire işi canlı.')),
 gaziantep:Ct('Gaziantep','ic',.85,1.02,1.1,.3,.85,37.38,37.07,['Şahinbey','Şehitkamil','İbrahimli','Karataş','Oğuzeli'],Lt('Sanayi hızlı büyüyor, usta bulmak kolay.')),
 samsun:Ct('Samsun','sahil',.75,.9,.6,.3,.95,36.33,41.29,['Atakum','İlkadım','Canik','Tekkeköy','Kurupelit'],Lt('Karadeniz sahili. Yağmur işi çok yavaşlatır.')),
 trabzon:Ct('Trabzon','sahil',.85,.92,.6,.4,1,39.72,41,['Ortahisar','Akçaabat','Yomra','Boztepe','Beşikdüzü'],Lt('Düz arsa az, yokuş çok, gurbet parası var.')),
 erzurum:Ct('Erzurum','dag',.6,.78,1.05,1,1.1,41.27,39.9,['Yakutiye','Palandöken','Aziziye','Dadaşkent','Şükrüpaşa'],Lt('Kışın beton donar, şantiye aylarca yavaşlar. Ucuz başlangıç.')),
 van:Ct('Van','dag',.55,.76,1.2,.9,1.05,43.38,38.5,['İpekyolu','Tuşba','Edremit','Bostaniçi',Lt('Erciş Yolu')],Lt('Göl kıyısı, sert kış, fay riski yüksek.')),
 diyarbakir:Ct('Diyarbakır','ic',.6,.82,.85,.45,.85,40.21,37.92,['Kayapınar','Yenişehir','Bağlar',Lt('Sur Dışı'),'Kayaönü'],Lt('Kalabalık aileler, büyük daireler, ucuz işçilik.')),
 denizli:Ct('Denizli','dag',.8,.92,1.1,.25,.95,29.09,37.77,['Pamukkale','Merkezefendi','Bağbaşı','Kınıklı','Servergazi'],Lt('Tekstil parası ve aktif faylar.')),
 baku:{...Ct('Bakü','sahil',1.3,1.05,.9,.4,1.15,49.87,40.41,['Nesimi','Yasamal','Hatai','Binegedi','Sabunçu'],Lt('Petrol parası, kardeş dil, sıkı bürokrasi.')),yd:true},
 askabat:{...Ct('Aşkabat','ic',1.2,.9,.8,.3,1.1,58.38,37.95,['Köşi','Bekrewe','Arçabil',Lt('Bagtyýarlyk')],Lt('Mermer kaplama sevdası, ödemeler devletin keyfine bağlı.')),yd:true},
 erbil:{...Ct('Erbil','ic',1,.95,.6,.35,1.05,44.01,36.19,['Ankawa',Lt('Dream City'),'Şaklava','Gulan'],Lt('Hızlı büyüyen şehir, sınırda belirsizlik.')),yd:true},
 doha:{...Ct('Doha','sahil',2,1.1,.1,0,1.35,51.53,25.29,[Lt('West Bay'),'Lusail',Lt('Al Sadd'),Lt('The Pearl')],Lt('Para bol, sıcak acımasız, ceza maddeleri daha acımasız.')),yd:true},
 dakar:{...Ct('Dakar','sahil',.8,.85,.1,0,1.2,-17.44,14.69,['Plateau','Almadies','Ouakam','Médina'],Lt('Türk müteahhidinin yeni durağı: liman, hastane, okul.')),yd:true}};
export const TR_KEYS=Object.keys(CITIES).filter(k=>!CITIES[k].yd);export const YD_KEYS=Object.keys(CITIES).filter(k=>CITIES[k].yd);
export const SCENS:Record<string,{n:string;d:string;y:number;age:number;sex:'e'|'k';rank:number;cash:number;debt:number}>={
 koy:{n:Lt('Köyden Gelen'),d:Lt('18 yaşındasın, cebinde otobüs biletinin parası kaldı. Şantiyede amelesin.'),y:1986,age:18,sex:'e',rank:0,cash:300,debt:0},
 batik:{n:Lt('Batmış Müteahhidin Oğlu'),d:Lt('Baban batıp öldü. Soyadın borçla anılıyor, ama beton kokusunu bilirsin.'),y:1979,age:22,sex:'e',rank:1,cash:800,debt:8000},
 kalfa:{n:Lt('Enkazdan Çıkan Kalfa'),d:Lt('Depremde evini kaybettin. Bir daha kötü bina dikilmesin diye yemin ettin.'),y:1992,age:27,sex:'e',rank:1,cash:500,debt:0},
 dul:{n:Lt('Kocasının Şantiyesi'),d:Lt('Kocan kalıptan düştü. İki çocuk, yarım bir bina ve sana güvenmeyen ustalar kaldı.'),y:1984,age:31,sex:'k',rank:2,cash:40000,debt:12000},
 gurbet:{n:Lt('Almanya\'dan Dönen'),d:Lt('Yirmi yıl Köln\'de fabrikada çalıştın. Cebinde Mark var, ama burada herkes seni enayi sanıyor.'),y:1983,age:41,sex:'e',rank:1,cash:26000,debt:0},
 cirak:{n:Lt('Okulu Bırakan Çırak'),d:Lt('17 yaşındasın, babanın yanında çırağsın. Elin hızlı, aklın daha hızlı. Ustalık sende çabuk açılır.'),y:1976,age:17,sex:'e',rank:0,cash:80,debt:0},
 muhendis:{n:Lt('Şantiyedeki Mühendis Kız'),d:Lt('İnşaat mühendisisin, ilk iş gününde usta "kızım çay demle" dedi. Saygıyı betonla kazanacaksın.'),y:1996,age:24,sex:'k',rank:2,cash:9000,debt:0},
 hapis:{n:Lt('Hapisten Çıkan Müteahhit'),d:Lt('Yıllar önce diktiğin bir bina çöktü. Cezanı çektin. Şimdi kimse sana iş vermiyor, ama zanaatı unutmadın.'),y:1988,age:47,sex:'e',rank:3,cash:3000,debt:0}};
export const MNAMES=['Ali','Veli','Hasan','Hüseyin','Mustafa','Mehmet','Ahmet','İsmail','Yusuf','Kemal','Rıza','Cemal','Salih','Osman','Murat','Serkan','Emre','Burak','Tolga','Kerem','Arda','Can','Deniz','Barış','Eren','Yiğit','Sinan','Tahsin','Nuri','Hamza'];
export const FNAMES=['Ayşe','Fatma','Hatice','Zeynep','Emine','Elif','Meryem','Sultan','Gülay','Nurten','Songül','Esra','Derya','Pınar','Selin','Ece','Defne','Nazlı','Asiye','Hacer','Leyla','Sevgi','Ceren','Melis','Gamze','Nihal','Şule','Yasemin','Havva','Dilek'];
export const SURNAMES=['Yıldırım','Karaca','Demirtaş','Taşkın','Kalkan','Bozkurt','Çetin','Toprak','Akbulut','Sağlam','Korkmaz','Duman','Altıntaş','Güneş','Tekin','Kaplan','Ateş','Kılıç','Özdemir','Taşçı'];
export const RIVALS=['Kartal','Sarıkaya','Bayraktaroğlu','Hancıoğlu','Vural','Eroğlu','Tuncel','Gökalp'];
export const DREAMS:Record<string,string>={insaat:Lt('inşaatçı olmak'),doktor:Lt('doktor olmak'),ogretmen:Lt('öğretmen olmak'),muzik:Lt('müzisyen olmak'),mimar:Lt('mimar olmak'),avukat:Lt('avukat olmak'),gurbet:Lt('uzaklara gitmek')};
export const TRAITS:Record<string,string>={hirsli:Lt('Hırslı'),durust:Lt('Dürüst'),savurgan:Lt('Savurgan'),sakin:Lt('Sakin'),kurnaz:Lt('Kurnaz')};
// Pazarlık karakterleri
export const OWNERS:Record<string,{n:string;open:string;}>={kurumsal:{n:Lt('kurumsal ve hesapçı'),open:Lt('"Gelir paylaşım tablonuzu gördük. Teminat ve takvim konuşalım."')},fon:{n:Lt('uluslararası yatırım fonu'),open:Lt('"Bizim için marka, getiri ve takvim önemli. Rakamlarınız iddialı değil."')},malik:{n:Lt('kat malikleri yönetimi'),open:Lt('"Yirmi daire sahibi var, yirmi ayrı fikir. Herkes büyük daire ve kira yardımı istiyor."')},hisseli:{n:Lt('hisseli mirasçılar'),open:Lt('"Yedi kardeşiz, ikisi Almanya\'da. Hepsinin imzası lazım, hepsinin de bir hesabı var."')},inat:{n:Lt('inatçı'),open:Lt('"Dedemin toprağı burası. Ucuza gitmez."')},para:{n:Lt('paraya sıkışmış'),open:Lt('"Çocuğun düğünü var, nakit lazım. Ama hakkımı da yedirmem."')},kavga:{n:Lt('mirasçılarla kavgalı'),open:Lt('"Kardeşlerimi ikna etmem lazım. En iyi katları görmek isterler."')},yasli:{n:Lt('yaşlı ve temkinli'),open:Lt('"Oğlum, ben bu yaştan sonra kandırılmak istemem."')}};
// Ekipman: satın al ya da kirala
export const EQUIP:Record<string,{n:string;d:string;buy:number;rent:number;maint:number;st:number}>={
 vinc:{n:Lt('Kule vinç'),d:Lt('5 kat ve üstünde şart. Yoksa her şantiye için aylık kira ödenir. Kendi vincin kaba işi %15 hızlandırır.'),buy:9e4,rent:2200,maint:500,st:3},
 pompa:{n:Lt('Beton pompası'),d:Lt('Beton dökümünü %25 hızlandırır, döküm hatasını azaltır.'),buy:6e4,rent:0,maint:350,st:4},
 kamyon:{n:Lt('Kamyon filosu'),d:Lt('Malzeme nakliyesi senden: malzeme %4 ucuzlar.'),buy:7e4,rent:0,maint:450,st:4},
 tunel:{n:Lt('Tünel kalıp'),d:Lt('30 daire üstü projelerde kalıp ve beton 1,6 kat hızlı. Pahalı ama toplu konutun anahtarı.'),buy:5e5,rent:0,maint:2500,st:9}};
export const FURN:Record<string,{n:string;lv:string[]}>={salon:{n:Lt('Salon'),lv:[Lt('Minder ve soba'),Lt('Koltuk takımı ve büfe'),Lt('Köşe takımı, büyük televizyon'),Lt('Avize, ithal takım')]},mutfak:{n:Lt('Mutfak'),lv:[Lt('Tüp ocak'),Lt('Masa, sandalye'),Lt('Buzdolabı, çamaşır makinesi'),Lt('Ankastre mutfak')]},yatak:{n:Lt('Yatak odası'),lv:[Lt('Yer yatağı'),Lt('Karyola'),Lt('Yatak odası takımı'),Lt('Gömme dolap, şık takım')]},cocuk:{n:Lt('Çocuk odası'),lv:[Lt('Yok'),Lt('Ranza ve masa'),Lt('Bilgisayarlı oda'),Lt('Her çocuğa ayrı oda')]}};
export const furnCost=(lv:number,home:number)=>[0,2500,9000,32000][lv]*(1+home*.55);
// Başarımlar
export const ACH:Record<string,{n:string;d:string}>={
 ilkbina:{n:Lt('İlk tapu'),d:Lt('Adını taşıyan ilk binayı bitir.')},vasiyet:{n:Lt('Sözünü tutan evlat'),d:Lt('Bir önceki kuşağın vasiyetini yerine getir.')},usta:{n:Lt('Usta eli'),d:Lt('Bir mini oyunda kusursuza yakın iş çıkar.')},gozu:{n:Lt('Usta gözü'),d:Lt('Denetimde bütün hataları bul.')},
 depremAyakta:{n:Lt('Ayakta kalan'),d:Lt('Büyük depremde tek binan bile yıkılmasın.')},onbina:{n:Lt('Mahallenin müteahhidi'),d:Lt('10 bina bitir.')},ellibina:{n:Lt('Şehrin silüeti'),d:Lt('50 bina bitir.')},
 asama12:{n:Lt('Havuzlu site'),d:Lt('12. aşamaya ulaş.')},asama20:{n:Lt('Büyük oyuncu'),d:Lt('20. aşamaya ulaş.')},kule:{n:Lt('Şehrin en yükseği'),d:Lt('Kuleyi bitir.')},
 kusak3:{n:Lt('Üç kuşak'),d:Lt('Şirketi üçüncü kuşağa devret.')},batmadan:{n:Lt('Sağlam kasa'),d:Lt('Hiç batmadan 30 yıl geçir.')},kazasiz:{n:Lt('Sıfır kaza'),d:Lt('20 yıl iş kazası olmadan çalış.')},
 kiraci:{n:Lt('Kira geliri'),d:Lt('Elinde 10 kiralık daire tut.')},meclis:{n:Lt('Meclis üyesi'),d:Lt('Belediye meclisine gir.')},sampiyon:{n:Lt('Rakibi geç'),d:Lt('Bütün rakip ailelerden yüksek aşamaya çık.')},yali:{n:Lt('Gecekondudan yalıya'),d:Lt('Koğuşta başlayıp yalıya taşın.')}};
/** Zorluk: faiz, başlangıç parası, kötü olay sıklığı, talep, maliyet ve kriz aralığı çarpanları */
export const DIFF=[
 {n:Lt('Kolay'),d:Lt('Kredi ucuz, kriz seyrek, alıcı bol. Hikâyeyi yaşamak isteyene.'),rate:.8,cash:1.5,pain:.7,dem:1.08,cost:.95,crisis:1.4},
 {n:Lt('Normal'),d:Lt('Türkiye işte: inişi de çıkışı da var.'),rate:1,cash:1,pain:1,dem:1,cost:1,crisis:1},
 {n:Lt('Zor'),d:Lt('Faiz yüksek, kriz sık, hata affedilmez.'),rate:1.2,cash:.8,pain:1.25,dem:.94,cost:1.04,crisis:.8},
 {n:Lt('Gerçekçi'),d:Lt('Pahalı kredi, nazlı alıcı, kapıdan eksik olmayan dert. Uzun ve sert bir oyun.'),rate:1.35,cash:.6,pain:1.45,dem:.88,cost:1.08,crisis:.65}];
export const dif=(w:{diff?:number})=>DIFF[w.diff??1]||DIFF[1];
/** Holding şirketleri: st = gereken aşama, k = fiyatın o aşamanın maliyetine oranı, r = yıllık getiri */
export const SUBS:Record<string,{n:string;d:string;st:number;k:number;r:number}>={
 emlak:{n:Lt('Emlak ofisi'),d:Lt('Daireler %12 daha hızlı satılır.'),st:4,k:.12,r:.08},
 nakliye:{n:Lt('Nakliye ve iş makinesi kiralama'),d:Lt('Boşta kalan makineler başkasına kiraya gider.'),st:9,k:.18,r:.11},
 tugla:{n:Lt('Tuğla ve briket fabrikası'),d:Lt('Tuğla %15 ucuz, fazlası piyasaya satılır.'),st:7,k:.22,r:.09},
 mimarlik:{n:Lt('Mimarlık ofisi'),d:Lt('Proje ücreti yarıya iner, daireler %3 değerli.'),st:10,k:.1,r:.06},
 taseron:{n:Lt('Kendi taşeron firman'),d:Lt('Taşeron işçilik %15 ucuz.'),st:12,k:.15,r:.07},
 isletme:{n:Lt('Otel ve AVM işletmesi'),d:Lt('Düzenli kira ve konaklama geliri; krizde düşer.'),st:18,k:.3,r:.12}};
/** Kadro: isimli uzmanlar */
export const ROLES:Record<string,{n:string;d:string;st:number}>={
 mimar:{n:Lt('Mimar'),d:Lt('Daireler daha değerli (en çok %4).'),st:5},
 statik:{n:Lt('Statik mühendisi'),d:Lt('Gizli hata azalır, bina daha sağlam.'),st:6},
 muhasebe:{n:Lt('Mali müşavir'),d:Lt('Vergi cezası seyrek, kredi faizi %5 düşük.'),st:5},
 hukuk:{n:Lt('Avukat'),d:Lt('Davalar ucuzlar, uzun davalarda elin güçlü.'),st:8}};

/** Pazarlık türü: arsanın büyüklüğüne ve işin cinsine göre masa değişir */
export type DealKind='mahalle'|'miras'|'malik'|'kurum'|'fon';
export const DEALK:Record<DealKind,{t:string;step:number;pat:[number,number];sert:number;hatir:number;cashK:number;labels:Record<string,string>;lines:Record<string,string>;}>={
 mahalle:{t:Lt('Mahalle arsası: kat karşılığı'),step:.05,pat:[3,5],sert:0,hatir:5,cashK:.1,labels:{kat:Lt('"En iyi katlar sizin olsun, biraz inin."'),para:Lt('"Üstüne {c} peşin vereyim."'),hatir:Lt('"Muhtar da selam söyledi." (hatır)'),sert:Lt('"Bu fiyata yan arsaya bakarım." (blöf)'),kalk:Lt('Çayını bitir, masadan kalk')},lines:{}},
 miras:{t:Lt('Hisseli miras arsası'),step:.04,pat:[5,7],sert:-.05,hatir:8,cashK:.08,labels:{kat:Lt('"Her kardeşe ayrı kat, kura çekelim."'),para:Lt('"Almanya\'daki kardeşlere {c} peşin gönderelim."'),hatir:Lt('"Ailenin avukatıyla ben konuşurum." (hatır)'),sert:Lt('"Hisseli tapuya kimse yatırım yapmaz." (blöf)'),kalk:Lt('Aile toplantısından kalk')},lines:{kat:Lt('"Kura fikri hoşlarına gitti. Biraz yumuşadılar."'),para:Lt('"Euro ile mi? O başka." Ağabey telefona çıktı, döndüğünde pay inmişti.'),hatir:Lt('"Avukat da makul dedi." Bir tur indi.')}},
 malik:{t:Lt('Kentsel dönüşüm: kat malikleriyle'),step:.035,pat:[4,6],sert:-.1,hatir:10,cashK:.06,labels:{kat:Lt('"Herkese bir oda fazla, balkonlu."'),para:Lt('"İnşaat boyunca kira yardımı {c}."'),hatir:Lt('"Belediye dönüşüm müdürü de bu projeyi destekliyor." (hatır)'),sert:Lt('"Üçte iki imza tamam, gerisi mahkemeyle olur." (sert)'),kalk:Lt('Yönetim toplantısından kalk')},lines:{para:Lt('"Kira yardımı olunca iş değişir." Yönetici imza listesini çıkardı.'),kat:Lt('"Balkon önemli. Hanımlar sevindi." Pay biraz indi.'),hatir:Lt('"Belediye arkadaysa sorun yok." Bir tur indi.')}},
 kurum:{t:Lt('Kurumsal arsa sahibi: gelir paylaşımı'),step:.03,pat:[4,6],sert:.1,hatir:15,cashK:.12,labels:{kat:Lt('"Ticari katları size bırakalım, gelir payı inelim."'),para:Lt('"{c} teminat mektubu ve peşin ödeme."'),hatir:Lt('"Genel müdürünüzle bir akşam yemeği." (hatır)'),sert:Lt('"Fizibilite raporuna bakın: bu oran sürdürülemez." (rapor)'),kalk:Lt('Teklifi geri çek')},lines:{kat:Lt('"Ticari katlar değerli, haklısınız." Oran biraz düştü.'),para:Lt('"Teminat mektubu yönetim kurulunu rahatlatır." Oran indi.'),hatir:Lt('"Yemek güzeldi." Ertesi gün yeni tablo geldi, oran inmişti.'),sert:Lt('Raporu iki gün incelediler. "Rakamlarınız tutarlı." Oran düştü.')}},
 fon:{t:Lt('Yatırım fonu ortaklığı'),step:.025,pat:[3,4],sert:.15,hatir:20,cashK:.15,labels:{kat:Lt('"Uluslararası otel zinciriyle markalı rezidans."'),para:Lt('"{c} sermaye koyuyorum, risk bende."'),hatir:Lt('"Bakanlıktan destek mektubu getiririm." (hatır)'),sert:Lt('"Bu projeyi Dubai\'ye götürürüz." (blöf)'),kalk:Lt('Toplantıyı bitir')},lines:{kat:Lt('"Marka değeri yüzde yirmi fiyat demek." Fon oranı indirdi.'),para:Lt('"Sermayeniz masada, ciddisiniz." Oran indi.'),hatir:Lt('"Devlet desteği riski düşürür." Bir tur indi.'),sert:Lt('Yönetici gülümsedi: "Dubai\'de arsa daha pahalı." Ama oranı da indirdi.')}}};
export const dealKind=(s:number):DealKind=>s===16?'malik':[27,28,39,30,23].includes(s)?'fon':s>=18?'kurum':s>=10?'miras':'mahalle';
