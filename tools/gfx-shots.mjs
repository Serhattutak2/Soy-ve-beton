// Grafik denetimi: menü + oyun ortası şehir, gündüz/gün batımı/gece, ve kuş bakışı. Kullanım: OUT=dir node tools/gfx-shots.mjs [q]
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import {resolve} from 'node:path';
const out=process.env.OUT||'.';const Q=process.argv[2]||'2';const YRS=+(process.env.YRS||40);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:390,height:844}});pg.setDefaultTimeout(180000);const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await pg.addInitScript(q=>{localStorage.setItem('sb_q',q);localStorage.setItem('sb_tut','0');localStorage.setItem('sb_rep','0');},Q);
await pg.goto('file://'+resolve('dist/index.html'));await pg.waitForTimeout(6000);await pg.screenshot({path:`${out}/0-menu.png`});
await pg.click('[data-a=newin][data-v="1"]');await pg.click('[data-a=pickS][data-v=koy]');await pg.click(`[data-a=pickC][data-v=${process.env.CITY||'istanbul'}]`);await pg.click('[data-a=start]');await pg.waitForTimeout(1500);
await pg.evaluate(y=>{const g=window.__g;const W=g.w;for(let i=0;i<y*12&&!W.over;i++){g.S.botTurn(W);g.S.advance(W);}g.S.botTurn(W);W.cards=[];W.result=null;W.report=null;g.set(W);},YRS);
const shot=async(n,t)=>{await pg.evaluate(t=>{const c=window.__g.city;c.t=t;c.shot=0;c.shotT=60;},t);await pg.waitForTimeout(7000);await pg.screenshot({path:`${out}/${n}.png`});};
await shot('1-gun',.42);await shot('2-aksam',.745);await shot('3-gece',.9);
await pg.evaluate(()=>{const c=window.__g.city;c.t=.45;c.mode='city';});await pg.waitForTimeout(6000);await pg.screenshot({path:`${out}/4-sehir.png`});
await pg.evaluate(()=>{const g=window.__g;const W=g.w;W.m=W.m-(W.m%12)+12;W.cards=[];g.city.mode='site';g.set(W);g.city.t=.45;});await pg.waitForTimeout(9000);await pg.screenshot({path:`${out}/5-kis.png`});
const box=await (await pg.$('#city')).boundingBox();for(const [fx,fy] of [[.5,.42],[.4,.35],[.6,.3],[.5,.25]]){await pg.mouse.click(box.x+box.width*fx,box.y+box.height*fy);await pg.waitForTimeout(700);if(await pg.$('.pick'))break;}await pg.screenshot({path:`${out}/6-dokun.png`});console.log('pick',!!(await pg.$('.pick')));
await b.close();console.log('hatalar',errs.slice(0,5));
