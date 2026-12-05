insert into public.products(name,slug,description,category_id,selling_price,original_price,featured,new_arrival,active)
select v.name,v.slug,v.description,c.id,v.price,v.original,true,true,true
from (values
('Ivory Co-ord Set','ivory-coord-set','Soft co-ord set for effortless everyday wear.', 'dresses',1299::numeric,1799::numeric),
('Rose Evening Dress','rose-evening-dress','Elegant occasion dress with a refined silhouette.', 'special-occasion-dresses',2499::numeric,3199::numeric),
('Classic Ethnic Kurti','classic-ethnic-kurti','Comfortable ethnic kurti for work and everyday dressing.', 'kurtis',999::numeric,1499::numeric),
('Modern Occasion Edit','modern-occasion-edit','A polished look for celebrations and festive evenings.', 'party-wear',1899::numeric,2399::numeric)
) v(name,slug,description,cat_slug,price,original)
join public.categories c on c.slug=v.cat_slug
on conflict (slug) do update set name=excluded.name,description=excluded.description,selling_price=excluded.selling_price,original_price=excluded.original_price,active=true,archived_at=null;

insert into public.product_images(product_id,storage_path,public_url,alt_text,sort_order,is_primary)
select p.id,'demo/'||p.slug,p.image,p.name,0,true
from (values
('ivory-coord-set','/images/demo-1.jpg'),('rose-evening-dress','/images/demo-2.jpg'),('classic-ethnic-kurti','/images/demo-4.jpg'),('modern-occasion-edit','/images/demo-3.jpg')) v(slug,image)
join public.products p on p.slug=v.slug
on conflict do nothing;

insert into public.product_variants(product_id,size,color,stock_quantity,low_stock_threshold)
select p.id,v.size,v.color,v.stock,3
from public.products p
join (values ('S',0),('M',1),('L',2),('XL',3)) s(size,sort)
on p.name in ('Ivory Co-ord Set','Rose Evening Dress','Classic Ethnic Kurti','Modern Occasion Edit')
cross join lateral (select s.size, case s.size when 'S' then 'Ivory' when 'M' then 'Rose' when 'L' then 'Blue' else 'Ivory' end as color, (6+s.sort*2) stock) v
on conflict(product_id,size,color) do update set stock_quantity=excluded.stock_quantity;
