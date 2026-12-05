import Link from 'next/link';
import { ProductGrid } from '@/components/ProductGrid';

const collections = [
  { name: 'Western Wear', description: 'Effortless silhouettes', href: '/products?category=Western+Wear', image: '/images/demo-1.jpg' },
  { name: 'Ethnic Wear', description: 'Rooted in elegance', href: '/products?category=Ethnic+Wear', image: '/images/demo-4.jpg' },
  { name: 'Occasion Wear', description: 'Made for moments', href: '/products?category=Occasion+Wear', image: '/images/demo-2.jpg' },
];

export default function Home() {
  return (
    <>
      <section className="hero-pattern border-b border-[#eee5d8] bg-[#f5efe4]">
        <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-8 px-4 py-10 sm:px-5 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div className="max-w-xl">
            <p className="mb-5 text-xs uppercase tracking-[0.28em] text-[#a76570]">Curated for your every mood</p>
            <h1 className="font-serif text-5xl leading-[0.96] text-[#24211f] sm:text-6xl md:text-7xl">Clothes that feel like <em className="font-normal text-[#a76570]">you.</em></h1>
            <p className="mt-7 max-w-md text-base leading-7 text-[#68615b]">Discover western, ethnic and occasion wear selected for comfort, confidence and timeless style.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className="bg-[#24211f] px-7 py-4 text-xs uppercase tracking-[0.16em] text-white">Shop Collection</Link>
              <Link href="/products?new=true" className="border border-[#bdb0a1] px-7 py-4 text-xs uppercase tracking-[0.16em]">New Arrivals</Link>
            </div>
          </div>
          <div className="relative mx-auto h-[440px] w-full max-w-[560px] md:h-[520px]">
            <div className="absolute bottom-0 left-0 h-[82%] w-[68%] overflow-hidden bg-[#decdbb] shadow-[0_20px_50px_rgba(70,55,40,.14)]">
              <img src="/images/hero-portrait.jpg" alt="Woman wearing a curated Jaivika style" className="h-full w-full object-cover object-center"/>
            </div>
            <div className="absolute right-0 top-0 h-[58%] w-[42%] overflow-hidden border-[8px] border-[#f5efe4] bg-[#c5ad9b] shadow-[0_16px_35px_rgba(70,55,40,.18)]">
              <img src="/images/demo-3.jpg" alt="Modern boutique fashion look" className="h-full w-full object-cover object-center"/>
            </div>
            <div className="absolute bottom-7 right-2 max-w-[175px] border-l-2 border-[#b08b74] bg-[#fffdf8]/95 px-5 py-4 shadow-lg backdrop-blur">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#a76570]">The edit</p>
              <p className="mt-1 font-serif text-xl leading-tight text-[#2d2926]">Soft silhouettes, beautifully worn.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="mb-8 flex items-end justify-between"><div><p className="text-xs uppercase tracking-[0.22em] text-[#a76570]">Explore</p><h2 className="mt-2 font-serif text-4xl md:text-5xl">Featured Collections</h2></div><Link href="/products" className="hidden border-b border-[#24211f] pb-1 text-xs uppercase tracking-[0.12em] sm:block">View all</Link></div>
        <div className="grid gap-4 md:grid-cols-3">
          {collections.map((item) => (
            <Link key={item.name} href={item.href} className="group relative min-h-[320px] overflow-hidden bg-[#d8cabb] p-7">
              <img src={item.image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]"/>
              <div className="absolute inset-0 bg-gradient-to-t from-[#24211f]/75 via-[#24211f]/5 to-transparent"></div>
              <div className="absolute inset-4 border border-white/45 transition-transform duration-500 group-hover:inset-6"></div>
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
