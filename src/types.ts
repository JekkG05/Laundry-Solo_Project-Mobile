export interface LaundryService {id:string; name:string; category:string; description:string; price:number; unit:string; minimum:number; estimate:string; icon:string; active:boolean}
export const statuses=['draft','pending','scheduled','received','washing','drying','ironing','ready','delivering','completed','cancelled'] as const;
export type OrderStatus=typeof statuses[number];
export interface LaundryOrder {id:string; user_id:string; service_id:string; service_name:string; quantity:number; unit:string; unit_price:number; total_price:number; method:'pickup'|'dropoff'; address:string; latitude:number|null; longitude:number|null; pickup_at:string|null; notes:string; status:OrderStatus; photo_path:string|null; document_path:string|null; created_at:string}
export interface Checklist {id:string; title:string; done:boolean}
export interface Profile {id:string; name:string; phone:string; role:'customer'|'admin'}
export interface Outlet {id:number; name:string; latitude:number; longitude:number; radius_m:number; demo:boolean}
export interface History {id:number; status:OrderStatus; created_at:string}
export interface Attachment {uri:string; name:string; mime:string; size?:number}
