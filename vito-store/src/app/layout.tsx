import type { Metadata } from 'next';
import { Jost, Bodoni_Moda } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Script from 'next/script';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import './globals.css';

// Texto: Jost (geometrica limpia, tipica de las marcas de lenceria)
const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
});

// Titulares: Bodoni Moda (didona de alto contraste, estilo editorial de moda)
const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.vitostore.com.ar'),
  title: 'Vito Store',
  description: 'Descubrí lo mejor en lencería, trajes de baño y pijamas. Envíos a todo el país desde Corrientes.',
  openGraph: {
    title: 'Vito Store',
    description: 'Descubrí lo mejor en lencería y pijamas. Diseños exclusivos con envíos a todo el país.',
    url: 'https://www.vitostore.com.ar',
    siteName: 'Vito Store',
    images: [
      {
        url: '/vito-logo.png',
        width: 1200,
        height: 630,
        alt: 'Vito Store Lencería',
      },
    ],
    locale: 'es_AR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vito Store',
    description: 'Lencería, pijamas y trajes de baño únicos.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        {/* Placeholder: Google Analytics */}
        <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID || 'G-XXXXXXXXXX'}`}
            strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${process.env.NEXT_PUBLIC_GA_ID || 'G-XXXXXXXXXX'}');
            `}
        </Script>

        {/* Placeholder: Meta Pixel */}
        <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${process.env.NEXT_PUBLIC_PIXEL_ID || 'XXXXXXXXXXXXXXXX'}');
              fbq('track', 'PageView');
            `}
        </Script>
      </head>
      <body className={`${jost.className} ${jost.variable} ${bodoni.variable}`}>
        <Toaster position="top-center" toastOptions={{ style: { borderRadius: 2, background: '#2a0c5c', color: '#fff', fontSize: 14 } }} />
        {children}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
