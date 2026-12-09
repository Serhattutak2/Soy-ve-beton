// Mağaza görselleri: ham oyun görüntülerini (store/raw) başlıklı, çerçeveli 1290x2796 görsellere dönüştürür (store/screenshots).
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'node:fs';import {resolve} from 'node:path';
const faces=fs.readFileSync(process.argv[2],'utf8');const lang=process.argv[3]||'tr';
const S=[['1_menu','Ameleden hanedana','Şantiyede yevmiyeyle başla, soyadını şehrin silüetine yaz'],
 ['2_toren','Her bina bir zafer','Açılış töreni: kurdeleyi kes, şehir seni konuşsun'],
 ['3_santiye','Hep bir hedefin var','Ustanın Defteri: hedefleri tamamla, para ve itibar kazan'],
 ['4_kart','Her kararın bir bedeli var','200\'den fazla hikâye: seçim, rüşvet, deprem, aile'],
 ['5_sehir','Şehrin büyüsün','Bitirdiğin her bina 3B şehirde yerini alır'],
 ['6_mini','Ustalığını göster','Elle oynanan mini oyunlar: beton dök, karo döşe, kablo çek']];
const LS={en:[['1_menu','From laborer to dynasty','Start on daily wages, write your surname on the skyline'],['2_toren','Every building is a victory','Opening ceremony: cut the ribbon, the city talks about you'],['3_santiye','Always a goal ahead','The master\'s notebook: hit goals, earn money and reputation'],['4_kart','Every decision has a price','Site alarms, bribes, earthquakes, family: 200+ stories'],['5_sehir','Grow your city','Every building you finish takes its place in the 3D city'],['6_mini','Show your craft','Hands-on mini games: pour concrete, lay tiles, wire a panel']],
 es:[['1_menu','De peón a dinastía','Empieza a jornal y escribe tu apellido en el horizonte'],['2_toren','Cada edificio, una victoria','Inauguración: corta la cinta y que la ciudad hable de ti'],['3_santiye','Siempre un objetivo','La libreta del maestro: cumple metas, gana dinero y fama'],['4_kart','Cada decisión tiene un precio','Alarmas de obra, sobornos, terremotos, familia: +200 historias'],['5_sehir','Haz crecer tu ciudad','Cada edificio terminado ocupa su lugar en la ciudad 3D'],['6_mini','Demuestra tu oficio','Minijuegos: vierte hormigón, coloca baldosas, monta un cuadro']],
 ar:[['1_menu','من عامل إلى سلالة','ابدأ باليومية واكتب لقبك في أفق المدينة'],['2_toren','كل مبنى انتصار','حفل الافتتاح: قصّ الشريط ودع المدينة تتحدث عنك'],['3_santiye','دائمًا هدف أمامك','دفتر المعلّم: حقّق الأهداف واكسب المال والسمعة'],['4_kart','لكل قرار ثمن','إنذارات الورشة، رشاوى، زلازل، عائلة: أكثر من 200 قصة'],['5_sehir','نمِّ مدينتك','كل مبنى تنهيه يأخذ مكانه في المدينة ثلاثية الأبعاد'],['6_mini','أظهر مهارتك','ألعاب مصغّرة: اصبب الخرسانة، ركّب البلاط، مدّد الكهرباء']]};
const SS=lang==='tr'?S:LS[lang];const raw=lang==='tr'?'store/raw':`store/raw/${lang}`;const outd=lang==='tr'?'store/screenshots':`store/screenshots/${lang}`;
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1290,height:2796}});fs.mkdirSync(outd,{recursive:true});
for(const [f,h,sub] of SS){const img='data:image/png;base64,'+fs.readFileSync(`${raw}/${f}.png`).toString('base64');
 await pg.setContent(`<style>${faces}
 *{margin:0;box-sizing:border-box}body{width:1290px;height:2796px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#2a2416 0%,#141210 55%,#0c0b0a 100%);font-family:'Barlow','Noto Kufi Arabic',sans-serif;color:#f4ecdc;position:relative}
 .band{position:absolute;left:0;right:0;top:0;height:22px;background:repeating-linear-gradient(135deg,#f2c230 0 46px,#15130e 46px 92px)}
 .t{position:absolute;top:150px;left:90px;right:90px;text-align:center}
 h1{font-family:'Barlow Condensed','Noto Kufi Arabic','Geeza Pro',sans-serif;font-weight:800;font-size:136px;line-height:.98;letter-spacing:.5px;text-transform:uppercase;color:#f2c230;text-wrap:balance}
 p{margin-top:34px;font-size:56px;line-height:1.22;color:#e9dfcb;font-weight:500;text-wrap:balance}
 .ph{position:absolute;left:50%;top:700px;transform:translateX(-50%);width:1010px;height:2190px;border-radius:92px;background:#050505;padding:26px;box-shadow:0 60px 140px rgba(0,0,0,.65),0 0 0 3px #3b3426}
 .ph img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:68px;display:block}
 .logo{position:absolute;bottom:0;left:0;right:0;height:22px;background:repeating-linear-gradient(135deg,#f2c230 0 46px,#15130e 46px 92px)}
 </style><div class="band"></div><div class="t" dir="${lang==='ar'?'rtl':'ltr'}"><h1>${h}</h1><p>${sub}</p></div><div class="ph"><img src="${img}"></div>`);
 await pg.waitForTimeout(400);await pg.screenshot({path:`${outd}/${f}.png`});console.log('ok',f);}
await b.close();
