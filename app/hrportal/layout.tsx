import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rakvih HR Portal — Employee Self Service',
  icons: {
    icon: '/hrportal-favicon.png',
    shortcut: '/hrportal-favicon.png',
    apple: '/hrportal-favicon.png',
  },
};

export default function HRPortalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
