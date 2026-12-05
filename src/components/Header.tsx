'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function Header() {
  const [cartCount,setCartCount]=useState(0);
  const [menuOpen,setMenuOpen]=useState(false);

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

  const close=()=>setMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#e9dfd3] bg-[#fffdf8]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-5 lg:px-8">
          <button className="grid h-10 w-10 place-items-center lg:hidden" onClick={()=>setMenuOpen(v=>!v)} aria-label={menuOpen?'Close menu':'Open menu'}>{menuOpen?<X size={20}/>:<Menu size={20}/>}</button>
          <Link href="/" className="group" aria-label="Jaivika home" onClick={close}>
            <div className="font-serif text-[24px] leading-none tracking-[0.16em] text-[#24211f] sm:text-[30px]">JAIVIKA</div>
            <div className="mt-1 text-center text-[7px] uppercase tracking-[0.42em] text-[#9a7d64] sm:text-[8px]">The Boutique</div>
          </Link>
          <nav className="hidden items-center gap-8 text-[13px] uppercase tracking-[0.12em] text-[#4b4641] lg:flex" aria-label="Main navigation">
            <Link href="/products" className="nav-link">New In</Link>
            <Link href="/products?category=Western Wear" className="nav-link">Western</Link>
            <Link href="/products?category=Ethnic Wear" className="nav-link">Ethnic</Link>
            <Link href="/products?category=Occasion Wear" className="nav-link">Occasion</Link>
          </nav>
          <div className="flex items-center gap-1 text-[#3f3a36] sm:gap-2">
            <Link href="/search" className="icon-button" aria-label="Search"><Search size={18} strokeWidth={1.6}/></Link>
            <Link href="/wishlist" className="icon-button hidden sm:grid" aria-label="Wishlist"><Heart size={18} strokeWidth={1.6}/></Link>
            <Link href="/login" className="icon-button hidden sm:grid" aria-label="Account"><UserRound size={18} strokeWidth={1.6}/></Link>
            <Link href="/cart" className="icon-button relative" aria-label="Cart"><ShoppingBag size={18} strokeWidth={1.6}/>{cartCount>0&&<span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#a76570] px-1 text-[9px] font-semibold text-white">{cartCount}</span>}</Link>
          </div>
        </div>
        {menuOpen&&<nav className="border-t border-[#eee5d8] bg-[#fffdf8] px-5 py-4 lg:hidden" aria-label="Mobile navigation"><div className="grid grid-cols-2 gap-2">{[['New In','/products'],['Western','/products?category=Western Wear'],['Ethnic','/products?category=Ethnic Wear'],['Occasion','/products?category=Occasion Wear'],['Wishlist','/wishlist'],['My Account','/login']].map(([label,href])=><Link key={label} href={href} onClick={close} className="border border-[#e5dbce] px-3 py-3 text-xs uppercase tracking-[.12em]">{label}</Link>)}</div></nav>}
      </header>
    </>
  );
}
