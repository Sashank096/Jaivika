import Link from 'next/link';
import { ProductGrid } from '@/components/ProductGrid';

const collections = [
  { name: 'Western Wear', description: 'Effortless silhouettes', href: '/products?category=Western+Wear' },
  { name: 'Ethnic Wear', description: 'Rooted in elegance', href: '/products?category=Ethnic+Wear' },
  { name: 'Occasion Wear', description: 'Made for moments', href: '/products?category=Occasion+Wear' },
];

export default function Home() {
  return (
    <>
      <section className="hero-pattern border-b border-[#eee5d8] bg-[#f5efe4]">
        <div className="mx-auto grid min-h-[540px] max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div className="max-w-xl">
            <p className="mb-5 text-xs uppercase tracking-[0.28em] text-[#a76570]">Curated for your every mood</p>
            <h1 className="font-serif text-6xl leading-[0.94] text-[#24211f] md:text-7xl">Clothes that feel like <em className="font-normal text-[#a76570]">you.</em></h1>
            <p className="mt-7 max-w-md text-base leading-7 text-[#68615b]">Discover western, ethnic and occasion wear selected for comfort, confidence and timeless style.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className="bg-[#24211f] px-7 py-4 text-xs uppercase tracking-[0.16em] text-white">Shop Collection</Link>
              <Link href="/products?new=true" className="border border-[#bdb0a1] px-7 py-4 text-xs uppercase tracking-[0.16em]">New Arrivals</Link>
            </div>
          </div>
          <div className="relative mx-auto h-[420px] w-full max-w-[520px] overflow-hidden bg-[#decdbb] md:h-[480px]">
            <div className="absolute inset-5 border border-white/70"></div>
            <div className="absolute bottom-[-25%] left-[14%] h-[90%] w-[72%] rounded-t-[50%] bg-[#b98d81] opacity-90"></div>
            <div className="absolute bottom-[-8%] left-[25%] h-[64%] w-[50%] rotate-3 rounded-t-[50%] bg-[#f2e8dc] shadow-2xl"></div>
            <div className="absolute right-6 top-8 text-right text-[10px] uppercase tracking-[0.2em] text-white/90">The<br/>Jaivika Edit</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="mb-8 flex items-end justify-between"><div><p className="text-xs uppercase tracking-[0.22em] text-[#a76570]">Explore</p><h2 className="mt-2 font-serif text-4xl md:text-5xl">Featured Collections</h2></div><Link href="/products" className="hidden border-b border-[#24211f] pb-1 text-xs uppercase tracking-[0.12em] sm:block">View all</Link></div>
        <div className="grid gap-4 md:grid-cols-3">
          {collections.map((item,index) => (
            <Link key={item.name} href={item.href} className="group relative min-h-[280px] overflow-hidden bg-[#d8cabb] p-7">
              <div className={`absolute inset-0 ${index === 1 ? 'bg-[#b88e83]' : index === 2 ? 'bg-[#8f8274]' : 'bg-[#c6b39e]'}`}></div>
              <div className="absolute inset-4 border border-white/40 transition-transform duration-500 group-hover:inset-6"></div>
              <div className="absolute bottom-8 left-8 text-white"><p className="text-xs uppercase tracking-[0.16em]">{item.description}</p><h3 className="mt-2 font-serif text-3xl">{item.name}</h3></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#f2eadf]">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="mb-8 flex items-end justify-between"><div><p className="text-xs uppercase tracking-[0.22em] text-[#a76570]">Just arrived</p><h2 className="mt-2 font-serif text-4xl md:text-5xl">New in the Boutique</h2></div><Link href="/products" className="hidden border-b border-[#24211f] pb-1 text-xs uppercase tracking-[0.12em] sm:block">Shop all</Link></div>
          <ProductGrid limit={8}/>
        </div>
      </section>
    </>
  );
}
