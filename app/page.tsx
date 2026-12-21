'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconName, SchoolIcon } from '@/components/school/SchoolIcons';
import { useSchoolTheme } from '@/components/school/SchoolShell';

const DEMO_ROLES: {
  id: 'admin' | 'teacher' | 'parent';
  label: string;
  email: string;
  pass: string;
  icon: IconName;
}[] = [
  { id: 'admin', label: 'Admin', email: 'admin@school.com', pass: 'admin123', icon: 'shield' },
  { id: 'teacher', label: 'Teacher', email: 'teacher@school.com', pass: 'teacher123', icon: 'teachers' },
  { id: 'parent', label: 'Parent', email: 'parent@school.com', pass: 'parent123', icon: 'students' },
];

export default function Home() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { toggleTheme, isDark } = useSchoolTheme('light');

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Rakvih Academy — School Portal';
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    const prevHref = link?.getAttribute('href') || '';
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = '/academy-favicon.png';
    return () => {
      document.title = prevTitle;
      if (link && prevHref) link.href = prevHref;
    };
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail === 'admin@school.com' && password === 'admin123') {
      router.push('/adminpages');
    } else if (normalizedEmail === 'teacher@school.com' && password === 'teacher123') {
      router.push('/teacherpages');
    } else if (normalizedEmail === 'parent@school.com' && password === 'parent123') {
      router.push('/parentpages');
    } else {
      setError('Invalid email or password. Select a role chip or check your credentials.');
    }
  };

  const fillCredentials = (fillEmail: string, fillPass: string) => {
    setEmail(fillEmail);
    setPassword(fillPass);
    setError('');
  };

  const normalized = email.trim().toLowerCase();

  return (
    <main
      className={`min-h-screen transition-colors duration-300 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden ${
        isDark ? 'bg-[#120E1B] text-[#F5F2FA]' : 'bg-[#F6F2EA] text-[#1D1829]'
      }`}
      style={{
        fontFamily: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* Subtle Chancellery Plum & Gold Aura */}
      <div className="pointer-events-none fixed -top-24 -right-24 w-96 h-96 rounded-full bg-[#7C3AED]/14 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-28 -left-24 w-96 h-96 rounded-full bg-[#F59E0B]/14 blur-3xl" />

      {/* Main Porcelain / Obsidian Plum Card */}
      <div
        className={`relative z-10 w-full max-w-[432px] rounded-[34px] border p-7 sm:p-9 transition-colors duration-300 ${
          isDark
            ? 'bg-[#191426] border-[#2E2544] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.65)]'
            : 'bg-[#FFFDF9] border-[#E7E0D3] shadow-[0_28px_70px_-24px_rgba(33,21,54,0.16)]'
        }`}
      >
        {/* Top Controls Row: Session Tag + Theme Toggle */}
        <div className="flex items-center justify-between mb-6">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
              isDark
                ? 'bg-[#F59E0B]/15 text-[#FCD34D] border-[#F59E0B]/30'
                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
            2026–27 Portal
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Daylight Mode' : 'Switch to Evening Mode'}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              isDark
                ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-amber-300'
                : 'bg-[#F3EFE6] hover:bg-[#EAE3D5] border-[#E7E0D3] text-[#211536]'
            }`}
            aria-label="Toggle theme"
          >
            <SchoolIcon name={isDark ? 'sun' : 'moon'} className="w-4 h-4" />
          </button>
        </div>

        {/* Brand Lockup */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className={`mb-3 ${isDark ? 'bg-white rounded-2xl px-4 py-2.5 shadow-sm' : ''}`}>
            <img
              src="/academy-logo.png"
              alt="Rakvih Academy"
              className="h-14 sm:h-16 w-auto max-w-full object-contain"
            />
          </div>
          <p className={`text-xs font-medium ${isDark ? 'text-white/55' : 'text-[#695D80]'}`}>
            Sign in to access your campus workspace
          </p>
        </div>

        {/* Compact 3-Chip Role Quick-Fill Tray */}
        <div
          className={`grid grid-cols-3 gap-1.5 p-1.5 rounded-full border mb-6 ${
            isDark ? 'bg-[#120E1B]/80 border-[#2E2544]' : 'bg-[#F3EFE6] border-[#E7E0D3]'
          }`}
        >
          {DEMO_ROLES.map((role) => {
            const isSelected = normalized === role.email && password === role.pass;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => fillCredentials(role.email, role.pass)}
                className={`py-2 px-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? isDark
                      ? 'bg-[#6D28D9] text-white shadow-sm'
                      : 'bg-[#211536] text-[#FDE68A] shadow-sm'
                    : isDark
                      ? 'text-[#C6B8E2]/80 hover:text-white hover:bg-white/[0.06]'
                      : 'text-[#695D80] hover:text-[#1D1829] hover:bg-white/60'
                }`}
              >
                <SchoolIcon name={role.icon} className="w-3.5 h-3.5 shrink-0" />
                <span>{role.label}</span>
              </button>
            );
          })}
        </div>

        {/* Pill Form Controls */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 pl-4 ${
                isDark ? 'text-[#A89CC2]' : 'text-[#695D80]'
              }`}
            >
              Email Address
            </label>
            <div className="relative">
              <span
                className={`pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center ${
                  isDark ? 'bg-[#261E38] text-[#DDD6FE]' : 'bg-[#EFE8FD] text-[#5B21B6]'
                }`}
              >
                <SchoolIcon name="mail" className="w-3.5 h-3.5" />
              </span>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="admin@school.com"
                className={`w-full pl-12 pr-5 py-3 rounded-full border text-sm font-medium outline-none transition-all ${
                  isDark
                    ? 'bg-[#120E1B]/75 border-[#2E2544] text-white placeholder:text-white/30 focus:border-[#A78BFA] focus:ring-4 focus:ring-[#7C3AED]/20'
                    : 'bg-[#F6F2EA]/70 border-[#E7E0D3] text-[#1D1829] placeholder:text-[#695D80]/55 focus:bg-white focus:border-[#6D28D9] focus:ring-4 focus:ring-[#6D28D9]/12'
                }`}
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 pl-4 ${
                isDark ? 'text-[#A89CC2]' : 'text-[#695D80]'
              }`}
            >
              Password
            </label>
            <div className="relative">
              <span
                className={`pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center ${
                  isDark ? 'bg-[#261E38] text-[#DDD6FE]' : 'bg-[#EFE8FD] text-[#5B21B6]'
                }`}
              >
                <SchoolIcon name="lock" className="w-3.5 h-3.5" />
              </span>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter your password"
                className={`w-full pl-12 pr-12 py-3 rounded-full border text-sm font-medium outline-none transition-all ${
                  isDark
                    ? 'bg-[#120E1B]/75 border-[#2E2544] text-white placeholder:text-white/30 focus:border-[#A78BFA] focus:ring-4 focus:ring-[#7C3AED]/20'
                    : 'bg-[#F6F2EA]/70 border-[#E7E0D3] text-[#1D1829] placeholder:text-[#695D80]/55 focus:bg-white focus:border-[#6D28D9] focus:ring-4 focus:ring-[#6D28D9]/12'
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full opacity-50 hover:opacity-90 transition-opacity cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <SchoolIcon name={showPassword ? 'eyeOff' : 'eye'} className="w-4 h-4" />
              </button>
            </div>
          </div>

          {error && (
            <div
              className={`px-4 py-2.5 rounded-full border text-xs font-semibold text-center ${
                isDark ? 'bg-rose-500/15 text-rose-300 border-rose-500/30' : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#5B21B6] via-[#6D28D9] to-[#7C3AED] hover:from-[#4C1D95] hover:to-[#6D28D9] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_14px_30px_-10px_rgba(109,40,217,0.55)] hover:shadow-[0_18px_36px_-10px_rgba(109,40,217,0.65)] active:scale-[0.99] transition-all cursor-pointer mt-2"
          >
            <span>Sign In to Portal</span>
            <SchoolIcon name="arrowRight" className="w-4 h-4" />
          </button>
        </form>
      </div>
    </main>
  );
}
