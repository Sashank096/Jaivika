create or replace function public.place_order(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_address text,
  p_city text,
  p_state text,
  p_postal_code text,
  p_country text,
  p_items jsonb
)
returns table(order_id uuid, order_number text, total_amount numeric)
language plpgsql
security definer
set search_path='' as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_order_number text := 'JV-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(md5(random()::text),1,8));
  v_item jsonb;
  v_variant record;
  v_product record;
  v_quantity integer;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2) := 0;
begin
  if p_customer_name='' or p_customer_email='' or p_customer_phone='' or p_address='' or p_city='' or p_state='' or p_postal_code='' or p_items is null or jsonb_array_length(p_items)=0 then
    raise exception 'Missing required order details';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::integer;
    if v_quantity is null or v_quantity <= 0 or v_quantity > 99 then
      raise exception 'Invalid quantity';
    end if;

    select v.*, p.name as product_name, p.selling_price, p.active, p.archived_at
    into v_variant
    from public.product_variants v
    join public.products p on p.id=v.product_id
    where v.id=(v_item->>'variant_id')::uuid
    for update of v;

    if not found then raise exception 'Variant not found'; end if;
    if not v_variant.active or v_variant.archived_at is not null then raise exception 'Product is unavailable'; end if;
    if v_variant.stock_quantity < v_quantity then raise exception 'Insufficient stock for variant'; end if;

    update public.product_variants
      set stock_quantity=stock_quantity-v_quantity
      where id=v_variant.id;

    v_subtotal := v_subtotal + (v_variant.selling_price*v_quantity);

    insert into public.order_items(order_id,product_id,variant_id,product_name,variant_name,sku,unit_price,quantity,line_total)
    values (v_order_id,v_variant.product_id,v_variant.id,v_variant.product_name,
      trim(both ' ' from concat_ws(' / ',nullif(v_variant.size,''),nullif(v_variant.color,''))),
      v_variant.sku,v_variant.selling_price,v_quantity,v_variant.selling_price*v_quantity);
  end loop;

  insert into public.orders(id,order_number,user_id,customer_name,customer_email,customer_phone,delivery_address,delivery_city,delivery_state,delivery_postal_code,delivery_country,subtotal,shipping_amount,total_amount,status,payment_status,inventory_deducted)
  values (v_order_id,v_order_number,auth.uid(),btrim(p_customer_name),btrim(p_customer_email),btrim(p_customer_phone),btrim(p_address),btrim(p_city),btrim(p_state),btrim(p_postal_code),coalesce(nullif(btrim(p_country),''),'India'),v_subtotal,v_shipping,v_subtotal+v_shipping,'pending_confirmation','pending',true);

  insert into public.order_status_history(order_id,status,note)
  values (v_order_id,'pending_confirmation','Order request submitted');

  return query select v_order_id,v_order_number,v_subtotal+v_shipping;
end;
$$;

revoke all on function public.place_order(text,text,text,text,text,text,text,text,jsonb) from public;
grant execute on function public.place_order(text,text,text,text,text,text,text,text,jsonb) to authenticated,anon;

create or replace function public.update_order_status(p_order_id uuid,p_status public.order_status,p_note text default null)
returns void
language plpgsql
security definer
set search_path='' as $$
declare v_old public.order_status;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;

  select status into v_old from public.orders where id=p_order_id for update;
  if not found then raise exception 'Order not found'; end if;

  update public.orders set status=p_status, updated_at=now(),
    inventory_deducted=case when p_status='cancelled' then false else inventory_deducted end,
    internal_notes=coalesce(p_note,internal_notes)
  where id=p_order_id;

  if p_status='cancelled' and v_old <> 'cancelled' then
    update public.product_variants v set stock_quantity=v.stock_quantity+oi.quantity
    from public.order_items oi
    where oi.order_id=p_order_id and oi.variant_id=v.id;
  end if;

  insert into public.order_status_history(order_id,status,changed_by,note)
  values(p_order_id,p_status,auth.uid(),p_note);
end;
$$;

revoke all on function public.update_order_status(uuid,public.order_status,text) from public;
grant execute on function public.update_order_status(uuid,public.order_status,text) to authenticated;

create or replace function public.archive_product(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  update public.products set active=false,archived_at=coalesce(archived_at,now()),updated_at=now()
  where id=p_product_id;
end;
$$;

revoke all on function public.archive_product(uuid) from public;
grant execute on function public.archive_product(uuid) to authenticated;
