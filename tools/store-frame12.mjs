// 1.1 mağaza görselleri: store/raw12 -> store/screenshots (1290x2796). Kullanım: node tools/store-frame12.mjs store/faces.css <tr|en|es|ar>
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'node:fs';
const faces=fs.readFileSync(process.argv[2],'utf8');const lang=process.argv[3]||'tr';
// [dosya, vurgu rengi, yeni mi, başlık üst satır, başlık vurgulu satır, alt yazı]
const C={'1_deprem':['#ff5a36',1],'2_toren':['#f2c230',0],'3_alarm':['#ff3b3b',1],'4_vinc':['#f2c230',1],'5_harita':['#4fd17a',1],'6_santiye':['#5ab4ff',1],'7_menu':['#f2c230',0]};
const T={
 tr:{new:'YENİ',s:{'1_deprem':['Deprem','vurdu!','Kısan binalar çöker, sağlam yapanın adı ayakta kalır'],
  '2_toren':['Her bina','bir zafer','Kurdeleyi kes, havai fişekler senin için patlasın'],
  '3_alarm':['15 saniyen','var!','Vinç halatı aşınıyor! Süre bitmeden kararını ver'],
  '4_vinc':['Yükü','sen indir','Vinç, beton, karo, kablo: ustalığını elinle göster'],
  '5_harita':['Semt seni','tanısın','Sağlam bina, pahalı daire. Adını ısı haritasında izle'],
  '6_santiye':['Ustanı','seç','Titiz, hızlı, babacan, asabi: her ustanın huyu ayrı'],
  '7_menu':['Ameleden','hanedana','Yevmiyeyle başla, soyadını şehrin silüetine yaz']}},
 en:{new:'NEW',s:{'1_deprem':['The quake','hits!','Cut corners and it falls. Build right and your name stands'],
  '2_toren':['Every building','is a victory','Cut the ribbon and the fireworks go off for you'],
  '3_alarm':['15 seconds','to act!','The crane cable is fraying! Decide before the timer runs out'],
  '4_vinc':['Land the load','yourself','Crane, concrete, tiles, wiring: prove your craft by hand'],
  '5_harita':['Make the','district know you','Solid buildings, pricier flats. Watch your name on the heat map'],
  '6_santiye':['Pick your','masters','Meticulous, fast, fatherly, hot-headed: every one is different'],
  '7_menu':['From laborer','to dynasty','Start on daily wages, write your surname on the skyline']}},
 es:{new:'NUEVO',s:{'1_deprem':['¡Llega el','terremoto!','Si recortas, se cae. Si construyes bien, tu nombre sigue en pie'],
  '2_toren':['Cada edificio,','una victoria','Corta la cinta y los fuegos artificiales son para ti'],
  '3_alarm':['¡Tienes','15 segundos!','¡El cable de la grúa se deshilacha! Decide antes de que acabe el tiempo'],
  '4_vinc':['Baja la carga','tú mismo','Grúa, hormigón, baldosas, cables: demuestra tu oficio'],
  '5_harita':['Que el barrio','te conozca','Edificios sólidos, pisos más caros. Mira tu nombre en el mapa'],
  '6_santiye':['Elige a tus','maestros','Meticuloso, rápido, paternal, colérico: cada uno es distinto'],
  '7_menu':['De peón','a dinastía','Empieza a jornal y escribe tu apellido en el horizonte']}},
 ar:{new:'جديد',s:{'1_deprem':['ضرب','الزلزال!','إن غششت سقط المبنى، وإن بنيت جيدًا بقي اسمك صامدًا'],
  '2_toren':['كل مبنى','انتصار','قصّ الشريط ولتنطلق الألعاب النارية من أجلك'],
  '3_alarm':['أمامك','15 ثانية!','حبل الرافعة يتآكل! قرّر قبل أن ينتهي الوقت'],
  '4_vinc':['أنزل الحمولة','بنفسك','رافعة، خرسانة، بلاط، كهرباء: أثبت مهارتك بيدك'],
  '5_harita':['اجعل الحيّ','يعرفك','مبانٍ متينة وشقق أغلى. تابع اسمك على الخريطة الحرارية'],
  '6_santiye':['اختر','معلّميك','دقيق، سريع، أبوي، عصبي: لكل معلّم طبعه'],
  '7_menu':['من عامل','إلى سلالة','ابدأ باليومية واكتب لقبك في أفق المدينة']}}};
