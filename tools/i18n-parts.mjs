// Çeviri parçaları: i18n/order.json (sabit anahtar sırası) + i18n/parts/<dil>.<n>.json (dizi) → i18n/<dil>.json
// node tools/i18n-parts.mjs init        → order.json'u eksik anahtarlarla oluştur
// node tools/i18n-parts.mjs show A B    → A..B arası anahtarları numaralı yaz
// node tools/i18n-parts.mjs merge       → parçaları birleştir, yer tutucu/etiket denetimi yap
import fs from 'node:fs';
const [cmd,a,b]=process.argv.slice(2);
if(cmd==='init'){const keys=JSON.parse(fs.readFileSync('i18n/keys.json','utf8'));const en=JSON.parse(fs.readFileSync('i18n/en.json','utf8'));const keep=new Set(fs.existsSync('i18n/keep.json')?JSON.parse(fs.readFileSync('i18n/keep.json','utf8')):[]);
 const old=fs.existsSync('i18n/order.json')?JSON.parse(fs.readFileSync('i18n/order.json','utf8')):[];const have=new Set(old);const add=keys.filter(k=>en[k]===undefined&&!have.has(k)&&!keep.has(k));fs.writeFileSync('i18n/order.json',JSON.stringify([...old,...add]));console.log('order',old.length+add.length,'yeni',add.length);}
if(cmd==='show'){const o=JSON.parse(fs.readFileSync('i18n/order.json','utf8'));for(let i=+a;i<Math.min(+b,o.length);i++)console.log(i+' '+JSON.stringify(o[i]));}
if(cmd==='merge'){const o=JSON.parse(fs.readFileSync('i18n/order.json','utf8'));fs.mkdirSync('i18n/parts',{recursive:true});let bad=0;
 for(const lg of ['en','es','ar']){const D=JSON.parse(fs.readFileSync(`i18n/${lg}.json`,'utf8'));
  for(const f of fs.readdirSync('i18n/parts').filter(f=>/^\d+\.json$/.test(f))){const st=+f.split('.')[0];const arr=JSON.parse(fs.readFileSync('i18n/parts/'+f,'utf8'))[lg]||[];
   arr.forEach((t,i)=>{const k=o[st+i];if(k===undefined){console.log('FAZLA',f,i);bad++;return;}
    const ph=(x)=>(x.match(/\{\d+\}/g)||[]).sort().join(),tg=(x)=>(x.match(/<\/?[a-z]+/g)||[]).sort().join();
    if(ph(k)!==ph(t)){console.log('YER TUTUCU',lg,st+i,JSON.stringify(k).slice(0,80),'→',JSON.stringify(t).slice(0,80));bad++;}
    if(tg(k)!==tg(t)){console.log('ETİKET',lg,st+i,JSON.stringify(t).slice(0,80));bad++;}
    D[k]=t;});}
  fs.writeFileSync(`i18n/${lg}.json`,JSON.stringify(D,null,0).replace(/","/g,'",\n"'));console.log(lg,Object.keys(D).length);}
 console.log('sorun',bad);}
