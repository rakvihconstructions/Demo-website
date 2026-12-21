import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rakvih Academy — Parent Portal',
  icons: {
    icon: '/academy-favicon.png',
    shortcut: '/academy-favicon.png',
    apple: '/academy-favicon.png',
  },
};

export default function ParentPagesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
