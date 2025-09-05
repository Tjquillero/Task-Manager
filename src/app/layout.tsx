import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AntdProvider } from '@/components/providers/AntdProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Mantenix - Gestión de Mantenimiento',
  description: 'Sistema integral de gestión de mantenimiento y proyectos',
  keywords: 'mantenimiento, gestión, proyectos, tareas, planificación',
  authors: [{ name: 'Mantenix Team' }],
  robots: 'index, follow',
  openGraph: {
    title: 'Mantenix - Gestión de Mantenimiento',
    description: 'Sistema integral de gestión de mantenimiento y proyectos',
    type: 'website',
    locale: 'es_ES',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mantenix - Gestión de Mantenimiento',
    description: 'Sistema integral de gestión de mantenimiento y proyectos',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#14544a',
};

// Configuración de íconos y manifesto
export const icons = {
  icon: [
    { url: '/Mantenix/favicon.ico' },
    { url: '/Mantenix/apple-touch-icon-Kittl.svg', type: 'image/svg+xml' },
  ],
  apple: [{ url: '/Mantenix/apple-touch-icon.png' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='es'>
      <head>
        <link rel='icon' type='image/png' href='/Mantenix/favicon.ico' />
        <link
          rel='alternate icon'
          type='image/x-icon'
          href='/Mantenix/favicon.ico'
        />
        <link
          rel='apple-touch-icon'
          type='image/png'
          href='/Mantenix/apple-touch-icon.png'
        />
        <link
          rel='apple-touch-icon'
          type='image/svg+xml'
          href='/Mantenix/apple-touch-icon-Kittl.svg'
        />
        <link rel='manifest' href='/manifest.json' />
      </head>
      <body className={inter.className + ' font-sans'}>
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  );
}
