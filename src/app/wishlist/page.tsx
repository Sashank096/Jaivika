'use client';

import { useEffect,useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function WishlistPage(){
 const [items,setItems]=useState<any[]>([]);
 useEffect(()=>{const s=createClient();s.auth.getUser().then(async({data})=>{if(!data.user){const raw=localStorage.getItem('jaivika_guest_wishlist');setItems(raw?JSON.parse(raw):[]);return}const{data:d}=await s.from('wishlist_items').select('product_id,products(id,name,slug,selling_price,product_images(public_url,is_primary))').eq('user_id',data.user.id);setItems((d||[]).map((i:any)=>({...i.products,product_id:i.product_id})))})},[]);
 const remove=async(item:any)=>{const s=createClient();const{data:{user}}=await s.auth.getUser();if(!user){const next=items.filter(i=>i.id!==item.id);setItems(next);localStorage.setItem('jaivika_guest_wishlist',JSON.stringify(next));return}await s.from('wishlist_items').delete().eq('product_id',item.product_id);setItems(v=>v.filter(i=>i.product_id!==item.product_id))};
 return <div className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-5 sm:py-12"><p className="text-xs uppercase tracking-[.18em] text-[#a76570]">Saved for later</p><h1 className="mt-2 font-serif text-4xl sm:text-5xl">My Wishlist</h1><div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">{items.map(i=>{const img=i.product_images?.find((x:any)=>x.is_primary)||i.product_images?.[0];const image=i.image||img?.public_url;return <div key={i.id||i.product_id}><Link href={`/products/${i.slug}`}><div className="aspect-[3/4] overflow-hidden bg-[#eee7dc]">{image&&<img src={image} alt={i.name} className="h-full w-full object-cover"/>}</div><p className="mt-3 line-clamp-2 text-sm">{i.name}</p><p className="mt-1 text-sm">₹{Number(i.selling_price).toLocaleString('en-IN')}</p></Link><button onClick={()=>remove(i)} className="mt-2 text-xs underline">Remove</button></div>})}{!items.length&&<p className="col-span-full border border-dashed border-[#d8ccbD] p-6 text-sm text-[#777068] sm:p-8">Save products from their detail pages to view them here.</p>}</div></div>}
