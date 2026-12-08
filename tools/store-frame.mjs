// Mağaza görselleri: ham oyun görüntülerini (store/raw) başlıklı, çerçeveli 1290x2796 görsellere dönüştürür (store/screenshots).
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'node:fs';import {resolve} from 'node:path';
const faces=fs.readFileSync(process.argv[2],'utf8');
const S=[['1_sehir','Ameleden hanedana','Şantiyede yevmiyeyle başla, şehrin silüetini sen çiz'],
 ['2_santiye','Her iş kalemi senin elinde','Kalıp, demir, beton, tesisat: ekibini kur, işi zamanında bitir'],
 ['3_arsa','Pazarlık senin işin','Kat karşılığı, ihaleler, arsa bankası ve büyük projeler'],
 ['4_kart','Her kararın bir bedeli var','200\'den fazla hikâye: seçim, rüşvet, deprem, aile'],
 ['5_harita','Şehrin büyüsün','Bitirdiğin her bina 3B şehirde yerini alır'],
 ['6_mini','Ustalığını göster','Elle oynanan mini oyunlar: beton dök, karo döşe, kablo çek']];
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1290,height:2796}});fs.mkdirSync('store/screenshots',{recursive:true});
for(const [f,h,sub] of S){const img='data:image/png;base64,'+fs.readFileSync(`store/raw/${f}.png`).toString('base64');
 await pg.setContent(`<style>${faces}
 *{margin:0;box-sizing:border-box}body{width:1290px;height:2796px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#2a2416 0%,#141210 55%,#0c0b0a 100%);font-family:'Barlow',sans-serif;color:#f4ecdc;position:relative}
 .band{position:absolute;left:0;right:0;top:0;height:22px;background:repeating-linear-gradient(135deg,#f2c230 0 46px,#15130e 46px 92px)}
 .t{position:absolute;top:150px;left:90px;right:90px;text-align:center}
 h1{font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:136px;line-height:.98;letter-spacing:.5px;text-transform:uppercase;color:#f2c230;text-wrap:balance}
 p{margin-top:34px;font-size:56px;line-height:1.22;color:#e9dfcb;font-weight:500;text-wrap:balance}
 .ph{position:absolute;left:50%;top:700px;transform:translateX(-50%);width:1010px;height:2190px;border-radius:92px;background:#050505;padding:26px;box-shadow:0 60px 140px rgba(0,0,0,.65),0 0 0 3px #3b3426}
 .ph img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:68px;display:block}
 .logo{position:absolute;bottom:0;left:0;right:0;height:22px;background:repeating-linear-gradient(135deg,#f2c230 0 46px,#15130e 46px 92px)}
 </style><div class="band"></div><div class="t"><h1>${h}</h1><p>${sub}</p></div><div class="ph"><img src="${img}"></div>`);
 await pg.waitForTimeout(400);await pg.screenshot({path:`store/screenshots/${f}.png`});console.log('ok',f);}
await b.close();
