'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Heart, Search, ShoppingBag, UserRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function Header() {
  const [cartCount,setCartCount]=useState(0);

  useEffect(()=>{
    const update=async()=>{
      const s=createClient();
      const {data:{user}}=await s.auth.getUser();
      if(user){
        const {data}=await s.from('cart_items').select('quantity').eq('user_id',user.id);
        setCartCount((data||[]).reduce((sum:any,item:any)=>sum+item.quantity,0));
      }else{
        const raw=localStorage.getItem('jaivika_guest_cart');
        const guest=raw?JSON.parse(raw):[];
        setCartCount(guest.reduce((sum:number,item:any)=>sum+item.quantity,0));
      }
    };
    update();
    window.addEventListener('jaivika-cart-updated',update);
    return()=>window.removeEventListener('jaivika-cart-updated',update);
  },[]);
  return (
    <header className="sticky top-0 z-50 border-b border-[#e9dfd3] bg-[#fffdf8]/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="group" aria-label="Jaivika home">
          <div className="font-serif text-[30px] leading-none tracking-[0.18em] text-[#24211f]">JAIVIKA</div>
          <div className="mt-1 text-center text-[8px] uppercase tracking-[0.48em] text-[#9a7d64]">The Boutique</div>
        </Link>
        <nav className="hidden items-center gap-8 text-[13px] uppercase tracking-[0.12em] text-[#4b4641] lg:flex" aria-label="Main navigation">
          <Link href="/products" className="nav-link">New In</Link>
          <Link href="/products?category=Western Wear" className="nav-link">Western</Link>
          <Link href="/products?category=Ethnic Wear" className="nav-link">Ethnic</Link>
          <Link href="/products?category=Occasion Wear" className="nav-link">Occasion</Link>
        </nav>
        <div className="flex items-center gap-3 text-[#3f3a36]">
          <Link href="/search" className="icon-button" aria-label="Search"><Search size={19} strokeWidth={1.6}/></Link>
          <Link href="/wishlist" className="icon-button hidden sm:grid" aria-label="Wishlist"><Heart size={19} strokeWidth={1.6}/></Link>
          <Link href="/login" className="icon-button hidden sm:grid" aria-label="Account"><UserRound size={19} strokeWidth={1.6}/></Link>
          <Link href="/cart" className="icon-button relative" aria-label="Cart"><ShoppingBag size={19} strokeWidth={1.6}/>{cartCount>0&&<span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#a76570] px-1 text-[9px] font-semibold text-white">{cartCount}</span>}</Link>
        </div>
      </div>
    </header>
  );
}
