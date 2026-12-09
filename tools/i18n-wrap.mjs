// Oyuncuya görünen Türkçe metinleri L(...) / L`...` ile sarar (bir kez çalıştırılır, idempotent).
// HTML şablonlarında yalnızca etiket dışındaki metin parçaları ve title/aria-label/placeholder değerleri sarılır.
import ts from 'typescript';import fs from 'node:fs';
const TRCH=/[çğıöşüÇĞİÖŞÜ]/;
const TRW=/(^|[^A-Za-zçğıöşü])(ve|bir|bu|ile|için|var|yok|yıl|ay|kat|usta|para|ev|daire|proje|arsa|patron|sen|ne|de|da|mi|ki|en|olarak|gibi|kadar|her|hiç|daha|çok|az|yeni|eski|iyi|kötü)([^A-Za-zçğıöşü]|$)/i;
const isText=(s)=>{const t=s.trim();if(t.length<2||!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(t))return false;
 if(/^[a-z_][\w-]*$/.test(t))return false; // küçük harfli tek kelime = kimlik
 if(/^[\w-]+(\s+[\w-]+)*$/.test(t)&&!TRCH.test(t)&&!/^[A-Z]/.test(t)&&!TRW.test(t))return false; // css sınıfları
 if(/^(https?:|\/|\.|#[0-9a-f]{3})/i.test(t))return false;
 return TRCH.test(t)||TRW.test(t)||/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]/.test(t);};
const SKIPCALL=/^(Lt|Lx|includes|indexOf|startsWith|endsWith|test|getItem|setItem|removeItem|querySelector|querySelectorAll|getElementById|add|remove|toggle|contains|addEventListener|setAttribute|getAttribute|matches|closest|replace|split|match|sfx|haptic|key|has|get|set|delete|L|e_raw|createElement|log_k)$/;
const files=process.argv.slice(2);
const LOOSE=process.env.LOOSE==='1';let trW=new Set();
if(LOOSE){const keys=JSON.parse(fs.readFileSync('i18n/keys.json','utf8'));const en=JSON.parse(fs.readFileSync('i18n/en.json','utf8'));const tk=s=>s.toLocaleLowerCase('tr').match(/[a-zçğıöşüâî]{2,}/g)||[];const enT=new Set();for(const k in en)for(const t of en[k].toLowerCase().match(/[a-z]{2,}/g)||[])enT.add(t);for(const k of keys)for(const t of tk(k))if(!enT.has(t))trW.add(t);for(const x of ['px','div','span','class','data','style','nm','tag','row','sec','item','var','rgba','solid','auto','none'])trW.delete(x);}
const looseTxt=(s)=>{const tk=s.replace(/<[^>]*>/g,' ').toLocaleLowerCase('tr').match(/[a-zçğıöşüâî]{2,}/g)||[];return tk.some(t=>trW.has(t));};
// 1) karşılaştırmada kullanılan sabitler: bunlar iç değerdir, sarılmaz (ekranda e() çevirir)
const cmp=new Set();
const lit=(n)=>ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n);
for(const f of files){const sf=ts.createSourceFile(f,fs.readFileSync(f,'utf8'),ts.ScriptTarget.Latest,true);
 const v=(n)=>{if(ts.isBinaryExpression(n)&&[ts.SyntaxKind.EqualsEqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsEqualsToken,ts.SyntaxKind.EqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsToken,ts.SyntaxKind.InKeyword].includes(n.operatorToken.kind)){for(const x of [n.left,n.right])if(lit(x))cmp.add(x.text);}
  if(ts.isCaseClause(n)&&lit(n.expression))cmp.add(n.expression.text);
  if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&/^(includes|indexOf|startsWith|endsWith)$/.test(n.expression.name.text)){for(const a of n.arguments)if(lit(a))cmp.add(a.text);if(ts.isArrayLiteralExpression(n.expression.expression))for(const a of n.expression.expression.elements)if(lit(a))cmp.add(a.text);}
  if(ts.isLiteralTypeNode(n)&&lit(n.literal))cmp.add(n.literal.text);
  ts.forEachChild(n,v);};v(sf);}
