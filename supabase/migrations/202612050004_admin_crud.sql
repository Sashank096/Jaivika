grant select, insert, update, delete on public.categories, public.products, public.product_images, public.product_variants to authenticated;
grant select, insert, update, delete on public.orders, public.order_items, public.order_status_history to authenticated;

create or replace function public.delete_product_safe(p_product_id uuid)
returns text
language plpgsql
security definer
set search_path='' as $$
declare
  v_referenced boolean;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;

  select exists(select 1 from public.order_items where product_id=p_product_id) into v_referenced;

  if v_referenced then
    update public.products
    set active=false, archived_at=coalesce(archived_at,now()), updated_at=now()
    where id=p_product_id;
    return 'archived';
  end if;

  delete from public.product_images where product_id=p_product_id;
  delete from public.product_variants where product_id=p_product_id;
  delete from public.products where id=p_product_id;
  return 'deleted';
end;
$$;

revoke all on function public.delete_product_safe(uuid) from public;
grant execute on function public.delete_product_safe(uuid) to authenticated;

create policy "storage_product_images_admin_insert"
on storage.objects for insert
with check (bucket_id='product-images' and public.is_admin());

create policy "storage_product_images_admin_update"
on storage.objects for update
using (bucket_id='product-images' and public.is_admin())
with check (bucket_id='product-images' and public.is_admin());

create policy "storage_product_images_admin_delete"
on storage.objects for delete
using (bucket_id='product-images' and public.is_admin());
