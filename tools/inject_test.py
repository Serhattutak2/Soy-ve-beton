# Park Et Usta — simülatör testi için: hata göstergesi + FPS sayacı + otomatik sürüş (sadece test derlemesinde).
import sys
p = sys.argv[1]
h = open(p, encoding='utf8').read()
head = r"""<script>
var __t0=Date.now();window.__E=[];
function __lg(x){try{console.log('SIMLOG '+((Date.now()-__t0)/1000).toFixed(1)+'s '+x);}catch(e){}}
function __box(){var d=document.getElementById('__dbg');if(!d){d=document.createElement('div');d.id='__dbg';d.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:40%;overflow:auto;background:rgba(150,0,0,.9);color:#fff;font:11px monospace;z-index:2147483647;padding:6px;white-space:pre-wrap;pointer-events:none';(document.body||document.documentElement).appendChild(d);}d.textContent=__E.join('\n');}
window.onerror=function(m,s,l,c,e){var t='HATA: '+m+' @'+l+':'+c+(e&&e.stack?' '+String(e.stack).slice(0,300):'');__E.push(t);console.log('SIMERR '+t);__box();};
window.addEventListener('unhandledrejection',function(e){var t='REJ: '+(e.reason&&e.reason.stack||e.reason);__E.push(t);console.log('SIMERR '+t);__box();});
</script>"""
tail = r"""<script>
(function(){
  var fpsEl=document.createElement('div');fpsEl.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:4px;z-index:2147483646;background:rgba(0,0,0,.7);color:#3f3;font:bold 14px monospace;padding:2px 8px;border-radius:6px;pointer-events:none';document.body.appendChild(fpsEl);
  var fr=0,t1=performance.now(),worst=0,last=performance.now();
  function loop(){var n=performance.now();worst=Math.max(worst,n-last);last=n;fr++;if(n-t1>=2000){var f=Math.round(fr*1000/(n-t1));fpsEl.textContent='FPS '+f+'  en uzun kare '+Math.round(worst)+'ms';console.log('SIMFPS '+((Date.now()-__t0)/1000).toFixed(0)+'s fps='+f+' worst='+Math.round(worst)+'ms');fr=0;t1=n;worst=0;}requestAnimationFrame(loop);}
  requestAnimationFrame(loop);
  var lt=document.getElementById('loadtxt');if(lt)new MutationObserver(function(){__lg('yükleme: '+lt.textContent);}).observe(lt,{childList:true,characterData:true,subtree:true});
  setInterval(function(){__lg('nabız');},5000);
  function key(c,down){window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:c,key:c,bubbles:true}));}
  var started=false,tStart=0;
  setInterval(function(){
    var ld=document.getElementById('loading');
    var loaded=ld&&getComputedStyle(ld).display==='none';
    if(loaded&&!started){started=true;tStart=Date.now();__lg('yükleme bitti');setTimeout(function(){var b=document.getElementById('bfree');b&&b.click();__lg('serbest sürüş');},2500);}
    if(!started||!tStart)return;
    var s=(Date.now()-tStart)/1000;
    var tk=document.getElementById('tutok');if(tk&&tk.offsetParent){tk.click();__lg('ipucu kapatıldı');}
    if(s>5&&s<40){key('KeyW',true);var ph=Math.floor(s)%10;key('KeyD',ph===6||ph===7);key('KeyA',ph===2);}
    if(s>=40&&s<41){key('KeyW',false);key('KeyD',false);key('KeyA',false);var c=document.getElementById('bcam');c&&c.click();__lg('kamera');}
    if(s>=41&&s<70){key('KeyW',true);key('KeyA',Math.floor(s)%8===3);}
  },250);
})();
</script>"""
h = h.replace('<head>', '<head>' + head, 1)
i = h.rfind('</body>')
h = h[:i] + tail + h[i:]
open(p, 'w', encoding='utf8').write(h)
print('injected')
