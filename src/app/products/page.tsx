'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductGrid } from '@/components/ProductGrid';

function ProductsCollection(){
 const params=useSearchParams();
 const category=params.get('category')||'';
 const categories=['Western Wear','Ethnic Wear','Fusion Wear','Occasion Wear','Casual Wear'];
 return <div className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-5 sm:py-12 lg:px-8"><p className="text-xs uppercase tracking-[0.22em] text-[#a76570]">The collection</p><h1 className="mt-2 font-serif text-4xl sm:text-5xl">{category||'All Products'}</h1><div className="mt-6 flex gap-2 overflow-x-auto border-y border-[#e5dbce] py-3 sm:mt-8 sm:flex-wrap sm:overflow-visible">{[{name:'All',href:'/products'},...categories.map(name=>({name,href:`/products?category=${encodeURIComponent(name)}`}))].map(item=>{const active=item.name==='All'?!category:item.name===category;return <a key={item.name} href={item.href} className={`shrink-0 rounded-full border px-4 py-2 text-xs ${active?'border-[#24211f] bg-[#24211f] text-white':'border-[#ddd1c2] bg-[#fffdf8] text-[#24211f]'}`}>{item.name}</a>})}</div><div className="mt-8 sm:mt-10"><ProductGrid limit={24} category={category}/></div></div>;
}

export default function ProductsPage(){return <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-12">Loading collection…</div>}><ProductsCollection/></Suspense>}
