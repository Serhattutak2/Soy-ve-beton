# Uzun Yol: simülatör testi için hata göstergesi, FPS günlüğü ve otomatik oyun (yalnız test derlemesinde).
import sys
p = sys.argv[1]
h = open(p, encoding='utf8').read()
head = r"""<script>
var __t0=Date.now();function __lg(x){console.log('SIMLOG '+((Date.now()-__t0)/1000).toFixed(1)+'s '+x);}
window.onerror=function(m,s,l,c,e){console.log('SIMERR '+m+' @'+s+':'+l+':'+c+(e&&e.stack?' '+String(e.stack).slice(0,300):''));};
window.addEventListener('unhandledrejection',function(e){console.log('SIMERR REJ '+(e.reason&&e.reason.stack||e.reason));});
</script>"""
tail = r"""<script>
(function(){var fr=0,t1=performance.now(),last=t1,worst=0;(function loop(){var n=performance.now();worst=Math.max(worst,n-last);last=n;fr++;if(n-t1>=2000){console.log('SIMFPS '+((Date.now()-__t0)/1000).toFixed(0)+'s fps='+Math.round(fr*1000/(n-t1))+' worst='+Math.round(worst)+'ms');fr=0;t1=n;worst=0;}requestAnimationFrame(loop);})();
var st=0,sur=0,q=function(s){return document.querySelector(s);};
function close(){var k=q('#bk2');if(k&&!q('#modal').hidden)k.click();for(var i=0;i<8&&!q('#modal').hidden;i++){var b=[].slice.call(document.querySelectorAll('#mb [data-x],#mb .opt')).pop();if(!b)break;b.click();}}
function key(k,d){dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}));}
function tir(m,c){var t=UY.G.S.trucks[0];t.m=m;t.color=c;t.job=null;t.till=0;return t;}
function yol(m,c,cam,w){var x=q('#road .x');sur=0;x&&x.click();setTimeout(function(){close();UY.play('sonsuz',0,{t:tir(m,c)});UY.V.pickF({cam:cam});UY.V.setWorld(w);key('ArrowUp',true);sur=1;__lg('yol '+m+' '+(w.place||w.reg)+' '+cam);setTimeout(function(){try{__lg('cizim '+JSON.stringify(UY.V.bilgi()));}catch(e){}},9000);},900);}
setInterval(function(){var s=(Date.now()-__t0)/1000;try{
 if(sur){var D=UY.V.drv;D.hit=0;D.load=100;D.gas=true;}else if(st>1)close();
 if(st===0&&window.UY&&q('.kg')&&s>12){st=.5;__lg('kapak');(q('#ct')||q('#nn')).click();}
 if(st===.5&&(!q('#intro form')||s>24)){if(q('#intro')&&!q('#intro').hidden&&!q('#intro form'))return;st=1;var n=q('#nm');if(n){n.value='Bereket Nakliyat';n.oninput&&n.oninput();q('#intro form .btn.g').click();}setTimeout(function(){close();UY.G.S.nextTel=1e9;__lg('oyun kuruldu');},900);}
 if(st===1&&s>32){st=2;close();UY.open(null);UY.garage(tir('skanyas','#c8201f'));__lg('garaj');}
 if(st===2&&s>50){st=3;yol('volva','#0b56a8','arka',{reg:'AKD',place:null,wx:'açık',road:'oto'});}
 if(st===3&&s>100){st=4;UY.V.pickF({cam:'ic'});__lg('kabin');}
 if(st===4&&s>128){st=5;UY.V.pickF({cam:'arka'});UY.V.setWorld({reg:'AV',place:'SEHIRAV:120',wx:'açık',road:'oto'});__lg('paris');}
 if(st===5&&s>180){st=6;yol('fmaks','#e2641b','arka',{reg:'HOL',place:null,wx:'açık',road:'bol'});}
 if(st===6&&s>222){st=7;sur=0;var y=q('#road .x');y&&y.click();setTimeout(function(){close();UY.open(null);UY.M.flyTo((8-25.5)*51.8,(42.3-48.5)*66.7,.7);__lg('harita');},900);}
 if(st===7&&s>250){st=8;close();UY.a({});UY.open('yuk');__lg('yukler');}
 if(st===8&&s>280){st=9;UY.a({s:'pazar',k:'ust'});UY.open('filo');__lg('arac al');}
}catch(e){console.log('SIMERR test '+(e.stack||e));}},500);})();
</script>"""
h = h.replace('<head>', '<head>' + head, 1)
i = h.rfind('</body>')
open(p, 'w', encoding='utf8').write(h[:i] + tail + h[i:])
print('injected')
