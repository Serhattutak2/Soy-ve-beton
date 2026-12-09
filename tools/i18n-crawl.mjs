// Oyunu verilen dilde açar, bot ile ilerletir, her ekranın metnini toplar ve çevrilmemiş Türkçe kelimeleri listeler.
// node tools/i18n-crawl.mjs en [yıl]   (önce: node tools/build.mjs)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
import {resolve} from 'node:path';import fs from 'node:fs';
const lang=process.argv[2]||'en';const YEARS=+(process.argv[3]||40);const STEP=+(process.argv[4]||4);const shots=process.env.SHOTS;
const keys=JSON.parse(fs.readFileSync('i18n/keys.json','utf8'));const D=JSON.parse(fs.readFileSync(`i18n/${lang}.json`,'utf8'));
const tok=s=>s.toLocaleLowerCase(lang==='tr'?'tr':'en').match(/[a-zçğıöşüâî]{3,}/g)||[];
const inTr=new Set();for(const k of keys)for(const t of tok(k.replace(/<[^>]*>/g,' ')))inTr.add(t);
const inL=new Set();for(const k in D)for(const t of tok(D[k]))inL.add(t);
const trOnly=new Set([...inTr].filter(t=>!inL.has(t)));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const pg=await b.newPage({viewport:{width:390,height:844}});pg.setDefaultTimeout(120000);const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(l=>{try{localStorage.setItem('sb_lang',l);localStorage.setItem('sb_q','0');}catch{}},lang);
await pg.goto('file://'+resolve('dist/index.html'));await pg.waitForTimeout(3500);
const texts=new Map();const grab=async(where)=>{const t=await pg.evaluate(()=>document.body.innerText);for(const line of t.split('\n')){const l=line.trim();if(l&&!texts.has(l))texts.set(l,where);}};
let n=0;const snap=async nm=>{if(shots)await pg.screenshot({path:`${shots}/${lang}-${String(++n).padStart(2,'0')}-${nm}.png`});};
await grab('menu');await snap('menu');
for(const v of ['set','mus','slots']){const el=await pg.$(`[data-a=menu][data-v=${v}]`);if(el){await el.click();await pg.waitForTimeout(150);await grab('menu-'+v);await snap('menu-'+v);const h=await pg.$('[data-a=menu][data-v=home]');if(h)await h.click();}}
const nw=await pg.$('[data-a=newin]');if(nw)await nw.click();else{await pg.click('[data-a=menu][data-v=slots]');await pg.click('[data-a=newin]');}
await pg.waitForTimeout(200);await grab('yeni');await snap('yeni');
await pg.click('[data-a=pickS][data-v=koy]');await pg.click('[data-a=start]');await pg.waitForTimeout(2500);
await pg.click('[data-a=spd][data-v="0"]').catch(()=>{});
const TABS=['santiye','arsa','ekip','hayat','aile','para'];
for(let y=0;y<YEARS;y+=STEP){console.error('yil',y,texts.size);
 await grab('y'+y+'-kart');if(y%8===0)await snap('y'+y+'-kart');
 for(const t of TABS){await pg.evaluate(t=>window.__g.setTab(t),t);await pg.waitForTimeout(30);await grab('y'+y+'-'+t);if(y%10===0)await snap('y'+y+'-'+t);
  if(t==='santiye'){const s=await pg.$('[data-a=sel]');if(s){await s.click().catch(()=>{});await pg.waitForTimeout(40);await grab('y'+y+'-proje');if(y%10===0)await snap('y'+y+'-proje');}}}
 await pg.evaluate(S=>{const g=window.__g;const w=g.w;for(let i=0;i<12*S&&!w.over;i++){g.S.botTurn(w);g.S.advance(w);}g.set(w);},STEP);
 if(await pg.evaluate(()=>!!window.__g.w.over))break;}
await grab('son');await snap('son');
await b.close();
const bad=new Map();
for(const [line,where] of texts){const hits=tok(line).filter(t=>trOnly.has(t)||(/[çğış]/.test(t)&&!inL.has(t)));
 // Büyük harfle başlayan özel adları ayıkla
 const real=hits.filter(h=>{const re=new RegExp('(^|[^\\p{L}])'+h,'iu');const m=line.match(new RegExp('([\\p{L}]*'+h+'[\\p{L}]*)','iu'));return !(m&&/^\p{Lu}/u.test(m[1]));});
 if(real.length)bad.set(line.slice(0,140),where+' ['+real.join(',')+']');}
console.log('satır',texts.size,'şüpheli',bad.size,'hata',errs.length,errs.slice(0,3));
for(const [l,w] of bad)console.log(w,'|',l);
