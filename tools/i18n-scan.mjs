// Kaynak koddaki oyuncuya görünen Türkçe metinleri bulur.
// Kullanım: node tools/i18n-scan.mjs [--list] → i18n/keys.json (anahtar → {file, n})
import ts from 'typescript';import fs from 'node:fs';import path from 'node:path';
const FILES=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const files=FILES.length?FILES:[...fs.readdirSync('src/core').map(f=>'src/core/'+f),...fs.readdirSync('src/ui').map(f=>'src/ui/'+f)].filter(f=>f.endsWith('.ts'));
const TR=/[çğıöşüÇĞİÖŞÜ]|\b(ve|bir|bu|ile|için|var|yok|yıl|ay|kat|usta|para|ev|daire|proje|arsa|patron)\b/i;
// Oyuncuya görünmeyen bağlamlar: karşılaştırma, anahtar, css, id vb.
export function isText(s){if(!s||s.length<2)return false;if(!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(s))return false;
 if(/^[a-z_][\w-]*$/.test(s)&&!TR.test(s))return false; // tanımlayıcı
 if(/^[#.]?[a-z-]+(\s|$)/.test(s)&&/[:{;]|^(div|span|button|p|h\d|label|input)\b/.test(s)&&!/[çğıöşü]/i.test(s))return false;
 return TR.test(s)||/[A-ZÇĞİÖŞÜ][a-zçğıöşü]+ [a-zçğıöşü]/.test(s);}
const keys=new Map();
for(const f of files){const src=fs.readFileSync(f,'utf8');const sf=ts.createSourceFile(f,src,ts.ScriptTarget.Latest,true);
 const visit=(n)=>{if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)){if(isText(n.text)){const k=n.text;const e=keys.get(k)||{f:new Set(),n:0};e.f.add(path.basename(f));e.n++;keys.set(k,e);}}
  else if(ts.isTemplateExpression(n)){const parts=[n.head.text,...n.templateSpans.map(s=>s.literal.text)];const k=parts.join('{}');if(isText(parts.join(' '))){const e=keys.get(k)||{f:new Set(),n:0};e.f.add(path.basename(f));e.n++;keys.set(k,e);}}
  ts.forEachChild(n,visit);};visit(sf);}
let chars=0;for(const k of keys.keys())chars+=k.length;
console.log('anahtar',keys.size,'karakter',chars);
const by={};for(const [k,e] of keys){for(const f of e.f)by[f]=(by[f]||0)+k.length;}console.log(by);
