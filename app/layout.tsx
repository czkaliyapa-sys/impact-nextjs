import type { Metadata } from 'next';
import './globals.css';
import SessionWrapper from '@/components/SessionWrapper';
import ConditionalLayout from '@/components/ConditionalLayout';

export const metadata: Metadata = {
  title: 'Impact Healthcare – Professional Home Care Services',
  description:
    'Impact Healthcare provides compassionate, CQC-rated Good home care services across Northampton and nationwide. Live-in care, visiting care, dementia care and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionWrapper>
          <ConditionalLayout>{children}</ConditionalLayout>
        </SessionWrapper>
      </body>
    </html>
  );
}
