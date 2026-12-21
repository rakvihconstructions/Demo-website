import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rakvih CRM — HRMS',
  icons: {
    icon: '/hrms-favicon.png',
    shortcut: '/hrms-favicon.png',
    apple: '/hrms-favicon.png',
  },
};

export default function HRMSLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
