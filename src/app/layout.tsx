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
        <AirWiseProvider>
          {children}
        </AirWiseProvider>
      </body>
    </html>
  );
}
