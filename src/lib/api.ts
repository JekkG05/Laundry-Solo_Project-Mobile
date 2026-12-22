import {baseUrl,publicKey,configured,supabase} from './supabase';
export class ApiError extends Error {constructor(public status:number,msg:string){super(msg);}}
export async function request<T>(path:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<T>{
 if(!configured)throw new Error('Konfigurasi Supabase belum diisi.');
 const {data:{session}}=await supabase.auth.getSession();
 const ctrl=new AbortController();const abort=()=>ctrl.abort();signal?.addEventListener('abort',abort);if(signal?.aborted)abort();
 let timedOut=false;const timer=setTimeout(()=>{timedOut=true;ctrl.abort();},12000);
 try{const response=await fetch(baseUrl+'/rest/v1/'+path,{method,signal:ctrl.signal,headers:{apikey:publicKey,...(session?{Authorization:'Bearer '+session.access_token}:{}),'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const text=await response.text();if(!response.ok)throw new ApiError(response.status,`Server menolak permintaan (${response.status}).`);
 return (text?JSON.parse(text):null) as T;
 }catch(e){if(timedOut)throw new Error('Server terlalu lama merespons. Coba lagi.');throw e;}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
