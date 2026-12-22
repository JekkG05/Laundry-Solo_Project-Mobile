begin;
create table public.profiles(id uuid primary key references auth.users on delete cascade,name text not null default '',phone text not null default '',role text not null default 'customer' check(role in ('customer','admin')));
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$begin insert into public.profiles(id,name,phone) values(new.id,left(coalesce(new.raw_user_meta_data->>'name',''),100),left(coalesce(new.raw_user_meta_data->>'phone',''),30));return new;end;$$;
create trigger create_profile after insert on auth.users for each row execute function public.new_profile();
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.profiles where id=auth.uid() and role='admin')$$;
create table public.laundry_services(id text primary key,name text not null,category text not null,description text not null,price integer not null check(price>=0),unit text not null check(unit in ('kg','pcs','pasang')),minimum numeric not null check(minimum>0),estimate text not null,icon text not null,active boolean not null default true);
create table public.outlets(id integer primary key,name text not null,latitude double precision not null,longitude double precision not null,radius_m integer not null check(radius_m>0),demo boolean not null default true);
create table public.laundry_orders(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,service_id text not null references public.laundry_services,
 service_name text not null,quantity numeric(8,2) not null check(quantity>0 and quantity<=1000),unit text not null,unit_price integer not null,total_price integer not null,
 method text not null check(method in ('pickup','dropoff')),address text not null default '',latitude double precision,longitude double precision,pickup_at timestamptz,notes text not null default '',
 status text not null default 'draft' check(status in ('draft','pending','scheduled','received','washing','drying','ironing','ready','delivering','completed','cancelled')),
 photo_path text,document_path text,created_at timestamptz not null default now());
