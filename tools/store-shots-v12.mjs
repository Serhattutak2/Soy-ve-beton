// 1.1 mağaza ham görüntüleri (430x932 @3). Kullanım: node tools/store-shots-v12.mjs <tr|en|es|ar> [sadece-bu-sahne]
// tr -> store/raw12, diğerleri -> store/raw12/<dil>
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import {resolve} from 'node:path';import fs from 'node:fs';
const lang=process.argv[2]||'tr';const only=process.argv[3]||'';const out=lang==='tr'?'store/raw12':`store/raw12/${lang}`;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:3});const pg=await ctx.newPage();pg.setDefaultTimeout(300000);const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(l=>{localStorage.setItem('sb_lang',l);localStorage.setItem('sb_q','2');localStorage.setItem('sb_tut','0');localStorage.setItem('sb_rep','0');},lang);
await pg.goto('file://'+resolve('dist/index.html'));if(lang==='ar'){const css=fs.readFileSync('store/faces.css','utf8');await pg.addStyleTag({content:css+'body.rtl,body.rtl *{font-family:"Noto Kufi Arabic","Barlow",sans-serif!important}'});}await pg.waitForTimeout(3000);
const want=n=>!only||only.split(',').includes(n);
const shot=async n=>{await pg.screenshot({path:`${out}/${n}.png`,timeout:300000});console.log('ok',lang,n);};
await pg.click('[data-a=newin][data-v="1"]');await pg.click('[data-a=pickS][data-v=koy]');await pg.click('[data-a=pickC][data-v=istanbul]');await pg.click('[data-a=start]');await pg.waitForTimeout(1200);await pg.click('[data-a=spd][data-v="0"]');
const clear=async()=>{for(let i=0;i<12;i++){const c=await pg.$('.veil .card:not(.dz) button:not([disabled])');if(!c)break;await c.click();await pg.waitForTimeout(40);}};
await pg.evaluate(()=>{const g=window.__g;const W=g.w;for(let i=0;i<40*12;i++){g.S.botTurn(W);g.S.advance(W);}g.S.botTurn(W);W.cards=[];W.result=null;W.report=null;W.flags.goalToast=null;W.cash+=5e7;W.debt=0;g.set(W);});
await clear();
const reset=async t=>{await pg.evaluate(t=>{const g=window.__g;g.w.cards=[];g.w.result=null;g.w.flags.hava='';g.city.mode='city';g.city.focusUntil=0;g.city.t=t;const c=g.city;for(const q of c.qClouds)c.sc.remove(q.p);c.qClouds=[];for(const f of c.falls)c.sc.remove(f.m);c.falls=[];g.set(g.w);},t);};

// 1: DEPREM — binalar çöker, toz kalkar
if(want('1_deprem')){await reset(.73);
 await pg.evaluate(()=>{const g=window.__g;const W=g.w;const L=W.buildings.filter(b=>b.city===W.city&&b.slot>=0&&b.floors>=5&&b.state!=='yikik').sort((a,b)=>b.floors-a.floors);const ids=L.slice(1,3).map(b=>b.id);for(const b of W.buildings)if(ids.includes(b.id))b.state='yikik';W.flags.qFell=ids;W.quakeNow=1.31;W.cards=[{id:'_deprem',a:{lost:0,saved:L.length,a:null,sev:1.3}}];g.set(W);const c=g.city;setTimeout(()=>{for(let i=0;i<5;i++)c.dustCloud(c.look.x+(Math.random()-.5)*40,c.look.z+(Math.random()-.5)*40,30,20,1.2);},700);});
 await pg.waitForTimeout(2100);await shot('1_deprem');
 await pg.evaluate(()=>{const g=window.__g;const W=g.w;for(const b of W.buildings)if((W.flags.qFell||[]).includes(b.id))b.state='ayakta';W.flags.qFell=[];W.quakeNow=undefined;W.cards=[];g.set(W);});await pg.waitForTimeout(9000);}

