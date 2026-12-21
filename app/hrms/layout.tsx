import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './hrms.css';

export const metadata: Metadata = {
  title: 'Demo Rakvih HRMS',
  icons: {
    icon: '/hrms-favicon.png',
    shortcut: '/hrms-favicon.png',
    apple: '/hrms-favicon.png',
  },
};

// One friendly, sturdy family for the whole HRMS: bold numbers and headings, easy-to-read tables.
const jakarta = Plus_Jakarta_Sans({ variable: '--font-hr', subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

export default function HRMSLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${jakarta.variable} contents`}>{children}</div>;
}
