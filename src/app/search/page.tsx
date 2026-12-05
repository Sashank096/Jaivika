'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { ProductGrid } from '@/components/ProductGrid';
export default function SearchPage(){
 const [q,setQ]=useState('');const [submitted,setSubmitted]=useState('');
 return <div className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-5 sm:py-12"><p className="text-xs uppercase tracking-[.18em] text-[#a76570]">Find your style</p><h1 className="mt-2 font-serif text-4xl sm:text-5xl">Search</h1><form onSubmit={e=>{e.preventDefault();setSubmitted(q)}} className="mt-6 flex max-w-xl"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search kurtis, dresses, sarees…" className="min-w-0 flex-1 border border-[#ddd1c2] px-4 py-3 text-sm outline-none sm:px-5 sm:py-4"/><button className="grid w-14 place-items-center bg-[#24211f] text-white sm:w-auto sm:px-6" aria-label="Search"><Search size={18}/><span className="hidden sm:inline sm:text-xs sm:uppercase">Search</span></button></form><p className="mt-6 text-sm text-[#777068]">{submitted?`Showing results for “${submitted}”`:'Showing the current collection'}.</p><div className="mt-6"><ProductGrid limit={24} search={submitted}/></div></div>}
