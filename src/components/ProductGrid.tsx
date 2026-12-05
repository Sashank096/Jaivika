'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Product = {
  id:string; name:string; slug:string; selling_price:number; original_price:number|null; featured:boolean;
  product_images:{public_url:string;is_primary:boolean;alt_text:string}[];
  product_variants:{stock_quantity:number}[];
};

export function ProductGrid({ featured=false, limit=8, search='', category='' }: { featured?:boolean; limit?:number; search?:string; category?:string }) {
  const [products,setProducts]=useState<Product[]>([]);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    const supabase=createClient();
    let query=supabase.from('products').select('id,name,slug,selling_price,original_price,featured,categories(name),product_images(public_url,is_primary,alt_text),product_variants(stock_quantity)').eq('active',true).is('archived_at',null).order('created_at',{ascending:false}).limit(Math.max(limit,100));
    if(featured) query=query.eq('featured',true);
    query.then(({data})=>{
      let filtered=(data||[]) as any[];
      if(search.trim()){
        const needle=search.trim().toLowerCase();
        filtered=filtered.filter(p=>p.name.toLowerCase().includes(needle)||p.categories?.name?.toLowerCase().includes(needle));
      }
      if(category.trim()) {
        const selected=category.trim().toLowerCase();
        const aliases:Record<string,string[]>={
          'western wear':['western wear','tops','shirts','t-shirts','jeans','trousers','skirts','dresses','co-ord sets','jumpsuits','jackets','dresses'],
          'ethnic wear':['ethnic wear','kurtis','kurtas','salwar suits','anarkali suits','ethnic sets','sarees','lehengas','traditional dresses'],
          'fusion wear':['indo-western / fusion wear','fusion wear','fusion kurtis','indo-western dresses','fusion co-ord sets','contemporary ethnic wear'],
          'occasion wear':['occasion wear','party wear','festive wear','wedding guest outfits','special occasion dresses'],
          'casual wear':['casual wear','everyday tops','casual dresses','comfortable trousers','everyday ethnic wear']
        };
        filtered=filtered.filter(p=>aliases[selected]?.includes(p.categories?.name?.toLowerCase()||''));
      }
      setProducts(filtered.slice(0,limit) as Product[]);setLoading(false);
    });
  },[featured,limit,search,category]);

  if(loading) return <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[1,2,3,4].map(i=> <div key={i} className="aspect-[3/4] animate-pulse bg-[#ebe3d7]"/> )}</div>;
  if(!products.length) return <div className="border border-dashed border-[#d8ccbD] px-6 py-12 text-center text-sm text-[#777068]">A curated collection is being prepared. Please check back soon.</div>;

  return <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{products.map(product=>{
    const image=product.product_images.find(i=>i.is_primary)||product.product_images[0];
    const stock=product.product_variants.reduce((sum,v)=>sum+v.stock_quantity,0);
    return <Link href={`/products/${product.slug}`} key={product.id} className="group">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#eee7dc]">
        {image?<img src={image.public_url} alt={image.alt_text||product.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"/>:<div className="grid h-full place-items-center font-serif text-2xl text-[#b6a691]">Jaivika</div>}
        {stock<=0&&<span className="absolute left-3 top-3 bg-[#24211f] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-white">Out of stock</span>}
      </div>
      <div className="pt-3"><p className="text-[11px] uppercase tracking-[0.12em] text-[#9a7d64]">{product.featured?'Featured edit':'New arrival'}</p><h3 className="mt-1 text-sm text-[#38332f]">{product.name}</h3><p className="mt-1 text-sm font-medium">₹{Number(product.selling_price).toLocaleString('en-IN')}{product.original_price&&<span className="ml-2 text-xs text-[#9b948b] line-through">₹{Number(product.original_price).toLocaleString('en-IN')}</span>}</p></div>
    </Link>})}</div>;
}
