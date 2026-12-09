// Türkçe metin içeren, HTML barındıran düz tırnaklı dizeleri şablona çevirir (sonra i18n-wrap çalıştırılır).
import ts from 'typescript';import fs from 'node:fs';
const TR=/[çğışöüÇĞİŞÖÜ]|(^|[^\p{L}])(ve|bir|için|ile|daire|kat|yıl|ay|usta|arsa|yok|var)(?=[^\p{L}]|$)/iu;
for(const f of process.argv.slice(2)){let src=fs.readFileSync(f,'utf8');const sf=ts.createSourceFile(f,src,ts.ScriptTarget.Latest,true);const ed=[];
 const v=(n)=>{if(ts.isStringLiteral(n)&&/<[a-z\/]/i.test(n.text)&&TR.test(n.text.replace(/<[^>]*>/g,' '))&&!n.text.includes('`')&&!n.text.includes('${')){ed.push({s:n.getStart(),e:n.end,t:'`'+n.text.replace(/\\/g,'\\\\')+'`'});}ts.forEachChild(n,v);};v(sf);
 ed.sort((a,b)=>b.s-a.s);for(const x of ed)src=src.slice(0,x.s)+x.t+src.slice(x.e);fs.writeFileSync(f,src);console.log(f,ed.length);}
