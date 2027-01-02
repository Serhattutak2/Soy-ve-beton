const fs=require('fs');const R=JSON.parse(fs.readFileSync('/tmp/bt/replay.json'));
const lg=p=>Math.log(p/(1-p)),sg=x=>1/(1+Math.exp(-x)),cl=p=>Math.min(0.995,Math.max(0.005,p));
const rows=[];for(const M of R)for(const pt of M.pts)for(const c of pt.candN){if(c.pBook==null||(c.res!=='won'&&c.res!=='lost'))continue;rows.push([cl(c.p),cl(c.pBook),c.res==='won'?1:0,c.cat,pt.at])}
console.log('aday',rows.length);
const ll=(f)=>rows.reduce((s,r)=>{const q=f(r);return s-(r[2]?Math.log(q):Math.log(1-q))},0)/rows.length;
for(const a of [0,0.2,0.4,0.5,0.6,0.8,1])console.log('model ağırlığı',a,ll(r=>sg(a*lg(r[0])+(1-a)*lg(r[1]))).toFixed(4));
// kategori başına
const cats=[...new Set(rows.map(r=>r[3]))];
for(const c of cats){const rr=rows.filter(r=>r[3]===c);const L=(f)=>rr.reduce((s,r)=>{const q=f(r);return s-(r[2]?Math.log(q):Math.log(1-q))},0)/rr.length;console.log(c.padEnd(14),rr.length,'model',L(r=>r[0]).toFixed(3),'site',L(r=>r[1]).toFixed(3),'yarı',L(r=>sg(0.5*lg(r[0])+0.5*lg(r[1]))).toFixed(3),'gerçek %',(rr.reduce((s,r)=>s+r[2],0)/rr.length*100).toFixed(1),'model %',(rr.reduce((s,r)=>s+r[0],0)/rr.length*100).toFixed(1),'site %',(rr.reduce((s,r)=>s+r[1],0)/rr.length*100).toFixed(1))}
