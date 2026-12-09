import ts from 'typescript';import fs from 'node:fs';
const files=[...fs.readdirSync('src/core').map(f=>'src/core/'+f),...fs.readdirSync('src/ui').map(f=>'src/ui/'+f)].filter(f=>f.endsWith('.ts')&&!f.includes('i18n'));
const cmp=new Set(JSON.parse(fs.readFileSync('i18n/cmp.json','utf8')));
const TR=/[çğışÇĞİŞ]|(^|[^\p{L}])(ve|bir|için|ile|daire|kat|yıl|ay|usta|arsa)(?=[^\p{L}]|$)/iu;
for(const f of files){const src=fs.readFileSync(f,'utf8');const sf=ts.createSourceFile(f,src,ts.ScriptTarget.Latest,true);
 const inLt=(n)=>{for(let p=n.parent;p;p=p.parent){if(ts.isCallExpression(p)&&ts.isIdentifier(p.expression)&&/^(Lt|Lx)$/.test(p.expression.text))return true;if(ts.isTaggedTemplateExpression(p)&&ts.isIdentifier(p.tag)&&p.tag.text==='Lt')return true;if(ts.isTemplateSpan(p)||ts.isBlock(p))break;}return false;};
 const v=(n)=>{let txt=null;if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))txt=n.text;else if(ts.isTemplateExpression(n))txt=[n.head.text,...n.templateSpans.map(s=>s.literal.text)].join(' ');
  if(txt!==null&&TR.test(txt.replace(/<[^>]*>/g,' '))&&!inLt(n)&&!cmp.has(txt)){const t=txt.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();if(t.length>1&&!/^[\w.#-]+$/.test(t))console.log(f.split('/').pop()+':'+(sf.getLineAndCharacterOfPosition(n.getStart()).line+1)+' '+t.slice(0,90));}
  ts.forEachChild(n,v);};v(sf);}
