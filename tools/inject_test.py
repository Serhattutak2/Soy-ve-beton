# Park Et Usta — simülatör testi için (A/B: önce önceki sürüm, sonra ?yeni ile yeni sürüm): hata göstergesi + FPS sayacı + otomatik sürüş (sadece test derlemesinde).
import sys
p = sys.argv[1]
h = open(p, encoding='utf8').read()
head = r"""<script>
var __t0=Date.now();window.__E=[];
try{var __s=JSON.parse(localStorage.getItem('peu')||'{}');if(__s.quality!==1){__s.quality=1;localStorage.setItem('peu',JSON.stringify(__s));}}catch(e){}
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
    if(s>9&&!window.__benchOn){window.__benchOn=1;bench();}
  },250);
  // --- sabit ölçüm: aynı yerler, aynı süreler; önce yeni sürüm, sonra ?prev ile önceki sürüm ---
  var Q=location.search, TAG=(Q.indexOf('yeni')>=0?'YENI':'ONCEKI')+(Q.indexOf('2')>=0?'2':'1');
  function meas(name,sec,setup,done,now){
    // takilma50/100: 50/100 ms'den uzun kare sayısı (gözle görülen takılma)
    var fr=0,worst=0,l50=0,l100=0,t0=0,last=0,did=!now;
    function out(n){console.log('SIMBENCH '+TAG+' '+name+' fps='+(fr*1000/(n-t0)).toFixed(1)+' worst='+Math.round(worst)+'ms takilma50='+l50+' takilma100='+l100);done&&done();}
    function f(){var n=performance.now(),d=n-last;
      if(!did){did=true;try{setup&&setup();}catch(e){__lg('bench hata '+e);}last=performance.now();requestAnimationFrame(f);return;}
      worst=Math.max(worst,d);d>50&&l50++;d>100&&l100++;last=n;fr++;
      if(n-t0<sec*1000)requestAnimationFrame(f);else out(n);}
    if(now){t0=last=performance.now();requestAnimationFrame(f);return;}
    try{setup&&setup();}catch(e){__lg('bench hata '+e);}
    setTimeout(function(){t0=last=performance.now();requestAnimationFrame(f);},1500);
  }
  function bench(){
    var g=window.__game(),T=g.THREE,P=g.city&&g.city.parkRect;
    function put(x,z,yaw){g.car.place(new T.Vector3(x,0.6,z),yaw);g.car.setDrive&&g.car.setDrive('D');}
    var qq='?';try{qq=JSON.parse(localStorage.getItem('peu')||'{}').quality;}catch(e){}
    __lg('bench basla '+TAG+' kalite='+qq);
    meas('yol',6,function(){window.__camOverride=null;put(-36.75,-200,0);key('KeyW',true);},function(){
     key('KeyW',false);
     meas('park',5,function(){put(P.cx-P.w*0.36,P.cz-P.w*0.2,Math.PI*0.5);window.__camOverride=function(){var k=g.camera;k.position.set(P.cx+P.w*0.5+4,1.7,P.cz+P.w*0.18);k.lookAt(P.cx,0.2,P.cz-P.w*0.1);k.fov=55;k.updateProjectionMatrix();};},function(){
      meas('deniz',4,function(){window.__camOverride=function(){var k=g.camera;k.position.set(-40,5,256);k.lookAt(60,12,900);k.fov=60;k.updateProjectionMatrix();};},function(){
       meas('drift',6,function(){window.__camOverride=null;put(-36.75,-200,0);key('KeyW',true);setTimeout(function(){key('KeyD',true);key('Space',true);},3000);},function(){
        key('KeyW',false);key('KeyD',false);key('Space',false);
        meas('gece',5,function(){put(-36.75,-200,0);key('KeyW',true);g.setTime&&g.setTime(2);},function(){
         key('KeyW',false);
         meas('kar',5,function(){put(-36.75,-200,0);key('KeyW',true);var b=document.querySelector('[data-w="2"]');b&&b.click();},function(){
          key('KeyW',false);
          meas('kokpit',5,function(){put(-36.75,-200,0);key('KeyW',true);var c=document.getElementById('bcam');c&&(c.click(),c.click());},function(){
           key('KeyW',false);var c=document.getElementById('bcam');c&&c.click();var b=document.querySelector('[data-w="0"]');b&&b.click();g.setTime&&g.setTime(0);
           __lg('bench bitti '+TAG);
           var nx={ONCEKI1:'?yeni',YENI1:'?prev2',ONCEKI2:'?yeni2'}[TAG];
           nx&&setTimeout(function(){location.href=location.pathname+nx;},1500);
          },true);},true);},true);});});});});
  }
})();
</script>"""
h = h.replace('<head>', '<head>' + head, 1)
old_tag = '<script type="module" src="game.js"></script>'
assert old_tag in h
h = h.replace(old_tag, '<script>document.write(\'<script type="module" src="\'+(location.search.indexOf("yeni")>=0?"game.js":"game_prev.js")+\'"><\\/script>\');</script>')
i = h.rfind('</body>')
h = h[:i] + tail + h[i:]
open(p, 'w', encoding='utf8').write(h)
print('injected')
