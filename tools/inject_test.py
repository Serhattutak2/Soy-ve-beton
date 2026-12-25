# Uzun Yol: simülatör testi için hata göstergesi, FPS günlüğü ve otomatik oyun (yalnız test derlemesinde).
import sys
p = sys.argv[1]
kisa = len(sys.argv) > 2 and sys.argv[2] == 'kisa'  # eski/yeni karşılaştırması için kısa tur
h = open(p, encoding='utf8').read()
head = r"""<script>
try{localStorage.setItem('uzunyol-ayar',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('uzunyol-ayar')||'{}'),{bilS:1})));}catch(e){}
var __t0=Date.now();function __lg(x){console.log('SIMLOG '+((Date.now()-__t0)/1000).toFixed(1)+'s '+x);}
window.onerror=function(m,s,l,c,e){console.log('SIMERR '+m+' @'+s+':'+l+':'+c+(e&&e.stack?' '+String(e.stack).slice(0,300):''));};
window.addEventListener('unhandledrejection',function(e){console.log('SIMERR REJ '+(e.reason&&e.reason.stack||e.reason));});
</script>"""
tail = r"""<script>
(function(){var fr=0,t1=performance.now(),last=t1,worst=0,bol='acilis';(function loop(){var n=performance.now();worst=Math.max(worst,n-last);last=n;fr++;if(n-t1>=2000){var px='';try{px=' px='+UY.V.debug().R.getPixelRatio().toFixed(2)+' prg='+UY.V.debug().prog;}catch(e){}console.log('SIMFPS '+((Date.now()-__t0)/1000).toFixed(0)+'s '+bol+' fps='+Math.round(fr*1000/(n-t1))+' worst='+Math.round(worst)+'ms'+px);fr=0;t1=n;worst=0;}requestAnimationFrame(loop);})();
var q=function(s){return document.querySelector(s);},i=0,sur=0;
function sus(){['event','story','move','season','level','chapter','week','pas','klasik','parca','call','tender','toast','sezon30','badge','task','gun','kademe'].forEach(function(k){UY.bus[k]=function(){};});for(var a=0;a<30&&UY.U.modal;a++)(q('#mb [data-x]')||q('#mb button')).click();}
function cam(c){var b=q('[data-cm="'+c+'"]');b&&b.click();}
function surus(k,n,t,c){sur=0;try{UY.D.kapat();}catch(e){}UY.git('surus');cam(c||'arka');UY.U.fn.play(k,n,{t:UY.G.S.trucks[t]});sur=1;}
function sesAc(){try{dispatchEvent(new Event('pointerdown'));}catch(e){}}
var P=[[14,'form',function(){sesAc();(q('#nn')||q('#ct')).click();}],
[24,'merkez',function(){var n=q('#nm');if(n)n.value='Bereket Nakliyat';q('#intro form').requestSubmit();sus();(()=>{const G=UY.G,S=G.S,SK=UY.SK;S.cash=48206000;S.xp=6200;S.rep=78;S.izin=true;S.ab=true;S.senet.left=0;S.bina=2;S.up={tamir:3,tank:1,yikama:2,oda:1,simsar:0,lojman:1};S.st.del=64;S.st.km=148200;S.st.hag=9;S.st.exp=8;S.st.pass=122;S.chap=9;
for(const [m,c] of [['volva','#0b56a8'],['skanyas','#e2641b'],['mann','#f1efe8'],['kargo','#0a7a44']]){const t=G.buyTruck(m,'tente',c);if(t){t.city=[34,137,35,61][Math.floor(Math.random()*4)];t.km=84000;t.cond=82;t.dirt=.3}}
for(let i=0;i<4;i++){const d=G.newDriver();d.km=20000*i+9000;S.drivers.push(d);const t=S.trucks.find(t=>!t.drv);if(t)t.drv=d.id}
S.drivers[2].sec=['yakit','hiz','titiz'];SK.soylenti();SK.soylenti();const e=S.esk[0];e.d=1;e.P.forEach((p,i)=>{p.ok=i<8?1:0});S.lig.p=320;S.lig.R.forEach((r,i)=>{r.p=120+i*70});S.sz.p=730;S.sz.al=4;S.gun.ok=1;S.seri.n=6;S.yok={m:186400,n:3,km:4210,h:14,L:[],yol:2};for(const c of [34,6,35,61,137,42,16])S.pas[c]=100;S.roz.ilk=2;S.roz.elli=90;G.hireSek('nurhan');G.fillOffers();G.chapters();S.weeks=[120,-40,210,260,180,330].map(x=>({nav:x*1e3,net:x*1e3}));})();sus();UY.git('merkez');}],
[36,'tir degis',function(){q('[data-a=ok][data-d="1"]').click();}],
[40,'tir degis 2',function(){q('[data-a=ok][data-d="1"]').click();}],
[46,'yukler',function(){UY.git('yuk');}],
[54,'harita',function(){UY.git('harita');UY.M.flyTo((8-25.5)*51.8,(42.3-48.5)*66.7,.7);}],
[64,'galeri',function(){UY.git('merkez');UY.ac('galeri',{m:'skanyas'});}],
[76,'sehir surusu',function(){surus('zaman',0,1);}],
[104,'kabin',function(){surus('zaman',1,2,'ic');}],
[128,'kapadokya',function(){surus('kirik',1,3);}],
[152,'bogaz gece',function(){surus('gece',1,1);setTimeout(function(){UY.V.setWorld({reg:'MA',place:'KOPRU',wx:'açık',road:'oto'});},3000);}],
[176,'kar',function(){surus('buz',0,2);}],
[200,'rampa',function(){sur=0;UY.D.kapat();UY.U.fn.play('yanas',0,{t:UY.G.S.trucks[1]});}],
[226,'paris',function(){surus('sonsuz',0,1);setTimeout(function(){UY.V.setWorld({reg:'AV',place:'SEHIRAV',wx:'açık',road:'bol'});},4000);}],
[246,'sefer filmi',function(){sur=0;UY.D.kapat();var G=UY.G,S=G.S,t=S.trucks.find(function(t){return !t.job&&G.driverOf(t);})||S.trucks[0],o=G.makeOffer(t.city,t.tr);o.from=t.city;G.dispatch(t,o,'hizli','normal');G.advance(3);t.pos=t.rt.len*.4;UY.sel(t.id);UY.U.fn.cam();}],
[294,'muze',function(){sur=0;UY.D.kapat();UY.git('merkez');UY.ac('muze');}],
[308,'klasik',function(){UY.ac('klasik',{id:UY.G.S.esk[0].id});}],
[322,'bitti',function(){UY.geri();UY.geri();}]];
if(__KISA__){var zam={form:5,merkez:9,'sehir surusu':16,kabin:36,kapadokya:54,'sefer filmi':72,rampa:90,bitti:104};P=P.filter(function(x){return zam[x[1]];}).map(function(x){return [zam[x[1]],x[1],x[2]];}).sort(function(a,b){return a[0]-b[0];});}
setInterval(function(){var s=(Date.now()-__t0)/1000;try{if(sur&&UY.U.view==='stage'){var D=UY.V.drv;D.hit=0;D.load=100;D.t=Math.min(D.t,20);D.dist=Math.min(D.dist,900);D.gas=true;}if(i<P.length&&s>=P[i][0]&&window.UY){var p=P[i++];bol=p[1].replace(/ /g,'_');__lg(p[1]);p[2]();}}catch(e){console.log('SIMERR test '+(e.stack||e));}},400);})();
</script>"""
tail = tail.replace('__KISA__', 'true' if kisa else 'false')
h = h.replace('<head>', '<head>' + head, 1)
i = h.rfind('</body>')
open(p, 'w', encoding='utf8').write(h[:i] + tail + h[i:])
print('injected')
