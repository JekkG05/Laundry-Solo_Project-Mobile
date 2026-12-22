import {request} from '../lib/api';
import {supabase} from '../lib/supabase';
import type {LaundryOrder,Checklist,Attachment,History} from '../types';
import {File} from 'expo-file-system';
export const fetchOrders=(signal?:AbortSignal)=>request<LaundryOrder[]>('laundry_orders?order=created_at.desc','GET',undefined,signal);
export const fetchOrder=(id:string,signal?:AbortSignal)=>request<LaundryOrder[]>('laundry_orders?id=eq.'+encodeURIComponent(id),'GET',undefined,signal);
export const history=(id:string)=>request<History[]>('order_history?order_id=eq.'+encodeURIComponent(id)+'&order=created_at');
export async function rpc<T>(name:string,args:Record<string,unknown>){const {data,error}=await supabase.rpc(name,args);if(error)throw error;return data as T;}
export const fetchChecklist=(signal?:AbortSignal)=>request<Checklist[]>('laundry_checklist?order=created_at','GET',undefined,signal);
export const addChecklist=(title:string)=>request<Checklist[]>('laundry_checklist','POST',{title});
export const toggleChecklist=(id:string,done:boolean)=>request<Checklist[]>('laundry_checklist?id=eq.'+id,'PATCH',{done});
export const deleteChecklist=(id:string)=>request<Checklist[]>('laundry_checklist?id=eq.'+id,'DELETE');
export async function uploadAttachment(uid:string,oid:string,file:Attachment,kind:string){
 const f=new File(file.uri);const size=file.size??f.size;if(size==null||size<=0||size>5*1024*1024)throw new Error('Ukuran file maksimal 5 MB.');
 if(!['image/jpeg','image/png','application/pdf'].includes(file.mime))throw new Error('Gunakan JPG, PNG atau PDF.');
 const path=`${uid}/${oid}/${kind}.${file.mime==='application/pdf'?'pdf':file.mime==='image/png'?'png':'jpg'}`;
 const {error}=await supabase.storage.from('laundry-private').upload(path,await f.arrayBuffer(),{contentType:file.mime,upsert:true});if(error)throw error;return path;
}
