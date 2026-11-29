import type { Metadata } from 'next';
import './globals.css';
import { AirWiseProvider } from '@/context/AirWiseContext';

export const metadata: Metadata = {
  title: 'AIRWISE — Urban Air Quality Assistant | Breathe smarter. Live healthier.',
  description: 'Production-quality, GenAI-powered Urban Air Quality Assistant designed to help families and communities navigate severe winter smog with CPCB telemetry, AI family safety advice, indoor air labs, low-emission planners, and community actions.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF8F5] text-forest-900 antialiased selection:bg-emerald-100 selection:text-forest-900">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-forest-700 focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold">
          Skip to main content
        </a>
        <AirWiseProvider>
          {children}
        </AirWiseProvider>
      </body>
    </html>
  );
}
