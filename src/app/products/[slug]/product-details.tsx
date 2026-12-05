'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Heart, Share2 } from 'lucide-react';

export default function ProductDetails({slug}:{slug:string}) {
 const [product,setProduct]=useState<any>(null);
 const [variant,setVariant]=useState<any>(null);
 const [quantity,setQuantity]=useState(1);
 const [message,setMessage]=useState('');

 useEffect(()=>{
  const s=createClient();
  s.from('products').select('*,categories(name),product_images(*),product_variants(*)').eq('slug',slug).eq('active',true).is('archived_at',null).maybeSingle().then(({data})=>setProduct(data));
 },[slug]);

 if(!product)return <div className="mx-auto max-w-7xl px-5 py-20">Loading product…</div>;
 const stock=variant?.stock_quantity||0;

 const addCart=async()=>{
  if(!variant||stock<quantity){setMessage('Please choose an available variant.');return}
  const s=createClient();
  const {data:{user}}=await s.auth.getUser();

  if(!user){
   const raw=localStorage.getItem('jaivika_guest_cart');
   const guest=raw?JSON.parse(raw):[];
   const existing=guest.find((item:any)=>item.variant_id===variant.id);
   const next=existing?guest.map((item:any)=>item.variant_id===variant.id?{...item,quantity:item.quantity+quantity}:item):[...guest,{variant_id:variant.id,quantity,product:{name:product.name,slug:product.slug,selling_price:product.selling_price,variant:{size:variant.size,color:variant.color},image:product.product_images?.[0]?.public_url||null}}];
   localStorage.setItem('jaivika_guest_cart',JSON.stringify(next));
   window.dispatchEvent(new Event('jaivika-cart-updated'));
   setMessage(`Added ${quantity} item${quantity>1?'s':''} to cart.`);
   return;
  }

  const {error}=await s.from('cart_items').upsert({user_id:user.id,variant_id:variant.id,quantity},{onConflict:'user_id,variant_id'});
  setMessage(error?'Could not update cart.':`Added ${quantity} item${quantity>1?'s':''} to cart.`);
 };

 const toggleWishlist=async()=>{
  const s=createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user){
   const raw=localStorage.getItem('jaivika_guest_wishlist');
   const guest=raw?JSON.parse(raw):[];
   const exists=guest.some((item:any)=>item.id===product.id);
   const next=exists?guest.filter((item:any)=>item.id!==product.id):[...guest,{id:product.id,name:product.name,slug:product.slug,selling_price:product.selling_price,image:product.product_images?.[0]?.public_url||null}];
   localStorage.setItem('jaivika_guest_wishlist',JSON.stringify(next));
   setMessage(exists?'Removed from wishlist.':'Added to wishlist.');
   return;
  }
  const {data:existing}=await s.from('wishlist_items').select('product_id').eq('user_id',user.id).eq('product_id',product.id).maybeSingle();
  if(existing){await s.from('wishlist_items').delete().eq('user_id',user.id).eq('product_id',product.id);setMessage('Removed from wishlist.')}else{const {error}=await s.from('wishlist_items').insert({user_id:user.id,product_id:product.id});setMessage(error?'Could not update wishlist.':'Added to wishlist.')}
 };

 const share=async()=>{
  const text=`${product.name} — ₹${Number(product.selling_price).toLocaleString('en-IN')} — ${window.location.href}`;
  if(navigator.share)await navigator.share({title:product.name,text,url:window.location.href});
  else{await navigator.clipboard.writeText(text);setMessage('Product link copied.')}
 };

 const primary=product.product_images?.find((i:any)=>i.is_primary)||product.product_images?.[0];

 return <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 lg:grid-cols-[1.08fr_.92fr] lg:px-8">
  <div className="aspect-[4/5] overflow-hidden bg-[#eee7dc]">{primary?<img src={primary.public_url} alt={primary.alt_text||product.name} className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center font-serif text-5xl text-[#b6a691]">Jaivika</div>}</div>
  <div className="lg:py-8"><p className="text-xs uppercase tracking-[.18em] text-[#a76570]">{product.categories?.name||'Jaivika Edit'}</p><h1 className="mt-3 font-serif text-5xl leading-tight">{product.name}</h1><div className="mt-5 text-xl">₹{Number(product.selling_price).toLocaleString('en-IN')}{product.original_price&&<span className="ml-3 text-sm text-[#9b948b] line-through">₹{Number(product.original_price).toLocaleString('en-IN')}</span>}</div>
  <p className="mt-6 leading-7 text-[#69625c]">{product.description||'A beautifully considered Jaivika piece.'}</p>
  <div className="mt-8"><p className="mb-3 text-xs uppercase tracking-[.14em]">Select size & color</p><div className="flex flex-wrap gap-2">{product.product_variants?.map((v:any)=><button key={v.id} onClick={()=>setVariant(v)} className={`border px-4 py-3 text-sm ${variant?.id===v.id?'border-[#24211f] bg-[#24211f] text-white':'border-[#ddd1c2]'}`}>{[v.size,v.color].filter(Boolean).join(' / ')||'Free size'}<span className="block text-[10px] opacity-70">{v.stock_quantity>0?`${v.stock_quantity} in stock`:'Out of stock'}</span></button>)}</div></div>
  <div className="mt-7 flex gap-3"><div className="flex border border-[#ddd1c2]"><button onClick={()=>setQuantity(q=>Math.max(1,q-1))} className="w-11">−</button><span className="grid w-11 place-items-center border-x border-[#ddd1c2]">{quantity}</span><button onClick={()=>setQuantity(q=>Math.min(stock||99,q+1))} className="w-11">+</button></div><button onClick={addCart} disabled={!variant||stock<=0} className="flex-1 bg-[#24211f] px-6 py-4 text-xs uppercase tracking-[.14em] text-white disabled:opacity-40">Add to cart</button></div>
  <div className="mt-3 grid grid-cols-2 gap-3"><button onClick={toggleWishlist} className="border border-[#ddd1c2] px-5 py-3 text-xs uppercase"><Heart className="mr-2 inline" size={15}/>Wishlist</button><button onClick={share} className="border border-[#ddd1c2] px-5 py-3 text-xs uppercase"><Share2 className="mr-2 inline" size={15}/>Share</button></div>{message&&<p className="mt-4 text-sm text-[#a76570]">{message}</p>}</div>
 </div>;
}
