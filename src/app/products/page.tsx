import { ProductGrid } from '@/components/ProductGrid';

export default function ProductsPage() {
  return (
    <div className="mx-auto min-h-[60vh] max-w-7xl px-5 py-12 lg:px-8">
      <p className="text-xs uppercase tracking-[0.22em] text-[#a76570]">The collection</p>
      <h1 className="mt-2 font-serif text-5xl">All Products</h1>
      <div className="mt-8 flex flex-wrap items-center gap-2 border-y border-[#e5dbce] py-4">
        {['Western Wear','Ethnic Wear','Fusion Wear','Occasion Wear','Casual Wear'].map(name=><a key={name} href={`/products?category=${encodeURIComponent(name)}`} className="rounded-full border border-[#ddd1c2] px-4 py-2 text-xs">{name}</a>)}
      </div>
      <div className="mt-10"><ProductGrid limit={24}/></div>
    </div>
  );
}
