import type {OrderStatus} from './types';
export const labels:Record<OrderStatus,string>={draft:'Draf',pending:'Menunggu konfirmasi',scheduled:'Penjemputan dijadwalkan',received:'Cucian diterima',washing:'Sedang dicuci',drying:'Pengeringan',ironing:'Penyetrikaan',ready:'Siap diambil / diantar',delivering:'Dalam pengantaran',completed:'Selesai',cancelled:'Dibatalkan'};
export const rupiah=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
export function validQuantity(q:number,min:number,unit:string){return Number.isFinite(q)&&q>=min&&q<=1000&&(unit==='kg'?Math.abs(q*100-Math.round(q*100))<1e-7:Number.isInteger(q));}
export function calculateLaundryPrice(q:number,price:number,pickup:boolean){return Math.round(q*price)+(pickup?5000:0);}
export function validateDraft(q:number,min:number,unit:string,address:string,pickup:boolean):Promise<void>{return validQuantity(q,min,unit)&&(!pickup||address.trim().length>=5)?Promise.resolve():Promise.reject(new Error('Periksa jumlah dan alamat penjemputan.'));}
export function distance(a:number,b:number,c:number,d:number){const rad=(v:number)=>v*Math.PI/180;const x=Math.sin(rad(c-a)/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(rad(d-b)/2)**2;return 6371000*2*Math.asin(Math.sqrt(Math.min(1,x)));}
export function summarize(orders:{total_price:number}[]){let total=0;for(const order of orders)total+=Number(order.total_price);return total;}
export const message=(e:unknown)=>e instanceof Error?e.message:typeof e==='object'&&e!==null&&'message' in e?String(e.message):String(e);
export const canCancel=(status:OrderStatus)=>['draft','pending','scheduled'].includes(status);

export function formatPickupTime(d: Date) {
  const p=(n:number)=>String(n).padStart(2,'0');
  return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
export function parsePickupTime(value: string): Date | null {
  const m=/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(value.trim());
  if(!m)return null;
  const [,dd,mm,yyyy,hh,min]=m;
  const d=new Date(+yyyy,+mm-1,+dd,+hh,+min,0,0);
  return Number.isFinite(d.getTime()) && formatPickupTime(d)===value.trim()?d:null;
}
