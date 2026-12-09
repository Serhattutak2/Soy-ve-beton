import {Lt} from '../core/i18n';
// Tam sürüm: tek seferlik uygulama içi satın alma (StoreKit, @capgo/native-purchases).
// Web/artifact sürümünde mağaza yok; orada oyun tamamen açıktır.
export const PID='com.serhattutak.soyvebeton.tamsurum';
export const FREE_LAST=7; // ücretsiz: 0..7 aşamalar (ilk 8 aşama)
const NP=()=>(window as any).Capacitor?.Plugins?.NativePurchases;
const native=()=>!!(window as any).Capacitor?.isNativePlatform?.()&&!!NP();
export const iap={full:true,price:'24,99 ₺',busy:false,msg:''};
let store:{get(k:string):string|null;set(k:string,v:string):void};
// Bu sürümden (build 20) önce oyunu indirenler tam sürümü ücretsiz alır: o zaman oyun tamamen ücretsizdi.
const GRANDFATHER_BELOW='20';
export async function initIap(st:typeof store){store=st;if(!native()){iap.full=true;return;}
 iap.full=st.get('sb_full')==='1';
 try{const r=await NP().getProduct({productIdentifier:PID});const p=r?.product||r;if(p?.priceString)iap.price=p.priceString;}catch{}
 if(iap.full)return;
 try{const r=await NP().getPurchases({onlyCurrentEntitlements:true});if((r?.purchases||[]).some((t:any)=>t.productIdentifier===PID)){grant();return;}}catch{}
 try{const {appTransaction:t}=await NP().getAppTransaction();if(t&&t.environment==='Production'){const n=parseInt(t.originalAppVersion,10);if(isFinite(n)&&n<+GRANDFATHER_BELOW){grant();return;}}}catch{}}
function grant(){iap.full=true;try{store.set('sb_full','1');}catch{}}
export async function buy():Promise<boolean>{if(!native()){grant();return true;}if(iap.busy)return false;iap.busy=true;iap.msg='';
 try{const t=await NP().purchaseProduct({productIdentifier:PID,quantity:1});if(t&&(t.productIdentifier===PID||t.transactionId)){grant();iap.msg=Lt('Teşekkürler! Tam sürüm açıldı.');return true;}iap.msg=Lt('Satın alma tamamlanmadı.');return false;}
 catch(e:any){const s=String(e?.message||e);iap.msg=/cancel|iptal/i.test(s)?Lt('Satın alma iptal edildi.'):Lt('Satın alma şu an yapılamadı. İnternet bağlantını kontrol edip tekrar dene.');return false;}
 finally{iap.busy=false;}}
export async function restore():Promise<boolean>{if(!native()){grant();return true;}if(iap.busy)return false;iap.busy=true;iap.msg='';
 try{try{await NP().restorePurchases();}catch{}const r=await NP().getPurchases({onlyCurrentEntitlements:true});if((r?.purchases||[]).some((t:any)=>t.productIdentifier===PID)){grant();iap.msg=Lt('Satın alımın geri yüklendi. Tam sürüm açık.');return true;}
  iap.msg=Lt('Bu Apple hesabında tam sürüm satın alımı bulunamadı.');return false;}
 catch{iap.msg=Lt('Geri yükleme şu an yapılamadı. İnternet bağlantını kontrol et.');return false;}finally{iap.busy=false;}}
