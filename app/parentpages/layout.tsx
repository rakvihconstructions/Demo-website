import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rakvih Academy — Parent Portal',
  icons: {
    icon: '/academy-favicon-v2.png',
    shortcut: '/academy-favicon-v2.png',
    apple: '/academy-favicon-v2.png',
  },
};

export default function ParentPagesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
