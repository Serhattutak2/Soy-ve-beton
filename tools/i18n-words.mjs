// Lt dışındaki, tek kelimelik küçük harfli Türkçe dizeleri listeler (kimlik olmayanları elle ayıklamak için)
import ts from 'typescript';import fs from 'node:fs';
const files=[...fs.readdirSync('src/core').map(f=>'src/core/'+f),...fs.readdirSync('src/ui').map(f=>'src/ui/'+f)].filter(f=>f.endsWith('.ts')&&!f.includes('i18n'));
const keys=JSON.parse(fs.readFileSync('i18n/keys.json','utf8'));const en=JSON.parse(fs.readFileSync('i18n/en.json','utf8'));
const tk=s=>s.toLocaleLowerCase('tr').match(/[a-zçğıöşüâî]{2,}/g)||[];const enT=new Set();for(const k in en)for(const t of en[k].toLowerCase().match(/[a-z]{2,}/g)||[])enT.add(t);
const trW=new Set();for(const k of keys)for(const t of tk(k))if(!enT.has(t))trW.add(t);
const out=new Map();
for(const f of files){const src=fs.readFileSync(f,'utf8');const sf=ts.createSourceFile(f,src,ts.ScriptTarget.Latest,true);
 const v=(n)=>{if((ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))&&/^[a-zçğıöşü]+$/.test(n.text)&&trW.has(n.text)){const p=n.parent;
   const ctx=ts.isPropertyAssignment(p)&&p.name!==n?'prop:'+p.name.getText():ts.isBinaryExpression(p)?'bin':ts.isCallExpression(p)?'call:'+p.expression.getText().slice(-12):ts.isConditionalExpression(p)?'cond':ts.isArrayLiteralExpression(p)?'arr':p.kind;
   const k=n.text+' '+ctx;out.set(k,(out.get(k)||[]).concat(f.split('/').pop()+':'+(sf.getLineAndCharacterOfPosition(n.getStart()).line+1)));}
  ts.forEachChild(n,v);};v(sf);}
for(const [k,v] of [...out].sort())console.log(k,'|',v.slice(0,4).join(' '));
