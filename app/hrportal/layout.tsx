import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '../hrms/hrms.css';

export const metadata: Metadata = {
  title: 'Demo Rakvih HR',
  icons: {
    icon: '/hrportal-favicon.png',
    shortcut: '/hrportal-favicon.png',
    apple: '/hrportal-favicon.png',
  },
};

// Same type and motion layer as the HRMS, so both Rakvih HR products feel like one family.
const jakarta = Plus_Jakarta_Sans({ variable: '--font-hr', subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

export default function HRPortalLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${jakarta.variable} contents`}>{children}</div>;
}
