import type { Metadata } from 'next';

// Metadata can only come from a server file; the store's pages are client components in this folder.
export const metadata: Metadata = {
  title: 'RakvihStore | E-Commerce Platform',
  description: 'Hand-finished necklaces, earrings, rings and bracelets, chosen with care for every occasion.',
  icons: {
    icon: '/store-favicon.png',
    shortcut: '/store-favicon.png',
    apple: '/store-favicon.png',
  },
};

// The theme fonts come from the admin panel layout, so Theme Setup's previews use them too.
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
