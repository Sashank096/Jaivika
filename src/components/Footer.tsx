import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-[#e9dfd3] bg-[#24211f] text-[#f8f4ec]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-8">
        <div>
          <div className="font-serif text-3xl tracking-[0.18em]">JAIVIKA</div>
          <p className="mt-4 max-w-xs text-sm leading-7 text-[#d8cfc4]">Thoughtfully curated clothing for every woman, every mood, and every occasion.</p>
        </div>
        <div>
          <h2 className="footer-heading">Explore</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[#d8cfc4]"><Link href="/products">All Products</Link><Link href="/about">About Jaivika</Link><Link href="/contact">Contact Us</Link></div>
        </div>
        <div>
          <h2 className="footer-heading">Customer Care</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[#d8cfc4]"><Link href="/shipping">Shipping & Returns</Link><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms & Conditions</Link></div>
        </div>
        <div>
          <h2 className="footer-heading">Visit Us Online</h2>
          <p className="mt-4 text-sm text-[#d8cfc4]">sathisashankreddy@gmail.com</p>
          <a className="mt-3 inline-block text-sm underline underline-offset-4" href="tel:+918341836788">+91 83418 36788</a>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-[#bfb5a9]">© Jaivika · Application Developed by SASHANK REDDY</div>
    </footer>
  );
}