// 2: açılış töreni + havai fişek
if(want('2_toren')){await reset(.70);
 await pg.evaluate(()=>{const g=window.__g;const W=g.w;const b=[...W.buildings].filter(b=>b.city===W.city&&b.floors>=6&&b.state!=='yikik').sort((a,b)=>b.floors-a.floors)[0];W.cards=[{id:'_toren',a:{p:b.id,name:b.name,q:'sag',slot:b.slot,fl:b.floors,sold:Math.round(b.floors*3.5),all:b.floors*4,inc:Math.round(b.floors*2.4e6),sp:Math.round(b.floors*1.6e6),cost:b.floors*1.6e6}}];g.set(W);});
 await pg.waitForTimeout(9000);
 await pg.evaluate(()=>{const c=window.__g.city;const T=c.look.clone();for(let i=0;i<6;i++)setTimeout(()=>{const v=T.clone();v.x+=(Math.random()-.5)*90;v.z+=(Math.random()-.5)*90;v.y=T.y+55+Math.random()*30;c.firework(v);},i*220);});
 await pg.waitForTimeout(1700);await shot('2_toren');await clear();}

// 3: şantiye alarmı (geri sayım), yağmurlu
if(want('3_alarm')){await reset(.45);
 await pg.evaluate(()=>{const g=window.__g;const W=g.w;for(let i=0;i<60&&!W.projects.some(p=>p.status==='insa'&&p.floors>=4);i++){W.cards=[];W.result=null;g.S.botTurn(W);g.S.advance(W);}W.cards=[];W.result=null;W.report=null;const p=W.projects.find(p=>p.status==='insa'&&p.floors>=4)||W.projects[0];W.cards=[{id:'al_vinc',a:{p:p?p.id:0}}];g.set(W);if(p&&p.slot!==undefined)g.city.focus(p.slot);});
 await pg.waitForTimeout(6500);await shot('3_alarm');await reset(.45);}

// 4: vinç mini oyunu
if(want('4_vinc')){await pg.evaluate(()=>window.__g.openMini('vinc',{skill:60,onDone:()=>{}}));await pg.waitForTimeout(2600);await shot('4_vinc');
 const sk=await pg.$('[data-m=skip]');if(sk){await sk.click();await pg.waitForTimeout(400);const d=await pg.$('.mgbtn button');if(d)await d.click().catch(()=>{});}await reset(.42);}

// 5: semt ısı haritası (kuş bakışı)
if(want('5_harita')){await pg.evaluate(()=>{const g=window.__g;const W=g.w;const B=W.buildings.filter(b=>b.city===W.city&&b.slot>=0);const S=W.flags.semt=W.flags.semt||{};let i=0;for(const b of B){if(!b.hood)b.hood=['Moda','Kuzguncuk','Cihangir','Bağlarbaşı','Fenerbahçe'][b.id%5];const k=W.city+'|'+b.hood;if(S[k]===undefined)S[k]=(i++%4===3)?-5:6+(i%3);}g.set(W);const c=g.city;for(const q of c.qClouds)c.sc.remove(q.p);c.qClouds=[];g.city.mode='map';g.city.zoom=.8;g.city.shotT=38;g.city.shot=0;g.city.pan.set(0,0,0);g.city.t=.38;});
 await pg.waitForTimeout(7000);await shot('5_harita');await pg.evaluate(()=>{const g=window.__g;g.city.mode='city';g.city.zoom=1;});}

// 6: şantiye sekmesi (hedefler, ustalar)
if(want('6_santiye')){await reset(.42);await pg.evaluate(()=>{const g=window.__g;g.city.shot=1;g.city.shotT=60;});
 await pg.click('[data-a=tab][data-v=santiye]');await pg.waitForTimeout(7000);await shot('6_santiye');await pg.click('[data-a=tab][data-v=santiye]');}

// 7: menü (hanedan silüeti)
if(want('7_menu')){await pg.evaluate(()=>{const g=window.__g;g.w.cards=[];g.w.result=null;g.set(g.w);});await pg.waitForTimeout(300);
 await pg.click('[data-a=tab][data-v=hayat]').catch(()=>{});await pg.waitForTimeout(300);
 const q=await pg.$('[data-a=quit]');if(q)await q.click();await pg.waitForTimeout(12000);await shot('7_menu');}
await b.close();console.log('hatalar',errs);