fs.writeFileSync('i18n/cmp.json',JSON.stringify([...cmp].filter(isText).sort(),null,1));
let total=0;
for(const f of files){let src=fs.readFileSync(f,'utf8');const sf=ts.createSourceFile(f,src,ts.ScriptTarget.Latest,true);const ed=[];
 const ins=(pos,txt)=>ed.push({pos,txt});
 const skipCtx=(n)=>{const p=n.parent;if(!p)return true;
  if(ts.isPropertyAssignment(p)&&p.name===n)return true;if(ts.isPropertySignature(p)||ts.isLiteralTypeNode(p))return true;
  if(ts.isImportDeclaration(p)||ts.isExportDeclaration(p)||ts.isExternalModuleReference(p))return true;
  if(ts.isElementAccessExpression(p)&&p.argumentExpression===n)return true;
  if(ts.isCaseClause(p))return true;
  if(ts.isBinaryExpression(p)&&[ts.SyntaxKind.EqualsEqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsEqualsToken,ts.SyntaxKind.EqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsToken,ts.SyntaxKind.InKeyword].includes(p.operatorToken.kind))return true;
  if(ts.isCallExpression(p)){const c=p.expression;const nm=ts.isIdentifier(c)?c.text:ts.isPropertyAccessExpression(c)?c.name.text:'';if(SKIPCALL.test(nm))return true;if(nm==='RegExp')return true;}
  if(ts.isTaggedTemplateExpression(p))return true;
  if(ts.isArrayLiteralExpression(p)&&p.parent&&ts.isPropertyAccessExpression(p.parent)&&/^(includes|indexOf)$/.test(p.parent.name.text))return true;
  return false;};
 const visit=(n)=>{
  if(lit(n)&&!ts.isTaggedTemplateExpression(n.parent)){if(isText(n.text)&&!cmp.has(n.text)&&!skipCtx(n)){
    if(/<[a-z\/]/i.test(n.text)&&ts.isNoSubstitutionTemplateLiteral(n)){htmlTpl(n,[{s:n.getStart()+1,e:n.end-1}]);}
    else if(/<[a-z\/]/i.test(n.text)){/* düz tırnaklı html: elle */}
    else{ins(n.getStart(),/[\w$]/.test(src[n.getStart()-1]||'')?' Lt(':'Lt(');ins(n.end,')');total++;}}}
  else if(ts.isTemplateExpression(n)&&!ts.isTaggedTemplateExpression(n.parent)){
   const parts=[n.head.text,...n.templateSpans.map(s=>s.literal.text)];const all=parts.join(' ');
   // statik parçaların kaynak aralıkları (backtick, ${ ve } hariç)
   const segs=[{s:n.head.getStart()+1,e:n.head.end-2}];for(const sp of n.templateSpans){const L=sp.literal;segs.push({s:L.getStart()+1,e:ts.isTemplateTail(L)?L.end-1:L.end-2});}
   if(/<[a-z\/]/i.test(parts.join('')))htmlTpl(n,segs);
   else if((isText(all)||(LOOSE&&looseTxt(parts.join(' '))&&!/^[\s\w-]*$/.test(parts.join('')) ))&&!skipCtx(n)&&parts.some(p=>isText(p)||/[A-Za-zçğıöşü]{2}/.test(p))){ins(n.getStart(),/[\w$]/.test(src[n.getStart()-1]||'')?' Lt':'Lt');total++;}}
  ts.forEachChild(n,visit);};
 // HTML şablonu: etiket dışı metin koşularını ${L`...`} ile sar
 function htmlTpl(n,segs){let inTag=false,q='';let run=null;const runs=[];
  const close=(pos)=>{if(run){run.e=pos;runs.push(run);run=null;}};
  for(let si=0;si<segs.length;si++){const {s,e}=segs[si];const raw=src.slice(s,e);
   for(let i=0;i<raw.length;i++){const ch=raw[i],pos=s+i;
    if(inTag){if(q){if(ch===q)q='';else if(ch==='"'||ch==="'")q=q;}else if(ch==='"'||ch==="'"){q=ch;attr(si,s,raw,i);}else if(ch==='>')inTag=false;continue;}
    if(ch==='<'&&/[a-zA-Z\/!]/.test(raw[i+1]||'')){close(pos);inTag=true;continue;}
    if(!run){if(/\s/.test(ch))continue;run={s:pos,txt:''};}run.txt+=ch;run.last=pos+1;}
   if(si<segs.length-1){if(inTag){/* öznitelik içinde ifade */}else if(run){run.txt+='{x}';run.last=segs[si+1].s;}else{/* ifade ile başlayan koşu */run={s:e,txt:'{x}',sub:true};run.last=segs[si+1].s;}}}
  close(0);
  for(const r of runs){let end=r.last;// sondaki boşlukları dışarıda bırak
   const body=r.txt.replace(/\s+$/,'');const statics=body.replace(/\{x\}/g,' ');if(!isText(statics))continue;
   let st=r.s;if(r.sub){st=st;} // ifadeyle başlıyorsa: ${ öncesinden başlat
   const startTxt=r.sub?'`':'${Lt`';
   if(r.sub){// koşu bir ${expr} ile başlıyor: "${" konumuna kadar geri git
    const dollar=src.lastIndexOf('${',st+2);ins(dollar,'${Lt`');}else ins(st,'${Lt`');
   // bitiş: son statik karakterden sonra
   let ep=end;while(ep>st&&/\s/.test(src[ep-1]))ep--;
   // koşu bir ${expr} ile bitiyorsa ep, sonraki statik parçanın başıdır → "}" sonrası
   ins(ep,'`}');total++;}
 }
 function attr(si,s,raw,i){const m=/(title|aria-label|placeholder|alt)=$/.exec(raw.slice(Math.max(0,i-12),i));if(!m)return;const q=raw[i];const j=raw.indexOf(q,i+1);if(j<0)return;const v=raw.slice(i+1,j);if(v.includes('${')||!isText(v))return;ins(s+i+1,'${Lt`');ins(s+j,'`}');total++;}
 visit(sf);
 if(!ed.length)continue;ed.sort((a,b)=>b.pos-a.pos||0);for(const x of ed)src=src.slice(0,x.pos)+x.txt+src.slice(x.pos);
 if(!/import \{Lt[,}]/.test(src)){const rel=f.includes('/core/')?'./i18n':'../core/i18n';src=`import {Lt} from '${rel}';\n`+src;}
 fs.writeFileSync(f,src);}
console.log('sarılan',total,'karşılaştırma sabiti',cmp.size);
