// Dile göre mağaza ham görüntüleri (430x932 @3) -> store/raw/<dil>/  Kullanım: node tools/store-shots-lang.mjs en
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import {resolve} from 'node:path';import fs from 'node:fs';
const lang=process.argv[2]||'en';const out=`store/raw/${lang}`;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:3});const pg=await ctx.newPage();pg.setDefaultTimeout(240000);const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(l=>{localStorage.setItem('sb_lang',l);localStorage.setItem('sb_q','2');localStorage.setItem('sb_tut','0');localStorage.setItem('sb_rep','0');},lang);
await pg.goto('file://'+resolve('dist/index.html'));if(lang==='ar'){const css=fs.readFileSync('store/faces.css','utf8');await pg.addStyleTag({content:css+'body.rtl,body.rtl *{font-family:"Noto Kufi Arabic","Barlow",sans-serif!important}'});}await pg.waitForTimeout(3000);
const shot=async n=>{await pg.screenshot({path:`${out}/${n}.png`,timeout:240000});console.log('ok',lang,n);};
await pg.click('[data-a=newin][data-v="1"]');await pg.click('[data-a=pickS][data-v=koy]');await pg.click('[data-a=pickC][data-v=istanbul]');await pg.click('[data-a=start]');await pg.waitForTimeout(1200);await pg.click('[data-a=spd][data-v="0"]');
const clear=async()=>{for(let i=0;i<12;i++){const c=await pg.$('.veil .card:not(.dz) button:not([disabled])');if(!c)break;await c.click();await pg.waitForTimeout(40);}};
await pg.evaluate(()=>{const g=window.__g;const W=g.w;for(let i=0;i<40*12;i++){g.S.botTurn(W);g.S.advance(W);}g.S.botTurn(W);W.cards=[];W.result=null;W.report=null;W.flags.goalToast=null;g.set(W);});
await clear();
// 4: hikâye kartı (şantiye alarmı)
await pg.evaluate(()=>{const g=window.__g;const W=g.w;const p=W.projects.find(p=>p.status==='insa'&&p.floors>=4)||W.projects[0];W.cards=[{id:'al_vinc',a:{p:p?p.id:0}}];g.city.t=.45;g.set(W);});
await pg.waitForTimeout(6000);await shot('4_kart');await pg.evaluate(()=>{const g=window.__g;g.w.cards=[];g.set(g.w);});
// 2: açılış töreni
await pg.evaluate(()=>{const g=window.__g;const W=g.w;W.cash+=5e7;W.debt=0;const b=[...W.buildings].filter(b=>b.city===W.city&&b.floors>=6).sort((a,b)=>b.floors-a.floors)[0];W.cards=[{id:'_toren',a:{p:b.id,name:b.name,q:'sag',slot:b.slot,fl:b.floors,sold:Math.round(b.floors*3.5),all:b.floors*4,inc:Math.round(b.floors*2.4e6),sp:Math.round(b.floors*1.6e6),cost:b.floors*1.6e6}}];g.city.mode='city';g.city.focusUntil=0;g.city.t=.70;g.set(W);});
await pg.waitForTimeout(9000);
await pg.evaluate(()=>{const c=window.__g.city;const T=c.look.clone();for(let i=0;i<5;i++)setTimeout(()=>{const v=T.clone();v.x+=(Math.random()-.5)*90;v.z+=(Math.random()-.5)*90;v.y=T.y+55+Math.random()*30;c.firework(v);},i*250);});
await pg.waitForTimeout(1700);await shot('2_toren');
await clear();await pg.evaluate(()=>{const g=window.__g;g.city.t=.42;g.city.mode='city';g.city.shot=1;g.city.shotT=60;g.set(g.w);});
// 3: şantiye ve defter
await pg.click('[data-a=tab][data-v=santiye]');await pg.waitForTimeout(7000);await shot('3_santiye');await pg.click('[data-a=tab][data-v=santiye]');
// 5: şehir (sekme kapalı)
await pg.evaluate(()=>{const g=window.__g;g.city.t=.36;g.set(g.w);});await pg.waitForTimeout(6000);await shot('5_sehir');
// 6: mini oyun
await pg.evaluate(()=>window.__g.openMini('seramik',{skill:60,onDone:()=>{}}));await pg.waitForTimeout(800);const c2=await pg.$('.mgc');const bb=await c2.boundingBox();for(let i=0;i<6;i++){await pg.mouse.click(bb.x+bb.width*(.25+.1*(i%4)),bb.y+bb.height*(.35+.1*Math.floor(i/4)));await pg.waitForTimeout(80);}await pg.waitForTimeout(600);await shot('6_mini');
await pg.keyboard.press('Escape').catch(()=>{});await pg.evaluate(()=>{const g=window.__g;g.w.cards=[];g.set(g.w);});
// 1: menü
await pg.click('[data-a=tab][data-v=hayat]').catch(()=>{});await pg.waitForTimeout(300);
const q=await pg.$('[data-a=quit]');if(q)await q.click();await pg.waitForTimeout(12000);await shot('1_menu');
await b.close();console.log('hatalar',errs);
