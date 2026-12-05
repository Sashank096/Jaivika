import Link from 'next/link';
import { Heart, Search, ShoppingBag, UserRound } from 'lucide-react';

export function Header() {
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
          <Link href="/account" className="icon-button hidden sm:grid" aria-label="Account"><UserRound size={19} strokeWidth={1.6}/></Link>
          <Link href="/cart" className="icon-button relative" aria-label="Cart"><ShoppingBag size={19} strokeWidth={1.6}/></Link>
        </div>
      </div>
    </header>
  );
}
