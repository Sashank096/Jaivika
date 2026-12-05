'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function CartPage(){
 const [items,setItems]=useState<any[]>([]);
 const [user,setUser]=useState<any>(null);
 const [loading,setLoading]=useState(true);
 const [message,setMessage]=useState('');
 const [checkout,setCheckout]=useState(false);

 useEffect(()=>{
  const s=createClient();
  s.auth.getUser().then(async({data})=>{
   const authUser=data.user;setUser(authUser);
   if(authUser){
    const raw=localStorage.getItem('jaivika_guest_cart');
    const guest=raw?JSON.parse(raw):[];
    for(const item of guest)await s.from('cart_items').upsert({user_id:authUser.id,variant_id:item.variant_id,quantity:item.quantity},{onConflict:'user_id,variant_id'});
    if(guest.length)localStorage.removeItem('jaivika_guest_cart');
    const {data:d}=await s.from('cart_items').select('id,quantity,product_variants(id,size,color,stock_quantity,products(name,slug,selling_price,product_images(public_url,is_primary))').eq('user_id',authUser.id);
    setItems(d||[]);
   }else{
    const raw=localStorage.getItem('jaivika_guest_cart');setItems(raw?JSON.parse(raw):[]);
   }
   setLoading(false);
  });
 },[]);

 const remove=async(idOrVariant:string)=>{
  if(user){await createClient().from('cart_items').delete().eq('id',idOrVariant);setItems(v=>v.filter(i=>i.id!==idOrVariant));}
  else{const next=items.filter(i=>i.variant_id!==idOrVariant);setItems(next);localStorage.setItem('jaivika_guest_cart',JSON.stringify(next));}
 };

 const placeOrder=async(e:React.FormEvent<HTMLFormElement>)=>{
  e.preventDefault();
  if(!user){return}
  const form=new FormData(e.currentTarget);const s=createClient();
  const p_items=items.map(i=>({variant_id:i.product_variants?.id||i.variant_id,quantity:i.quantity}));
  const {data,error}=await s.rpc('place_order',{p_customer_name:String(form.get('name')),p_customer_email:String(form.get('email')),p_customer_phone:String(form.get('phone')),p_address:String(form.get('address')),p_city:String(form.get('city')),p_state:String(form.get('state')),p_postal_code:String(form.get('postal')),p_country:'India',p_items});
  if(error)return setMessage(error.message);
  setMessage(`Order request submitted: ${data?.[0]?.order_number}. The store will confirm payment and delivery.`);
  await s.from('cart_items').delete().eq('user_id',user.id);setItems([]);localStorage.removeItem('jaivika_guest_cart');setCheckout(false);
 };

 const subtotal=items.reduce((n,i)=>{
  const price=user?Number(i.product_variants?.products?.selling_price||0):Number(i.product?.selling_price||0);
  return n+price*i.quantity;
 },0);

 if(loading)return <div className="mx-auto max-w-6xl px-5 py-12">Loading cart…</div>;

 return <div className="mx-auto max-w-6xl px-5 py-12"><h1 className="font-serif text-5xl">Shopping Cart</h1>{message&&<p className="mt-5 border border-[#d8c99a] bg-[#fffaf0] p-4 text-sm">{message}</p>}<div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]"><div className="space-y-4">{items.map(i=>{const v=i.product_variants;const p=user?v?.products:i.product;const img=user?p?.product_images?.find((x:any)=>x.is_primary)||p?.product_images?.[0]:i.product?.image?{public_url:i.product.image}:null;const key=user?i.id:i.variant_id;return <div key={key} className="grid grid-cols-[110px_1fr_auto] gap-4 border-b border-[#e5dbce] pb-4"><div className="h-32 bg-[#eee7dc]">{img&&<img src={user?img.public_url:img.public_url} alt={p?.name} className="h-full w-full object-cover"/>}</div><div><p className="text-sm">{p?.name}</p><p className="mt-1 text-xs text-[#777068]">{user?[v?.size,v?.color].filter(Boolean).join(' / ')||'Free size':[i.product?.variant?.size,i.product?.variant?.color].filter(Boolean).join(' / ')||'Free size'} · Qty {i.quantity}</p></div><div className="text-right"><p className="text-sm">₹{(Number(p?.selling_price||0)*i.quantity).toLocaleString('en-IN')}</p><button onClick={()=>remove(user?i.id:i.variant_id)} className="mt-8 text-xs underline">Remove</button></div></div>})}{!items.length&&<p className="border border-dashed border-[#d8ccbD] p-8 text-sm text-[#777068]">Your cart is empty.</p>}</div><aside className="h-fit border border-[#e5dbce] p-6"><h2 className="font-serif text-3xl">Order summary</h2><div className="mt-5 flex justify-between border-t border-[#e5dbce] pt-4"><span>Subtotal</span><strong>₹{subtotal.toLocaleString('en-IN')}</strong></div>{user?<button onClick={()=>setCheckout(true)} disabled={!items.length} className="mt-6 w-full bg-[#24211f] px-5 py-4 text-xs uppercase tracking-[.14em] text-white disabled:opacity-40">Request order</button>:<Link href="/login?next=/cart" className="mt-6 block w-full bg-[#24211f] px-5 py-4 text-center text-xs uppercase tracking-[.14em] text-white">Login to continue</Link>}</aside></div>{checkout&&user&&<form onSubmit={placeOrder} className="mt-10 grid max-w-3xl gap-4 border border-[#e5dbce] p-6 md:grid-cols-2"><h2 className="font-serif text-3xl md:col-span-2">Delivery details</h2>{[['name','Full name'],['email','Email'],['phone','Mobile number'],['address','Address'],['city','City'],['state','State'],['postal','Postal code']].map(([n,l])=><label key={n} className="text-xs uppercase tracking-[.12em]">{l}<input required name={n} className="mt-2 w-full border border-[#ddd1c2] px-4 py-3 text-sm"/></label>)}<button className="bg-[#a76570] px-5 py-4 text-xs uppercase tracking-[.14em] text-white md:col-span-2">Submit order request</button></form>}</div>;
}
