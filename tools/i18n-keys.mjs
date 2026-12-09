// Lt(...) ve Lt`...` çağrılarından anahtarları çıkarır → i18n/keys.json ; eksik çevirileri listeler.
// node tools/i18n-keys.mjs            → özet
// node tools/i18n-keys.mjs todo en 0 200   → en için çevrilmemiş anahtarların 0..200 arası (JSON)
import ts from 'typescript';import fs from 'node:fs';
const files=[...fs.readdirSync('src/core').map(f=>'src/core/'+f),...fs.readdirSync('src/ui').map(f=>'src/ui/'+f)].filter(f=>f.endsWith('.ts'));
const keys=new Map();const add=(k,f)=>{if(!keys.has(k))keys.set(k,f);};
for(const f of files){const sf=ts.createSourceFile(f,fs.readFileSync(f,'utf8'),ts.ScriptTarget.Latest,true);
 const v=(n)=>{if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&n.expression.text==='Lt'){const a=n.arguments[0];if(a&&(ts.isStringLiteral(a)||ts.isNoSubstitutionTemplateLiteral(a)))add(a.text,f);}
  if(ts.isTaggedTemplateExpression(n)&&ts.isIdentifier(n.tag)&&n.tag.text==='Lt'){const t=n.template;if(ts.isNoSubstitutionTemplateLiteral(t))add(t.text,f);else{let k=t.head.text;t.templateSpans.forEach((s,i)=>{k+='{'+i+'}'+s.literal.text;});add(k,f);}}
  ts.forEachChild(n,v);};v(sf);}
for(const k of JSON.parse(fs.readFileSync('i18n/cmp.json','utf8')))add(k,'cmp');
for(const k of (fs.existsSync('i18n/extra.json')?JSON.parse(fs.readFileSync('i18n/extra.json','utf8')):[]))add(k,'extra');
const all=[...keys.keys()];fs.writeFileSync('i18n/keys.json',JSON.stringify(all,null,0));
const [cmd,lg,a,b]=process.argv.slice(2);
if(cmd==='todo'){const d=JSON.parse(fs.readFileSync(`i18n/${lg}.json`,'utf8'));const todo=all.filter(k=>d[k]===undefined);const sl=todo.slice(+a||0,+b||todo.length);
 const o={};for(const k of sl)o[k]='';process.stdout.write(JSON.stringify(o,null,0).replace(/","/g,'",\n"'));console.error(`\n${lg}: ${todo.length} eksik`);}
else{let ch=0;for(const k of all)ch+=k.length;console.log('anahtar',all.length,'karakter',ch);for(const l of ['en','es','ar']){const d=JSON.parse(fs.readFileSync(`i18n/${l}.json`,'utf8'));console.log(l,'eksik',all.filter(k=>d[k]===undefined).length,'fazla',Object.keys(d).filter(k=>!keys.has(k)).length);}}
