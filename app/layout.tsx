import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Klik Computer | Computer Training, Repair, Sales & Service',
  description:
    'Klik Computer in Nallasopara East, Maharashtra offers practical computer training (Tally Prime & GST, DTP, AutoCAD, SolidWorks, UG NX, PowerMILL, Programming) plus Laptop & Desktop Repair, Sales, Printers, CCTV & Networking.',
  openGraph: {
    title: 'Klik Computer — Computer Training, Repair, Sales & Service',
    description:
      'Professional computer training & technology services in Nallasopara East. Complete IT solutions under one roof.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Klik Computer | Computer Training, Repair, Sales & Service',
    description:
      'Professional computer training & technology services in Nallasopara East, Maharashtra.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