const L=T[lang];const raw=lang==='tr'?'store/raw12':`store/raw12/${lang}`;const outd=lang==='tr'?'store/screenshots':`store/screenshots/${lang}`;
fs.mkdirSync(outd,{recursive:true});for(const f of fs.readdirSync(outd))if(f.endsWith('.png'))fs.unlinkSync(`${outd}/${f}`);
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1290,height:2796}});const rtl=lang==='ar';let k=0;
for(const f of Object.keys(C)){const [acc,isNew]=C[f];const [h1,h2,sub]=L.s[f];const img='data:image/png;base64,'+fs.readFileSync(`${raw}/${f}.png`).toString('base64');const tilt=(k++%2?1:-1)*2.2;
 await pg.setContent(`<style>${faces}
 *{margin:0;box-sizing:border-box}body{width:1290px;height:2796px;overflow:hidden;background:#100e0b;font-family:'Barlow','Noto Kufi Arabic',sans-serif;color:#f4ecdc;position:relative}
 .glow{position:absolute;inset:0;background:radial-gradient(90% 46% at 50% 12%,${acc}55 0%,${acc}18 45%,transparent 75%),radial-gradient(80% 40% at 50% 100%,${acc}30 0%,transparent 70%)}
 .grid{position:absolute;inset:0;opacity:.07;background-image:linear-gradient(#fff 2px,transparent 2px),linear-gradient(90deg,#fff 2px,transparent 2px);background-size:86px 86px}
 .band{position:absolute;left:0;right:0;height:30px;background:repeating-linear-gradient(135deg,#f2c230 0 50px,#15130e 50px 100px)}
 .t{position:absolute;top:118px;left:70px;right:70px;text-align:center}
 .bd{display:inline-block;background:${acc};color:#120f0b;font-family:'Barlow Condensed','Noto Kufi Arabic',sans-serif;font-weight:800;font-size:50px;letter-spacing:4px;padding:8px 30px 6px;border-radius:14px;margin-bottom:26px;transform:rotate(-2deg);box-shadow:0 10px 30px ${acc}66}
 h1{font-family:'Barlow Condensed','Noto Kufi Arabic',sans-serif;font-weight:800;line-height:.92;text-transform:uppercase;letter-spacing:${rtl?0:1}px}
 h1 .a{display:block;font-size:${rtl?118:128}px;color:#fff6e2}
 h1 .b{display:block;font-size:${rtl?150:170}px;color:${acc};text-shadow:0 8px 40px ${acc}55}
 p{margin:30px auto 0;max-width:1080px;font-size:52px;line-height:1.24;color:#eadfca;font-weight:500;text-wrap:balance}
 .ph{position:absolute;left:50%;top:${isNew?800:730}px;width:980px;height:2124px;margin-left:-490px;border-radius:96px;background:#050505;padding:24px;transform:rotate(${tilt}deg);box-shadow:0 70px 160px rgba(0,0,0,.75),0 0 0 4px ${acc}99,0 0 120px ${acc}33}
 .ph img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:72px;display:block}
 </style><div class="glow"></div><div class="grid"></div><div class="band" style="top:0"></div><div class="band" style="bottom:0"></div>
 <div class="t" dir="${rtl?'rtl':'ltr'}">${isNew?`<div class="bd">${L.new}</div>`:''}<h1><span class="a">${h1}</span><span class="b">${h2}</span></h1><p>${sub}</p></div><div class="ph"><img src="${img}"></div>`);
 await pg.waitForTimeout(400);await pg.screenshot({path:`${outd}/${f}.png`});console.log('ok',lang,f);}
await b.close();
