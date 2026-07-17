import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portal | Impact Healthcare',
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