create index on public.laundry_orders(user_id,created_at desc);
create table public.order_history(id bigint generated always as identity primary key,order_id uuid not null references public.laundry_orders on delete cascade,status text not null,created_at timestamptz not null default now());
create function public.log_order() returns trigger language plpgsql security definer set search_path='' as $$begin if tg_op='INSERT' then insert into public.order_history(order_id,status) values(new.id,new.status);elsif old.status<>new.status then insert into public.order_history(order_id,status) values(new.id,new.status);end if;return new;end;$$;
create trigger order_log after insert or update on public.laundry_orders for each row execute function public.log_order();
create table public.laundry_checklist(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,title text not null check(length(trim(title)) between 1 and 200),done boolean not null default false,created_at timestamptz default now());
create table public.addresses(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,label text not null,address text not null,latitude double precision,longitude double precision);
create table public.push_tokens(token text primary key,user_id uuid not null default auth.uid() references auth.users on delete cascade,updated_at timestamptz not null default now());
create table public.notifications(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,order_id uuid references public.laundry_orders on delete cascade,title text not null,body text not null,is_read boolean not null default false,created_at timestamptz default now());
alter table public.profiles enable row level security;
alter table public.laundry_services enable row level security;
alter table public.outlets enable row level security;
alter table public.laundry_orders enable row level security;
alter table public.order_history enable row level security;
alter table public.laundry_checklist enable row level security;
alter table public.addresses enable row level security;
alter table public.push_tokens enable row level security;
alter table public.notifications enable row level security;
create policy profile_read on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy profile_edit on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
revoke all on public.profiles from anon,authenticated;
grant select on public.profiles to authenticated;
grant update(name,phone) on public.profiles to authenticated;
create policy catalog_read on public.laundry_services for select to anon,authenticated using(active or public.is_admin());
create policy catalog_admin on public.laundry_services for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy outlet_read on public.outlets for select to anon,authenticated using(true);
create policy order_read on public.laundry_orders for select to authenticated using(user_id=auth.uid() or public.is_admin());
revoke all on public.laundry_orders from anon,authenticated;
grant select on public.laundry_orders to authenticated;
create policy history_read on public.order_history for select to authenticated using(exists(select 1 from public.laundry_orders o where o.id=order_id));
create policy checklist_owner on public.laundry_checklist for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy address_owner on public.addresses for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy token_owner on public.push_tokens for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy notification_read on public.notifications for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy notification_mark on public.notifications for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
revoke all on public.notifications,public.order_history from anon,authenticated;
grant select on public.notifications,public.order_history to authenticated;
grant update(is_read) on public.notifications to authenticated;
-- Explicit grants for projects with restrictive default privileges.
grant select on public.laundry_services,public.outlets to anon,authenticated;
grant update(price,active) on public.laundry_services to authenticated;
grant select,insert,update,delete on public.laundry_checklist,public.addresses,public.push_tokens to authenticated;
-- Server calculates total; clients cannot directly mutate orders.
create function public.save_draft(p_id uuid,p_service text,p_qty numeric,p_method text,p_address text,p_lat double precision,p_lon double precision,p_pickup timestamptz,p_notes text)
returns uuid language plpgsql security definer set search_path='' as $$
declare s public.laundry_services%rowtype; existing public.laundry_orders%rowtype;begin
 if auth.uid() is null then raise exception 'Login diperlukan';end if;
 select * into s from public.laundry_services where id=p_service and active;
 if not found or p_qty is null or p_qty<s.minimum or p_qty>1000 or p_qty<>round(p_qty,2) or (s.unit<>'kg' and p_qty<>trunc(p_qty)) then raise exception 'Layanan atau jumlah tidak valid';end if;
 if p_method not in ('pickup','dropoff') or (p_method='pickup' and (length(trim(coalesce(p_address,'')))<5 or p_pickup is null or p_pickup<=now())) then raise exception 'Alamat dan jadwal wajib valid';end if;
 if (p_lat is not null and p_lat not between -90 and 90) or (p_lon is not null and p_lon not between -180 and 180) then raise exception 'Koordinat tidak valid';end if;
 select * into existing from public.laundry_orders where id=p_id for update;
 if found and (existing.user_id<>auth.uid() or existing.status<>'draft') then raise exception 'Draf tidak dapat diubah';end if;
 insert into public.laundry_orders(id,user_id,service_id,service_name,quantity,unit,unit_price,total_price,method,address,latitude,longitude,pickup_at,notes)
 values(p_id,auth.uid(),s.id,s.name,p_qty,s.unit,s.price,round(s.price*p_qty)::int+case when p_method='pickup' then 5000 else 0 end,p_method,left(coalesce(p_address,''),500),p_lat,p_lon,p_pickup,left(coalesce(p_notes,''),1000))
 on conflict(id) do update set service_id=excluded.service_id,service_name=excluded.service_name,quantity=excluded.quantity,unit=excluded.unit,unit_price=excluded.unit_price,total_price=excluded.total_price,method=excluded.method,address=excluded.address,latitude=excluded.latitude,longitude=excluded.longitude,pickup_at=excluded.pickup_at,notes=excluded.notes
 where laundry_orders.user_id=auth.uid() and laundry_orders.status='draft';
 if not found then raise exception 'Draf tidak dapat diubah';end if;
 return p_id;
end;$$;
create function public.attach_order(p_id uuid,p_photo text,p_document text) returns void language plpgsql security definer set search_path='' as $$begin
 if p_photo is not null and (p_photo not like auth.uid()::text||'/'||p_id::text||'/%' or not exists(select 1 from storage.objects where bucket_id='laundry-private' and name=p_photo)) then raise exception 'Foto tidak valid';end if;
 if p_document is not null and (p_document not like auth.uid()::text||'/'||p_id::text||'/%' or not exists(select 1 from storage.objects where bucket_id='laundry-private' and name=p_document)) then raise exception 'Dokumen tidak valid';end if;
 update public.laundry_orders set photo_path=p_photo,document_path=p_document where id=p_id and user_id=auth.uid() and status='draft';if not found then raise exception 'Draf tidak ditemukan';end if;end;$$;
