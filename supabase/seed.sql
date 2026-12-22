-- Harga dan outlet contoh untuk demonstrasi, bukan usaha nyata.
insert into public.laundry_services(id,name,category,description,price,unit,minimum,estimate,icon) values
('lipat','Cuci Kering Lipat','Kiloan','Cuci, keringkan dan lipat pakaian harian.',7000,'kg',1,'2 hari','shirt'),
('setrika','Cuci Setrika','Kiloan','Cucian bersih dengan setrika rapi.',9000,'kg',1,'2 hari','shirt'),
('iron','Setrika Saja','Kiloan','Setrika pakaian yang sudah bersih.',5000,'kg',1,'1 hari','shirt'),
('express','Laundry Express','Kiloan','Layanan cepat untuk kebutuhan mendesak.',12000,'kg',1,'6–12 jam','flash'),
('shoes','Cuci Sepatu','Satuan','Pembersihan sepatu per pasang.',25000,'pasang',1,'3 hari','footsteps'),
('bed','Cuci Bed Cover','Satuan','Cuci bed cover dan keringkan.',30000,'pcs',1,'3 hari','bed'),
('blanket','Cuci Selimut','Satuan','Perawatan selimut sehari-hari.',20000,'pcs',1,'2 hari','bed'),
('suit','Cuci Jas','Satuan','Perawatan jas sesuai jenis bahan.',35000,'pcs',1,'3 hari','shirt'),
('piece','Laundry Satuan','Satuan','Cucian satuan sesuai jenis pakaian.',10000,'pcs',1,'2 hari','shirt')
on conflict(id) do nothing;
insert into public.outlets values(1,'Outlet demo Solo',-7.5666,110.8167,5000,true) on conflict(id) do nothing;
