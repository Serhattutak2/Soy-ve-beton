// Dil desteği. Kaynak metin Türkçedir; L(...) / L`...` çeviriyi döndürür, bulunamazsa Türkçe kalır.
// Anahtar: şablonun sabit parçaları {0},{1}... ile birleştirilmiş hali. Dil oyun yüklenirken bir kez seçilir; değiştirince sayfa yeniden yüklenir.
import en from '../../i18n/en.json';
import es from '../../i18n/es.json';
import ar from '../../i18n/ar.json';
export type Lang='tr'|'en'|'es'|'ar';
export const LANGS:{k:Lang;n:string}[]=[{k:'tr',n:'Türkçe'},{k:'en',n:'English'},{k:'es',n:'Español'},{k:'ar',n:'العربية'}];
const D:Record<string,Record<string,string>>={en,es,ar} as any;
function detect():Lang{try{const s=localStorage.getItem('sb_lang');if(s&&['tr','en','es','ar'].includes(s))return s as Lang;}catch{}
 const nl=((globalThis as any).navigator?.languages||[(globalThis as any).navigator?.language||'tr']) as string[];
 for(const x of nl){const k=String(x||'').slice(0,2).toLowerCase();if(k==='tr'||k==='en'||k==='es'||k==='ar')return k as Lang;}
 return 'en';}
const P=(globalThis as any).process;
export let lang:Lang=P?.versions?.node?(P.env.SB_LANG||'tr'):detect();
export const isTr=()=>lang==='tr';
export function setLang(k:Lang){lang=k;try{localStorage.setItem('sb_lang',k);}catch{}}
/** Test için: dili koşarken değiştir */
export function _forceLang(k:Lang){lang=k;}
const miss=new Set<string>();export const missing=()=>[...miss];
function fill(t:string,v:any[]){return t.replace(/\{(\d+)\}/g,(m,i)=>i<v.length?String(v[+i]):m);}
export function Lt(s:string):string;
export function Lt(s:TemplateStringsArray,...v:any[]):string;
export function Lt(s:any,...v:any[]):string{
 if(typeof s==='string'){if(lang==='tr')return s;const t=D[lang][s];if(t===undefined){miss.add(s);return s;}return t;}
 const key=s.length===1?s[0]:s.reduce((a:string,b:string,i:number)=>a+'{'+(i-1)+'}'+b);
 if(lang==='tr')return fill(key,v);
 const t=D[lang][key];if(t===undefined){miss.add(key);return fill(key,v);}return fill(t,v);}
/** Ekranda gösterilen iç değerler (ör. "Dükkân", "Güney"): tam eşleşme varsa çevir */
export function Lx(s:any):string{const x=String(s);if(lang==='tr')return x;const t=D[lang][x];return t===undefined?x:t;}
export const locale=()=>lang==='tr'?'tr-TR':lang==='es'?'es-ES':lang==='ar'?'ar-u-nu-latn':'en-US';
