import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Toaster } from '@/components/ui/toaster';
import { ApiCallMonitor } from '@/components/debug/ApiCallMonitor';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'PropPilot - AI-Powered Property Management',
  description: 'Next-generation AI-powered property management SaaS platform',
  keywords: 'property management, real estate, AI, SaaS, property management software',
  authors: [{ name: 'PropPilot Team' }],
  robots: 'index, follow',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50`}>
        <Providers>
          <ApiCallMonitor />
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
