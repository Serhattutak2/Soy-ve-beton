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
var st=0,q=function(s){return document.querySelector(s);};
function close(){for(var i=0;i<8&&!q('#modal').hidden;i++){var b=q('#mb [data-x],#mb .opt');b&&b.click();}}
function key(k,d){dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}));}
setInterval(function(){var s=(Date.now()-__t0)/1000;try{
 if(st===0&&window.UY&&q('#intro form')&&s>14){st=1;var n=q('#nm');if(n){n.value='Bereket Nakliyat';n.oninput&&n.oninput();q('#intro form .btn.g').click();}else q('#ct').click();setTimeout(function(){q('#ok')&&q('#ok').click();__lg('oyun kuruldu');},600);}
 if(st===1&&s>34){st=2;close();var l=q('.load[data-o]');l&&l.click();setTimeout(function(){var g=q('#go');g&&g.click();__lg('sefer');},9000);}
 if(st===2&&s>64){st=3;close();UY.a({});UY.open('surus');setTimeout(function(){q('[data-oz=sonsuz]').click();key('ArrowUp',true);__lg('sonsuz yol');},1500);}
 if(st===3&&s>125){st=4;UY.V.pickF({cam:'ic'});__lg('kabin');}
 if(st===4&&s>185){st=5;var x=q('#road .x');x&&x.click();setTimeout(function(){close();UY.a({s:'arac'});UY.open('filo');__lg('filo');},1500);}
 if(st===5&&s>215){st=6;UY.open(null);var t=UY.G.S.trucks[0];UY.play('kirik',1,{t:t});key('ArrowUp',true);__lg('kapadokya');}
 if(st===6&&s>270){st=7;var y=q('#road .x');y&&y.click();setTimeout(function(){close();UY.a({s:'pas'});UY.open('ofis');__lg('pasaport');},1500);}
}catch(e){console.log('SIMERR test '+(e.stack||e));}},500);})();
</script>"""
h = h.replace('<head>', '<head>' + head, 1)
i = h.rfind('</body>')
open(p, 'w', encoding='utf8').write(h[:i] + tail + h[i:])
print('injected')
