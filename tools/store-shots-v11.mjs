// 1.1 mağaza ham görüntüleri: yeni menü, açılış töreni, defterli şantiye (430x932 @3 = 1290x2796) -> store/raw
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import {resolve} from 'node:path';
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:3});const pg=await ctx.newPage();pg.setDefaultTimeout(240000);const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{localStorage.setItem('sb_q','2');localStorage.setItem('sb_tut','0');localStorage.setItem('sb_rep','0');});
await pg.goto('file://'+resolve('dist/index.html'));await pg.waitForTimeout(3000);
await pg.click('[data-a=newin][data-v="1"]');await pg.click('[data-a=pickS][data-v=koy]');await pg.click('[data-a=pickC][data-v=istanbul]');await pg.click('[data-a=start]');await pg.waitForTimeout(1200);await pg.click('[data-a=spd][data-v="0"]');
const clear=async()=>{for(let i=0;i<12;i++){const c=await pg.$('.veil .card:not(.dz) button:not([disabled])');if(!c)break;await c.click();await pg.waitForTimeout(40);}};
console.log(await pg.evaluate(()=>{const g=window.__g;const W=g.w;for(let i=0;i<40*12;i++){g.S.botTurn(W);g.S.advance(W);}g.S.botTurn(W);W.cards=[];W.result=null;W.report=null;W.flags.goalToast=null;g.set(W);return [W.firm&&W.firm.stage,W.buildings.length];}));
await clear();
// açılış töreni: kart altta, şehir gün batımında, üstte havai fişekler
await pg.evaluate(()=>{const g=window.__g;const W=g.w;W.cash+=5e7;W.debt=0;const b=[...W.buildings].filter(b=>b.city===W.city&&b.floors>=6).sort((a,b)=>b.floors-a.floors)[0];W.cards=[{id:'_toren',a:{p:b.id,name:b.name,q:'sag',slot:b.slot,fl:b.floors,sold:Math.round(b.floors*3.5),all:b.floors*4,inc:Math.round(b.floors*2.4e6),sp:Math.round(b.floors*1.6e6),cost:b.floors*1.6e6}}];g.city.mode='city';g.city.focusUntil=0;g.city.t=.70;g.set(W);});
await pg.waitForTimeout(10000);
await pg.evaluate(()=>{const c=window.__g.city;const T=c.look.clone();for(let i=0;i<5;i++)setTimeout(()=>{const v=T.clone();v.x+=(Math.random()-.5)*90;v.z+=(Math.random()-.5)*90;v.y=T.y+55+Math.random()*30;c.firework(v);},i*250);});
await pg.waitForTimeout(1700);await pg.screenshot({path:'store/raw/2_toren.png',timeout:240000});console.log('ok toren');
await clear();await pg.evaluate(()=>{const g=window.__g;g.city.t=.42;g.city.mode='city';g.city.shot=1;g.city.shotT=60;g.set(g.w);});
await pg.click('[data-a=tab][data-v=santiye]');await pg.waitForTimeout(8000);await pg.screenshot({path:'store/raw/3_santiye.png',timeout:240000});console.log('ok santiye');
await pg.click('[data-a=tab][data-v=santiye]');await pg.click('[data-a=tab][data-v=hayat]');await pg.waitForTimeout(300);
const q=await pg.$('[data-a=quit]');if(q)await q.click();await pg.waitForTimeout(12000);await pg.screenshot({path:'store/raw/1_menu.png',timeout:240000});console.log('ok menu');
await b.close();console.log('hatalar',errs);
