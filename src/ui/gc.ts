// Game Center: başarımlar ve "en büyük hanedan serveti" sıralaması (yalnızca iOS'ta çalışır)
import type {World} from '../core/types';
import {netWorth} from '../core/util';
const GC=()=>(window as any).Capacitor?.Plugins?.GameCenter;
export const PREFIX='com.serhattutak.soyvebeton.';
export const LB_SERVET=PREFIX+'lb.servet';
let ok=false;const sent=new Set<string>();let lastY=-1;
export const gcAvailable=()=>!!GC()&&!!(window as any).Capacitor?.isNativePlatform?.();
export async function gcSignIn(){if(!gcAvailable())return;try{const r=await GC().signIn();ok=!!r?.ok;}catch{ok=false;}}
/** Her karede çağrılır; yeni başarımları ve yıllık serveti gönderir */
export function gcSync(w:World,year:number){if(!ok)return;
 const ids=Object.keys(w.ach||{}).filter(k=>!sent.has(k));if(ids.length){ids.forEach(k=>sent.add(k));GC().report({ids:ids.map(k=>PREFIX+'ach.'+k)}).catch(()=>{});}
 if(year!==lastY){lastY=year;const v=Math.max(0,Math.round(netWorth(w)));GC().score({id:LB_SERVET,value:Math.min(v,9e15)}).catch(()=>{});}}
export async function gcShow(){if(!ok)await gcSignIn();if(ok)GC().show().catch(()=>{});return ok;}