create function public.submit_order(p_id uuid) returns void language plpgsql security definer set search_path='' as $$begin
 update public.laundry_orders set status='pending' where id=p_id and user_id=auth.uid() and status='draft';
 if not found and not exists(select 1 from public.laundry_orders where id=p_id and user_id=auth.uid() and status='pending') then raise exception 'Draf tidak dapat dikirim';end if;end;$$;
create function public.cancel_order(p_id uuid) returns void language plpgsql security definer set search_path='' as $$begin update public.laundry_orders set status='cancelled' where id=p_id and user_id=auth.uid() and status in ('draft','pending','scheduled');if not found then raise exception 'Pesanan tidak bisa dibatalkan';end if;end;$$;
create function public.delete_draft(p_id uuid) returns void language plpgsql security definer set search_path='' as $$begin
 delete from public.laundry_orders where id=p_id and user_id=auth.uid() and status='draft';if not found then raise exception 'Draf tidak ditemukan';end if;end;$$;
create function public.admin_status(p_id uuid,p_status text) returns uuid language plpgsql security definer set search_path='' as $$
declare o public.laundry_orders%rowtype; n uuid;begin
 if not public.is_admin() then raise exception 'Akses ditolak';end if;
 select * into o from public.laundry_orders where id=p_id for update;
 if not found or not (case o.status when 'pending' then p_status in ('scheduled','received','cancelled') when 'scheduled' then p_status in ('received','cancelled') when 'received' then p_status in ('washing','ironing','ready') when 'washing' then p_status in ('drying','ready') when 'drying' then p_status in ('ironing','ready') when 'ironing' then p_status='ready' when 'ready' then p_status in ('delivering','completed') when 'delivering' then p_status='completed' else false end) then raise exception 'Transisi status tidak valid';end if;
 update public.laundry_orders set status=p_status where id=p_id;
 insert into public.notifications(user_id,order_id,title,body) values(o.user_id,p_id,'Pembaruan cucian','Status pesanan diperbarui. Buka detail pesanan.') returning id into n;return n;
 end;$$;
revoke execute on function public.save_draft(uuid,text,numeric,text,text,double precision,double precision,timestamptz,text),public.attach_order(uuid,text,text),public.submit_order(uuid),public.cancel_order(uuid),public.delete_draft(uuid),public.admin_status(uuid,text) from public,anon;
grant execute on function public.save_draft(uuid,text,numeric,text,text,double precision,double precision,timestamptz,text),public.attach_order(uuid,text,text),public.submit_order(uuid),public.cancel_order(uuid),public.delete_draft(uuid),public.admin_status(uuid,text) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('laundry-private','laundry-private',false,5242880,array['image/jpeg','image/png','application/pdf']) on conflict(id) do nothing;
create policy private_read on storage.objects for select to authenticated using(bucket_id='laundry-private' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
create policy private_insert on storage.objects for insert to authenticated with check(bucket_id='laundry-private' and (storage.foldername(name))[1]=auth.uid()::text and exists(select 1 from public.laundry_orders o where o.id::text=(storage.foldername(name))[2] and o.user_id=auth.uid() and o.status='draft'));
create policy private_update on storage.objects for update to authenticated using(bucket_id='laundry-private' and (storage.foldername(name))[1]=auth.uid()::text and exists(select 1 from public.laundry_orders o where o.id::text=(storage.foldername(name))[2] and o.user_id=auth.uid() and o.status='draft')) with check(bucket_id='laundry-private' and (storage.foldername(name))[1]=auth.uid()::text and exists(select 1 from public.laundry_orders o where o.id::text=(storage.foldername(name))[2] and o.user_id=auth.uid() and o.status='draft'));
create policy private_delete on storage.objects for delete to authenticated using(bucket_id='laundry-private' and (storage.foldername(name))[1]=auth.uid()::text and exists(select 1 from public.laundry_orders o where o.id::text=(storage.foldername(name))[2] and o.user_id=auth.uid() and o.status='draft'));
commit;
