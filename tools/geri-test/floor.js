const fs=require('fs');const ms=JSON.parse(fs.readFileSync('/tmp/bt/matches.json'));const tune=new Set(ms.filter((_,i)=>i%3===0).map(m=>m.id));
const R=JSON.parse(fs.readFileSync('/tmp/bt/replay.json')).filter(M=>!tune.has(M.id));
for(const fl of [1.25,1.30]){let n=0,w=0,sp=0,so=0,pnl=0;const byCat={};let nm=0;
 for(const M of R){const seen=new Set();let any=false;for(const pt of M.pts){const c=pt.candN.filter(x=>1/x.p>=fl).sort((a,b)=>b.g-a.g);const sh=[],pc={};for(const x of c){if(sh.length>=2)break;if(pc[x.cat])continue;pc[x.cat]=1;sh.push(x)}
  for(const x of sh){if(seen.has(x.id))continue;seen.add(x.id);if(x.res!=='won'&&x.res!=='lost')continue;any=true;n++;sp+=x.p;const o=1/x.p;so+=o;const y=x.res==='won';if(y)w++;pnl+=y?o-1:-1;const b=byCat[x.cat]=byCat[x.cat]||[0,0];b[0]++;if(y)b[1]++;}}if(any)nm++}
 console.log('oran tabanı',fl,'|',n,'tahmin,',nm,'maçta | tuttu %'+(100*w/n).toFixed(1),'model %'+(100*sp/n).toFixed(1),'| ort. adil oran',(so/n).toFixed(2),'| adil orandan oynansa ROI %'+(100*pnl/n).toFixed(1));
 for(const [k,b] of Object.entries(byCat))console.log('   ',k.padEnd(12),b[0],'%'+(100*b[1]/b[0]).toFixed(1));}
