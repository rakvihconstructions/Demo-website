import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rakvih Academy — Teacher Portal',
  icons: {
    icon: '/academy-favicon.png',
    shortcut: '/academy-favicon.png',
    apple: '/academy-favicon.png',
  },
};

export default function TeacherPagesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
