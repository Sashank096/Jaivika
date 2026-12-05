import type { Metadata } from 'next';
import { MessageCircle } from 'lucide-react';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Jaivika — Women’s Fashion Boutique',
  description: 'Discover thoughtfully curated western, ethnic and occasion wear at Jaivika.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <a href="https://wa.me/918341836788" target="_blank" rel="noopener noreferrer" className="whatsapp-button" aria-label="Chat with Jaivika on WhatsApp">
          <MessageCircle size={26} strokeWidth={1.9} />
        </a>
      </body>
    </html>
  );
}
