const fs=require('fs');const ms=JSON.parse(fs.readFileSync('/tmp/bt/matches.json'));const tune=new Set(ms.filter((_,i)=>i%3===0).map(m=>m.id));
const R=JSON.parse(fs.readFileSync('/tmp/bt/replay.json'));
for(const [nm,f] of [['ayar seti',M=>tune.has(M.id)],['görülmemiş maçlar',M=>!tune.has(M.id)]]){
 for(const v of ['candO','candN']){let n=0,w=0,sp=0;const pm={};
  for(const M of R.filter(f)){const seen=new Set();for(const pt of M.pts){const c=pt[v].slice().sort((a,b)=>b.g-a.g);const sh=[],pc={};for(const x of c){if(sh.length>=2)break;if(pc[x.cat])continue;pc[x.cat]=1;sh.push(x)}for(const x of sh){if(seen.has(x.id))continue;seen.add(x.id);if(x.res!=='won'&&x.res!=='lost')continue;n++;sp+=x.p;if(x.res==='won')w++;}}}
  console.log(nm.padEnd(18),v==='candO'?'eski v2.7':'yeni v2.8',n,'tahmin','tuttu %'+(100*w/n).toFixed(1),'model %'+(100*sp/n).toFixed(1));}}
// maç başına ilk tahmin
for(const v of ['candO','candN']){let n=0,w=0;for(const M of R){for(const pt of M.pts){const c=pt[v].filter(x=>x.res==='won'||x.res==='lost').sort((a,b)=>b.g-a.g);if(c.length){n++;if(c[0].res==='won')w++;break}}}console.log('maç başına sadece ilk tahmin',v,n,'%'+(100*w/n).toFixed(1))}
// örnek maç
const ex=R.find(M=>/Leicester/.test(M.home)&&/Manchester City|Chelsea|Liverpool/.test(M.away))||R[5];
console.log('\nÖRNEK:',ex.home,'-',ex.away,ex.date,'final',ex.fin.h+'-'+ex.fin.a);
for(const pt of ex.pts){const c=pt.candN.slice().sort((a,b)=>b.g-a.g);const sh=[],pc={};for(const x of c){if(sh.length>=2)break;if(pc[x.cat])continue;pc[x.cat]=1;sh.push(x)}console.log(String(pt.at).padEnd(3),pt.sh+'-'+pt.sa,'xG',pt.st.xg.join('-'),'|',sh.map(x=>`${x.label} %${Math.round(x.p*100)} giriş ${((1/x.p)*1.07).toFixed(2)} → ${x.res==='won'?'TUTTU':'YATTI'}`).join(' ; ')||'bu tur yok')}
