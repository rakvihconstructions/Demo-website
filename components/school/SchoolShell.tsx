'use client';

import React, { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { IconName, SchoolIcon } from './SchoolIcons';

export type PortalAccent =
  | 'academy'
  | 'chancellery'
  | 'atelier'
  | 'botanical'
  | 'violet'
  | 'rose'
  | 'teal'
  | 'royal'
  | 'indigo'
  | 'emerald';

export type PortalTheme = 'dark' | 'light';

export interface NavItem {
  id: string;
  label: string;
  icon: IconName;
  badge?: string | number;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: 'success' | 'info' | 'warning';
}

// v2: dark became the default, so light choices saved before that are not carried over.
const THEME_STORAGE_KEY = 'rakvih_school_theme_v2';
const themeListeners = new Set<() => void>();

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  if (typeof window === 'undefined') {
    return () => {
      themeListeners.delete(listener);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    themeListeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function readStoredTheme(fallback: PortalTheme): PortalTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access errors
  }
  return fallback;
}

const getLightClientSnapshot = () => readStoredTheme('light');
const getDarkClientSnapshot = () => readStoredTheme('dark');
const getLightServerSnapshot = (): PortalTheme => 'light';
const getDarkServerSnapshot = (): PortalTheme => 'dark';

/** Persistent light/dark Atelier theme hook synchronized across tabs via useSyncExternalStore. */
export function useSchoolTheme(defaultTheme: PortalTheme = 'dark') {
  const theme = useSyncExternalStore(
    subscribeTheme,
    defaultTheme === 'dark' ? getDarkClientSnapshot : getLightClientSnapshot,
    defaultTheme === 'dark' ? getDarkServerSnapshot : getLightServerSnapshot
  );

  const toggleTheme = () => {
    const next: PortalTheme = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage access errors
    }
    themeListeners.forEach((l) => l());
  };

  return { theme, toggleTheme, isDark: theme === 'dark' };
}

/** Lightweight floating notification stack hook. */
export function useSchoolToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = (title: string, description?: string, tone: ToastItem['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, description, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, pushToast, dismissToast };
}

export interface PaletteTokens {
  key: 'academy' | 'chancellery' | 'atelier' | 'botanical';
  canvasLight: string;
  canvasDark: string;
  drawerLight: string;
  drawerDark: string;
  dockBg: string;
  dockBorder: string;
  dockActive: string;
  dockIdle: string;
  dockBadgeBg: string;
  brandEmblem: string;
  navActiveLight: string;
  navActiveDark: string;
  navIconActive: string;
  navIconIdleLight: string;
  navIconIdleDark: string;
  pillLight: string;
  pillDark: string;
  subTabActiveLight: string;
  subTabActiveDark: string;
  primaryBtn: string;
  primaryTextLight: string;
  primaryTextDark: string;
  dotColor: string;
  ringHex: string;
  heroLight: string;
  heroDark: string;
  heroOrbA: string;
  heroOrbB: string;
  focusLight: string;
  focusDark: string;
  cardBorderLight: string;
}

// Rakvih Academy: the olive + amber of the logo, matching the Rakvih ERP and HR portals.
const ACADEMY_TOKENS: PaletteTokens = {
  key: 'academy',
  canvasLight: 'bg-[#F6F6F0] text-[#1C2111]',
  canvasDark: 'bg-[#0E1108] text-[#F3F4EC]',
  drawerLight: 'bg-[#FFFFFF] border-[#E6E6DC]',
  drawerDark: 'bg-[#151A0C] border-[#283016]',
  dockBg: 'bg-gradient-to-b from-[#24300F] via-[#1C2111] to-[#141909]',
  dockBorder: 'border-[#2D3818]',
  dockActive: 'bg-gradient-to-br from-[#F5B400] to-[#FFCB3D] text-[#1C2111] shadow-[0_8px_20px_-6px_rgba(245,180,0,0.6)]',
  dockIdle: 'text-white/60 hover:text-white hover:bg-white/10',
  dockBadgeBg: 'bg-[#F5B400] text-[#1C2111]',
  brandEmblem: 'bg-gradient-to-br from-[#F5B400] to-[#E39A00] text-[#1C2111]',
  navActiveLight: 'bg-[#EEF3DF] text-[#3F5A12] border-[#D5E0B5]',
  navActiveDark: 'bg-[#7A9A2E]/20 text-[#D9E8B0] border-[#7A9A2E]/40',
  navIconActive: 'bg-gradient-to-br from-[#4A6B1A] to-[#7A9A2E] text-white shadow-sm',
  navIconIdleLight: 'bg-[#F1F1E8] text-[#6B6B60]',
  navIconIdleDark: 'bg-[#20271A] text-[#A9B394]',
  pillLight: 'bg-[#FFF3CC] text-[#8A5A00] border-[#F7DF94]',
  pillDark: 'bg-[#F5B400]/15 text-[#FFD54F] border-[#F5B400]/30',
  subTabActiveLight: 'bg-[#1C2111] text-[#FFD54F] shadow-sm',
  subTabActiveDark: 'bg-[#F5B400] text-[#1C2111] shadow-sm',
  primaryBtn: 'bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] hover:brightness-110 text-white shadow-[0_10px_22px_-8px_rgba(74,107,26,0.65)]',
  primaryTextLight: 'text-[#4A6B1A]',
  primaryTextDark: 'text-[#B5CC6A]',
  dotColor: 'bg-[#F5B400]',
  ringHex: '#4A6B1A',
  heroLight: 'bg-gradient-to-br from-[#FFFFFF] via-[#FAF9F1] to-[#EEF3DF] border-[#E6E6DC]',
  heroDark: 'bg-gradient-to-br from-[#161C0C] via-[#1B2310] to-[#232B12] border-[#2D3818]',
  heroOrbA: 'bg-[#7A9A2E]/16',
  heroOrbB: 'bg-[#F5B400]/18',
  focusLight: 'focus:border-[#4A6B1A] focus:ring-2 focus:ring-[#4A6B1A]/15',
  focusDark: 'focus:border-[#B5CC6A] focus:ring-2 focus:ring-[#B5CC6A]/20',
  cardBorderLight: 'border-[#E6E6DC]',
};

const CHANCELLERY_TOKENS: PaletteTokens = {
  key: 'chancellery',
  canvasLight: 'bg-[#F6F2EA] text-[#1D1829]',
  canvasDark: 'bg-[#120E1B] text-[#F5F2FA]',
  drawerLight: 'bg-[#FFFDF9] border-[#E7E0D3]',
  drawerDark: 'bg-[#191426] border-[#2E2544]',
  dockBg: 'bg-[#211536]',
  dockBorder: 'border-[#33224F]',
  dockActive: 'bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white shadow-[0_6px_18px_-4px_rgba(124,58,237,0.6)]',
  dockIdle: 'text-[#C6B8E2]/75 hover:text-white hover:bg-white/10',
  dockBadgeBg: 'bg-[#6D28D9] text-white',
  brandEmblem: 'bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white',
  navActiveLight: 'bg-[#EFE8FD] text-[#4C1D95] border-[#D8C7FB]',
  navActiveDark: 'bg-[#6D28D9]/25 text-[#DDD6FE] border-[#7C3AED]/40',
  navIconActive: 'bg-[#6D28D9] text-white shadow-sm',
  navIconIdleLight: 'bg-[#F3EFE6] text-[#695D80]',
  navIconIdleDark: 'bg-[#261E38] text-[#A89CC2]',
  pillLight: 'bg-[#F3EEFF] text-[#5B21B6] border-[#DDD0FB]',
  pillDark: 'bg-[#7C3AED]/15 text-[#C4B5FD] border-[#7C3AED]/35',
  subTabActiveLight: 'bg-[#211536] text-[#DDD6FE] shadow-sm',
  subTabActiveDark: 'bg-[#6D28D9] text-white shadow-sm',
  primaryBtn: 'bg-[#5B21B6] hover:bg-[#4C1D95] text-white shadow-[0_8px_20px_-6px_rgba(91,33,182,0.5)]',
  primaryTextLight: 'text-[#5B21B6]',
  primaryTextDark: 'text-[#C4B5FD]',
  dotColor: 'bg-[#7C3AED]',
  ringHex: '#6D28D9',
  heroLight: 'bg-gradient-to-br from-[#FFFDF9] via-[#FAF4EC] to-[#F2E9FB] border-[#E7DEC9]',
  heroDark: 'bg-gradient-to-br from-[#1C152B] via-[#221836] to-[#2B1D3D] border-[#382A52]',
  heroOrbA: 'bg-[#7C3AED]/12',
  heroOrbB: 'bg-[#C084FC]/14',
  focusLight: 'focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15',
  focusDark: 'focus:border-[#A78BFA] focus:ring-2 focus:ring-[#A78BFA]/20',
  cardBorderLight: 'border-[#E7E0D3]',
};

const ATELIER_TOKENS: PaletteTokens = {
  key: 'atelier',
  canvasLight: 'bg-[#FAF4EC] text-[#241914]',
  canvasDark: 'bg-[#0B0E14] text-[#F1F5F9]',
  drawerLight: 'bg-[#FFFFFF] border-[#EDE1D4]',
  drawerDark: 'bg-[#131722] border-[#252B3B]',
  dockBg: 'bg-[#12151F]',
  dockBorder: 'border-[#242938]',
  dockActive: 'bg-gradient-to-br from-[#FB7144] to-[#F43F5E] text-white shadow-[0_6px_18px_-4px_rgba(251,113,68,0.55)]',
  dockIdle: 'text-[#94A3B8] hover:text-white hover:bg-white/10',
  dockBadgeBg: 'bg-[#FB7144] text-white',
  brandEmblem: 'bg-gradient-to-br from-[#FB7144] to-[#EA580C] text-white',
  navActiveLight: 'bg-[#FFF0E8] text-[#9A3412] border-[#FED7C3]',
  navActiveDark: 'bg-[#FB7144]/15 text-[#FFB49A] border-[#FB7144]/35',
  navIconActive: 'bg-[#EA580C] text-white shadow-sm',
  navIconIdleLight: 'bg-[#F7EFE7] text-[#836252]',
  navIconIdleDark: 'bg-[#1D2333] text-[#94A3B8]',
  pillLight: 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]',
  pillDark: 'bg-[#FB7144]/15 text-[#FFB49A] border-[#FB7144]/30',
  subTabActiveLight: 'bg-[#181B26] text-[#FFF1EB] shadow-sm',
  subTabActiveDark: 'bg-[#FB7144] text-white shadow-[0_4px_14px_-2px_rgba(251,113,68,0.45)]',
  primaryBtn: 'bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-[0_8px_20px_-6px_rgba(234,88,12,0.45)]',
  primaryTextLight: 'text-[#C2410C]',
  primaryTextDark: 'text-[#FB7144]',
  dotColor: 'bg-[#EA580C]',
  ringHex: '#FB7144',
  heroLight: 'bg-gradient-to-br from-[#FFFFFF] via-[#FFF8F1] to-[#FFEDE0] border-[#EDE0D1]',
  heroDark: 'bg-gradient-to-br from-[#141824] via-[#181C2B] to-[#23192D] border-[#2E344B]',
  heroOrbA: 'bg-[#FB7144]/20',
  heroOrbB: 'bg-[#F43F5E]/15',
  focusLight: 'focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/15',
  focusDark: 'focus:border-[#FB7144] focus:ring-2 focus:ring-[#FB7144]/20',
  cardBorderLight: 'border-[#EDE1D4]',
};

const BOTANICAL_TOKENS: PaletteTokens = {
  key: 'botanical',
  canvasLight: 'bg-[#EEF6F5] text-[#0E2424]',
  canvasDark: 'bg-[#091717] text-[#ECF8F7]',
  drawerLight: 'bg-[#FFFFFF] border-[#D7E8E5]',
  drawerDark: 'bg-[#0E2222] border-[#1D3B3B]',
  dockBg: 'bg-[#0A2A29]',
  dockBorder: 'border-[#164240]',
  dockActive: 'bg-[#2DD4BF] text-[#062423] shadow-[0_6px_18px_-4px_rgba(45,212,191,0.5)]',
  dockIdle: 'text-[#A9D6D2]/75 hover:text-white hover:bg-white/10',
  dockBadgeBg: 'bg-[#0D9488] text-white',
  brandEmblem: 'bg-gradient-to-br from-[#2DD4BF] to-[#0284C7] text-[#062423]',
  navActiveLight: 'bg-[#E5F7F3] text-[#0F766E] border-[#B6EAE0]',
  navActiveDark: 'bg-[#0D9488]/25 text-[#99F6E4] border-[#2DD4BF]/35',
  navIconActive: 'bg-[#0D9488] text-white shadow-sm',
  navIconIdleLight: 'bg-[#ECF5F3] text-[#4C7774]',
  navIconIdleDark: 'bg-[#153130] text-[#8AC2BD]',
  pillLight: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
  pillDark: 'bg-[#0EA5E9]/15 text-[#7DD3FC] border-[#0EA5E9]/30',
  subTabActiveLight: 'bg-[#0A2A29] text-[#CCFBF1] shadow-sm',
  subTabActiveDark: 'bg-[#0D9488] text-white shadow-sm',
  primaryBtn: 'bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-[0_8px_20px_-6px_rgba(13,148,136,0.45)]',
  primaryTextLight: 'text-[#0F766E]',
  primaryTextDark: 'text-[#5EEAD4]',
  dotColor: 'bg-[#0D9488]',
  ringHex: '#0D9488',
  heroLight: 'bg-gradient-to-br from-[#FFFFFF] via-[#F2FBF9] to-[#E2F4F8] border-[#D3E7E3]',
  heroDark: 'bg-gradient-to-br from-[#0D2121] via-[#10292A] to-[#0E2832] border-[#1E4042]',
  heroOrbA: 'bg-[#14B8A6]/15',
  heroOrbB: 'bg-[#0284C7]/12',
  focusLight: 'focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15',
  focusDark: 'focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#2DD4BF]/20',
  cardBorderLight: 'border-[#D7E8E5]',
};

const PALETTE_MAP: Record<PortalAccent, PaletteTokens> = {
  academy: ACADEMY_TOKENS,
  chancellery: CHANCELLERY_TOKENS,
  violet: CHANCELLERY_TOKENS,
  royal: CHANCELLERY_TOKENS,
  atelier: ATELIER_TOKENS,
  rose: ATELIER_TOKENS,
  indigo: ATELIER_TOKENS,
  botanical: BOTANICAL_TOKENS,
  teal: BOTANICAL_TOKENS,
  emerald: BOTANICAL_TOKENS,
};

export function resolvePalette(accent: PortalAccent): PaletteTokens {
  return PALETTE_MAP[accent] ?? CHANCELLERY_TOKENS;
}

export interface PortalShellProps {
  portalName: string;
  schoolTitle: string;
  subtitle: string;
  roleBadge: string;
  userName: string;
  userMeta: string;
  userInitials: string;
  accent: PortalAccent;
  theme: PortalTheme;
  onToggleTheme: () => void;
  navGroups: NavGroup[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  activeTitle: string;
  onLogout: () => void;
  headerRight?: React.ReactNode;
  notifications?: { id: string; title: string; time: string; tag?: string }[];
  toasts: ToastItem[];
  onDismissToast: (id: string) => void;
  children: React.ReactNode;
}

/**
 * Atelier Floating Dual-Rail Portal Shell:
 * 1) Left dark sculptural Icon Pillar Rail (instant domain jump + drawer toggle + theme/logout)
 * 2) Detached Porcelain Menu Drawer Card with live filter + squircle icon nav items
 * 3) Top Floating Command Bar + Horizontal Sibling Quick-Switch Tabs
 */
export function SchoolPortalShell({
  portalName,
  schoolTitle,
  subtitle,
  roleBadge,
  userName,
  userMeta,
  userInitials,
  accent,
  theme,
  onToggleTheme,
  navGroups,
  activeTab,
  onSelectTab,
  activeTitle,
  onLogout,
  headerRight,
  notifications = [],
  toasts,
  onDismissToast,
  children,
}: PortalShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [sidebarFilter, setSidebarFilter] = useState('');
  const [quickJump, setQuickJump] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const desktopNavRef = useRef<HTMLElement | null>(null);

  const isDark = theme === 'dark';
  const pal = resolvePalette(accent);

  const allItems = navGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.title })));
  const activeItem = allItems.find((i) => i.id === activeTab);
  const activeGroup = navGroups.find((g) => g.items.some((i) => i.id === activeTab)) || navGroups[0];
  const siblingItems = activeGroup?.items || [];

  useEffect(() => {
    const navEl = desktopNavRef.current;
    if (!navEl || !drawerOpen || !activeGroup?.title) return;
    const targetGroup = navEl.querySelector<HTMLElement>(`[data-nav-group="${CSS.escape(activeGroup.title)}"]`);
    if (!targetGroup) return;
    const relTop = targetGroup.getBoundingClientRect().top - navEl.getBoundingClientRect().top + navEl.scrollTop;
    navEl.scrollTo({ top: Math.max(0, relTop - 12), behavior: 'smooth' });
  }, [activeTab, activeGroup?.title, drawerOpen]);

  const filteredGroups = sidebarFilter.trim()
    ? navGroups
        .map((g) => ({
          ...g,
          items: g.items.filter(
            (i) =>
              i.label.toLowerCase().includes(sidebarFilter.toLowerCase()) ||
              g.title.toLowerCase().includes(sidebarFilter.toLowerCase())
          ),
        }))
        .filter((g) => g.items.length > 0)
    : navGroups;

  const filteredJump = quickJump.trim()
    ? allItems.filter(
        (i) =>
          i.label.toLowerCase().includes(quickJump.toLowerCase()) ||
          i.group.toLowerCase().includes(quickJump.toLowerCase())
      )
    : [];

  const handleNavClick = (id: string) => {
    onSelectTab(id);
    setMobileOpen(false);
    setNotifOpen(false);
    setQuickJump('');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderDrawerCard = (isMobile = false) => (
    <div
      className={`flex flex-col h-full rounded-[26px] border overflow-hidden shadow-[0_14px_40px_-18px_rgba(15,23,42,0.12)] ${
        isDark ? pal.drawerDark : pal.drawerLight
      }`}
    >
      {/* Portal Identity Header */}
      <div className={`px-4 pt-5 pb-4 border-b ${isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 shrink-0 flex items-center justify-center">
                <img src="/academy-favicon-v2.png" alt="" className="w-11 h-11 object-contain" />
              </span>
              <span className="min-w-0 leading-none">
                <span className={`block text-[16px] font-extrabold tracking-[-0.03em] whitespace-nowrap ${isDark ? 'text-white' : 'text-[#1D1829]'}`}>
                  Rakvih <span className={isDark ? 'text-[#C4B5FD]' : 'text-[#7C3AED]'}>Academy</span>
                </span>
                <h2 className={`mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] truncate ${isDark ? 'text-white/50' : 'text-black/45'}`}>
                  {portalName}
                </h2>
              </span>
            </div>
          </div>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className={`p-1.5 rounded-xl cursor-pointer ${isDark ? 'hover:bg-white/10 text-white/70' : 'hover:bg-black/5 text-black/60'}`}
              aria-label="Close menu"
            >
              <SchoolIcon name="close" className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              title="Collapse drawer"
              className={`p-1.5 rounded-xl cursor-pointer transition-colors ${
                isDark ? 'hover:bg-white/10 text-white/50 hover:text-white' : 'hover:bg-black/5 text-black/45 hover:text-black'
              }`}
              aria-label="Collapse sidebar panel"
            >
              <SchoolIcon name="chevronLeft" className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${isDark ? pal.pillDark : pal.pillLight}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${pal.dotColor}`} />
            {roleBadge}
          </span>
          <span className={`text-[11px] font-medium ${isDark ? 'text-white/45' : 'text-black/45'}`}>{subtitle}</span>
        </div>

        {/* Inline Module Search inside Sidebar */}
        <div
          className={`mt-3.5 flex items-center gap-2 px-3 py-2 rounded-xl border text-xs transition-colors ${
            isDark
              ? 'bg-white/[0.06] border-white/12 text-white/90 focus-within:border-white/30'
              : 'bg-black/[0.03] border-black/[0.07] text-current focus-within:bg-white focus-within:border-black/20'
          }`}
        >
          <SchoolIcon name="search" className="w-3.5 h-3.5 opacity-45 shrink-0" />
          <input
            type="text"
            value={sidebarFilter}
            onChange={(e) => setSidebarFilter(e.target.value)}
            placeholder="Filter menu..."
            className="bg-transparent outline-none w-full text-xs placeholder:opacity-50"
          />
          {sidebarFilter && (
            <button type="button" onClick={() => setSidebarFilter('')} className="opacity-50 hover:opacity-100 cursor-pointer">
              <SchoolIcon name="close" className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Categorized Navigation */}
      <nav ref={isMobile ? undefined : desktopNavRef} className="flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
        {filteredGroups.map((group) => (
          <div key={group.title} data-nav-group={group.title} className="space-y-1">
            <div className="flex items-center justify-between px-2.5 mb-1.5">
              <p className={`text-[10px] font-bold uppercase tracking-[0.16em] ${isDark ? 'text-white/40' : 'text-black/40'}`}>
                {group.title}
              </p>
              <span className={`text-[10px] font-mono ${isDark ? 'text-white/25' : 'text-black/25'}`}>{group.items.length}</span>
            </div>
            {group.items.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`group w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl border text-[13px] transition-all duration-150 cursor-pointer ${
                    active
                      ? `font-semibold shadow-xs ${isDark ? pal.navActiveDark : pal.navActiveLight}`
                      : `border-transparent font-medium ${
                          isDark
                            ? 'text-white/70 hover:text-white hover:bg-white/[0.05]'
                            : 'text-black/65 hover:text-black hover:bg-black/[0.035]'
                        }`
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                        active ? pal.navIconActive : isDark ? pal.navIconIdleDark : pal.navIconIdleLight
                      }`}
                    >
                      <SchoolIcon name={item.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        active
                          ? pal.dockBadgeBg
                          : isDark
                            ? 'bg-white/10 text-white/80'
                            : 'bg-black/[0.06] text-black/70'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
        {filteredGroups.length === 0 && (
          <p className={`px-3 py-6 text-center text-xs ${isDark ? 'text-white/40' : 'text-black/45'}`}>
            No modules match &ldquo;{sidebarFilter}&rdquo;
          </p>
        )}
      </nav>

      {/* Signed-in Operator Card */}
      <div className={`p-3.5 border-t ${isDark ? 'border-white/[0.07] bg-black/15' : 'border-black/[0.06] bg-black/[0.015]'}`}>
        <div
          className={`p-2.5 rounded-2xl border flex items-center gap-2.5 ${
            isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-white border-black/[0.06] shadow-2xs'
          }`}
        >
          <div className={`w-9 h-9 rounded-xl ${pal.brandEmblem} flex items-center justify-center text-xs font-extrabold shrink-0 shadow-sm`}>
            {userInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-current'}`}>{userName}</p>
            <p className={`text-[11px] truncate ${isDark ? 'text-white/55' : 'text-black/50'}`}>{userMeta}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Switch Role / Sign Out"
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isDark ? 'text-white/55 hover:text-rose-300 hover:bg-rose-500/15' : 'text-black/45 hover:text-rose-600 hover:bg-rose-50'
            }`}
            aria-label="Sign out"
          >
            <SchoolIcon name="logout" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <PortalAccentContext.Provider value={accent}>
      <div
        className={`min-h-screen transition-colors duration-300 ${isDark ? pal.canvasDark : pal.canvasLight}`}
      style={{
        fontFamily: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div className="flex min-h-screen p-2.5 sm:p-4 lg:p-5 gap-4 max-w-[1640px] mx-auto">
        {/* Desktop Detached Dual-Rail Sidebar */}
        <aside className="hidden lg:flex gap-3 h-[calc(100vh-2.5rem)] sticky top-5 shrink-0 z-30">
          {/* 1. Primary Rich Dark Studio Icon Rail */}
          <div
            className={`w-[66px] rounded-[26px] ${pal.dockBg} border ${pal.dockBorder} flex flex-col items-center justify-between py-4 px-2 shadow-[0_20px_45px_-20px_rgba(10,10,25,0.45)]`}
          >
            <div className="flex flex-col items-center gap-3 w-full">
              <button
                type="button"
                onClick={() => handleNavClick(navGroups[0]?.items[0]?.id || activeTab)}
                title={`${schoolTitle} — ${portalName}`}
                className="w-11 h-11 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              >
                <img
                  src="/academy-favicon-v2.png"
                  alt={schoolTitle}
                  className="w-full h-full object-contain"
                />
              </button>

              <div className="w-7 h-px bg-white/15 my-0.5" />

              {/* Domain Pillar Quick-Jump Icons */}
              <div className="flex flex-col items-center gap-1.5 w-full">
                {navGroups.map((group) => {
                  const firstItem = group.items[0];
                  if (!firstItem) return null;
                  const groupActive = group.items.some((i) => i.id === activeTab);
                  return (
                    <div key={group.title} className="relative group w-full flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setSidebarFilter('');
                          handleNavClick(firstItem.id);
                        }}
                        title={`${group.title} (${group.items.length})`}
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-150 cursor-pointer ${
                          groupActive ? pal.dockActive : pal.dockIdle
                        }`}
                      >
                        <SchoolIcon name={firstItem.icon} className="w-[18px] h-[18px]" />
                      </button>

                      {/* Section Quick-Jump Flyout (clickable when drawer collapsed; clean label tooltip when open) */}
                      {drawerOpen ? (
                        <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-14 top-1/2 -translate-y-1/2 z-50 whitespace-nowrap px-2.5 py-1.5 rounded-xl bg-gray-900 text-white text-[11px] font-semibold shadow-xl">
                          {group.title}
                        </span>
                      ) : (
                        <div className="invisible opacity-0 translate-x-1 group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-150 absolute left-full top-0 pl-3 z-50">
                          <div
                            className={`w-56 rounded-2xl border shadow-2xl p-2 space-y-1 ${
                              isDark ? pal.drawerDark : pal.drawerLight
                            }`}
                          >
                            <div className={`px-2.5 py-1.5 flex items-center justify-between border-b mb-1 ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                              <span className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-55">{group.title}</span>
                              <span className="text-[10px] font-mono opacity-40">{group.items.length}</span>
                            </div>
                            {group.items.map((item) => {
                              const isCurrent = item.id === activeTab;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => {
                                    setSidebarFilter('');
                                    handleNavClick(item.id);
                                  }}
                                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs transition-all cursor-pointer ${
                                    isCurrent
                                      ? `font-semibold ${isDark ? pal.navActiveDark : pal.navActiveLight}`
                                      : `border-transparent font-medium ${
                                          isDark ? 'text-white/75 hover:text-white hover:bg-white/[0.06]' : 'text-black/70 hover:text-black hover:bg-black/[0.04]'
                                        }`
                                  }`}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <SchoolIcon name={item.icon} className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                    <span className="truncate">{item.label}</span>
                                  </span>
                                  {item.badge !== undefined && (
                                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${isCurrent ? pal.dockBadgeBg : isDark ? 'bg-white/10 text-white/80' : 'bg-black/[0.06] text-black/70'}`}>
                                      {item.badge}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Rail Utility Controls */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                title={drawerOpen ? 'Collapse navigation drawer' : 'Expand navigation drawer'}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${pal.dockIdle}`}
                aria-label="Toggle drawer"
              >
                <SchoolIcon name="panelLeft" className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                title={isDark ? 'Switch to Daylight Atelier' : 'Switch to Evening Atelier'}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${pal.dockIdle}`}
                aria-label="Toggle theme"
              >
                <SchoolIcon name={isDark ? 'sun' : 'moon'} className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Switch Role / Sign Out"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
                aria-label="Sign out"
              >
                <SchoolIcon name="logout" className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. Floating Porcelain Module Drawer */}
          {drawerOpen && <div className="w-[238px] h-full">{renderDrawerCard(false)}</div>}
        </aside>

        {/* Mobile Floating Drawer Overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex p-3">
            <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
            <div className="relative z-10 w-72 max-w-[85vw] h-full">{renderDrawerCard(true)}</div>
          </div>
        )}

        {/* Right Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0 gap-4">
          {/* Floating Top Atelier Header + Sibling Ribbon */}
          <header
            className={`rounded-[24px] border px-3.5 sm:px-6 py-3.5 shadow-[0_8px_30px_-15px_rgba(15,23,42,0.08)] sticky top-2.5 sm:top-4 lg:top-5 z-20 ${
              isDark ? pal.drawerDark : pal.drawerLight
            }`}
          >
            <div className="flex items-center justify-between gap-2.5 sm:gap-4">
              <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className={`lg:hidden p-2.5 rounded-xl border shrink-0 cursor-pointer ${
                    isDark ? 'bg-white/[0.05] border-white/10 text-white' : 'bg-black/[0.03] border-black/10 text-current'
                  }`}
                  aria-label="Open menu"
                >
                  <SchoolIcon name="menu" className="w-4 h-4" />
                </button>
                {!drawerOpen && (
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer ${
                      isDark ? 'bg-white/[0.05] border-white/10 text-white' : 'bg-black/[0.03] border-black/10 text-current'
                    }`}
                  >
                    <SchoolIcon name="panelLeft" className="w-3.5 h-3.5" />
                    Menu
                  </button>
                )}
                <div className="flex items-center gap-2.5 min-w-0">
                  {activeItem && (
                    <div className={`hidden sm:flex w-9 h-9 rounded-xl border items-center justify-center shrink-0 ${isDark ? pal.pillDark : pal.pillLight}`}>
                      <SchoolIcon name={activeItem.icon} className="w-4 h-4" />
                    </div>
                  )}
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold tracking-wide shrink-0 ${
                        isDark ? 'bg-white/[0.06] text-white/65' : 'bg-black/[0.045] text-black/55'
                      }`}
                    >
                      {activeGroup?.title || subtitle}
                    </span>
                    <SchoolIcon name="chevronRight" className="hidden md:inline w-3.5 h-3.5 opacity-30 shrink-0" />
                    <h1 className={`text-base sm:text-[19px] font-bold tracking-tight truncate ${isDark ? 'text-white' : 'text-current'}`}>
                      {activeTitle}
                    </h1>
                  </div>
                </div>
              </div>

              {/* Right Utility Controls */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                {/* Global Quick Jump */}
                <div className="relative hidden md:block">
                  <div
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs w-52 lg:w-60 transition-colors ${
                      isDark
                        ? 'bg-white/[0.06] border-white/12 text-white focus-within:border-white/30'
                        : 'bg-black/[0.025] border-black/[0.08] text-current focus-within:bg-white focus-within:border-black/25'
                    }`}
                  >
                    <SchoolIcon name="search" className="w-3.5 h-3.5 opacity-50 shrink-0" />
                    <input
                      type="text"
                      value={quickJump}
                      onChange={(e) => setQuickJump(e.target.value)}
                      placeholder="Quick jump anywhere..."
                      className="bg-transparent outline-none w-full text-xs placeholder:opacity-50"
                    />
                    {quickJump && (
                      <button type="button" onClick={() => setQuickJump('')} className="opacity-50 hover:opacity-100 cursor-pointer">
                        <SchoolIcon name="close" className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {filteredJump.length > 0 && (
                    <div
                      className={`absolute right-0 mt-2 w-72 rounded-2xl border shadow-2xl p-2 z-40 max-h-72 overflow-y-auto ${
                        isDark ? pal.drawerDark : pal.drawerLight
                      }`}
                    >
                      {filteredJump.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                            isDark ? 'hover:bg-white/[0.07] text-white' : 'hover:bg-black/[0.04] text-current'
                          }`}
                        >
                          <span className="flex items-center gap-2 font-semibold">
                            <SchoolIcon name={item.icon} className="w-3.5 h-3.5 opacity-65" />
                            {item.label}
                          </span>
                          <span className="text-[10px] opacity-50 uppercase tracking-wider">{item.group}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {headerRight}

                {/* Notification Center */}
                <div className="sm:relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((v) => !v)}
                    className={`relative p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-white'
                        : 'bg-white hover:bg-black/[0.03] border-black/10 text-current'
                    }`}
                    aria-label="Notifications"
                  >
                    <SchoolIcon name="bell" className="w-4 h-4" />
                    {notifications.length > 0 && (
                      <span className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${pal.dotColor} ring-2 ${isDark ? 'ring-black/60' : 'ring-white'}`} />
                    )}
                  </button>

                  {notifOpen && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} aria-hidden="true" />
                      <div
                        className={`absolute left-0 right-0 top-full mt-2 sm:left-auto sm:right-0 sm:w-80 rounded-2xl border shadow-2xl p-4 z-40 space-y-3 max-h-[70vh] overflow-y-auto ${
                          isDark ? pal.drawerDark : pal.drawerLight
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider opacity-55">Campus Feed</span>
                          <button type="button" onClick={() => setNotifOpen(false)} className="text-xs opacity-60 hover:opacity-100 cursor-pointer">
                            Close
                          </button>
                        </div>
                        {notifications.length === 0 ? (
                          <p className="text-xs opacity-60 py-2">All caught up! No new notifications.</p>
                        ) : (
                          <div className="space-y-2">
                            {notifications.map((n) => (
                              <div
                                key={n.id}
                                className={`p-3 rounded-xl border text-xs ${
                                  isDark ? 'bg-white/[0.045] border-white/10' : 'bg-black/[0.025] border-black/[0.06]'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-semibold break-words min-w-0">{n.title}</span>
                                  {n.tag && (
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${isDark ? pal.pillDark : pal.pillLight}`}>
                                      {n.tag}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] opacity-55 mt-1">{n.time}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Theme Toggle */}
                <button
                  type="button"
                  onClick={onToggleTheme}
                  title={isDark ? 'Switch to Daylight Mode' : 'Switch to Evening Mode'}
                  className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-[#C4B5FD]'
                      : 'bg-white hover:bg-black/[0.03] border-black/10 text-current'
                  }`}
                  aria-label="Toggle theme"
                >
                  <SchoolIcon name={isDark ? 'sun' : 'moon'} className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sibling Horizontal Quick-Switch Ribbon (when group has multiple tabs) */}
            {siblingItems.length > 1 && (
              <div className={`mt-3.5 pt-3 border-t flex items-center gap-1.5 overflow-x-auto pb-0.5 ${isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'}`}>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-45 mr-1 shrink-0">
                  {activeGroup?.title}:
                </span>
                {siblingItems.map((sib) => {
                  const isCurrent = sib.id === activeTab;
                  return (
                    <button
                      key={sib.id}
                      type="button"
                      onClick={() => handleNavClick(sib.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        isCurrent
                          ? isDark
                            ? pal.subTabActiveDark
                            : pal.subTabActiveLight
                          : isDark
                            ? 'text-white/60 hover:text-white hover:bg-white/[0.06]'
                            : 'text-black/60 hover:text-black hover:bg-black/[0.04]'
                      }`}
                    >
                      <SchoolIcon name={sib.icon} className="w-3.5 h-3.5" />
                      {sib.label}
                    </button>
                  );
                })}
              </div>
            )}
          </header>

          {/* Main Workspace Canvas */}
          <main className="flex-1 pb-8">{children}</main>
        </div>
      </div>

      {/* Floating Toast Stack */}
      <div className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:bottom-5 sm:right-5 z-50 flex flex-col gap-2.5 sm:w-full sm:max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-2xl transition-all ${
              isDark ? `${pal.drawerDark} text-white` : `${pal.drawerLight} text-current`
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                t.tone === 'warning'
                  ? isDark
                    ? 'bg-orange-500/15 text-orange-300'
                    : 'bg-orange-500/15 text-orange-600'
                  : t.tone === 'info'
                    ? isDark
                      ? 'bg-sky-500/15 text-sky-300'
                      : 'bg-sky-500/15 text-sky-600'
                    : isDark
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-emerald-500/15 text-emerald-600'
              }`}
            >
              <SchoolIcon name={t.tone === 'info' ? 'bell' : 'check'} className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold">{t.title}</p>
              {t.description && <p className="text-[11px] opacity-65 mt-0.5">{t.description}</p>}
            </div>
            <button type="button" onClick={() => onDismissToast(t.id)} className="opacity-45 hover:opacity-100 p-0.5 cursor-pointer">
              <SchoolIcon name="close" className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
    </PortalAccentContext.Provider>
  );
}

/* ============================================================================
   Reusable Atelier Primitives
   ============================================================================ */

const PortalAccentContext = createContext<PortalAccent>('chancellery');

export function SurfaceCard({
  isDark,
  accent,
  className = '',
  children,
}: {
  isDark: boolean;
  accent?: PortalAccent;
  className?: string;
  children: React.ReactNode;
}) {
  const inheritedAccent = useContext(PortalAccentContext);
  const pal = resolvePalette(accent ?? inheritedAccent);
  return (
    <div
      className={`rounded-[22px] border shadow-[0_4px_24px_-12px_rgba(15,23,42,0.08)] transition-all ${
        isDark ? pal.drawerDark : `bg-white ${pal.cardBorderLight}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function KpiCard({
  isDark,
  label,
  value,
  subtext,
  trend,
  icon,
  tone = 'violet',
  spark,
}: {
  isDark: boolean;
  label: string;
  value: string | number;
  subtext: string;
  trend?: string;
  icon: IconName;
  tone?: 'olive' | 'gold' | 'violet' | 'rose' | 'teal' | 'amber' | 'blue' | 'indigo' | 'emerald';
  spark?: number[];
}) {
  const toneMap = {
    olive: {
      chip: 'bg-gradient-to-br from-[#4A6B1A] to-[#7A9A2E] text-white shadow-[0_6px_16px_-4px_rgba(74,107,26,0.5)]',
      bar: 'bg-[#7A9A2E]',
      trend: isDark ? 'bg-[#7A9A2E]/25 text-[#D9E8B0]' : 'bg-[#EEF3DF] text-[#3F5A12]',
      wash: 'from-[#7A9A2E]/12 to-transparent',
    },
    gold: {
      chip: 'bg-gradient-to-br from-[#F5B400] to-[#E39A00] text-[#1C2111] shadow-[0_6px_16px_-4px_rgba(245,180,0,0.55)]',
      bar: 'bg-[#F5B400]',
      trend: isDark ? 'bg-[#F5B400]/20 text-[#FFD54F]' : 'bg-[#FFF3CC] text-[#8A5A00]',
      wash: 'from-[#F5B400]/14 to-transparent',
    },
    violet: {
      chip: 'bg-[#6D28D9] text-white shadow-[0_6px_16px_-4px_rgba(109,40,217,0.45)]',
      bar: 'bg-[#7C3AED]',
      trend: isDark ? 'bg-[#6D28D9]/25 text-[#DDD6FE]' : 'bg-[#F2ECFD] text-[#5B21B6]',
      wash: 'from-[#7C3AED]/10 to-transparent',
    },
    rose: {
      chip: 'bg-gradient-to-br from-[#FB7144] to-[#F43F5E] text-white shadow-[0_6px_16px_-4px_rgba(244,63,94,0.45)]',
      bar: 'bg-[#FB7144]',
      trend: isDark ? 'bg-[#FB7144]/18 text-[#FFA88C]' : 'bg-[#FFF0E8] text-[#9A3412]',
      wash: 'from-[#FB7144]/12 to-transparent',
    },
    teal: {
      chip: 'bg-[#0D9488] text-white shadow-[0_6px_16px_-4px_rgba(13,148,136,0.45)]',
      bar: 'bg-[#14B8A6]',
      trend: isDark ? 'bg-[#0D9488]/25 text-[#99F6E4]' : 'bg-[#E5F7F3] text-[#0F766E]',
      wash: 'from-[#0D9488]/10 to-transparent',
    },
    emerald: {
      chip: 'bg-[#059669] text-white shadow-[0_6px_16px_-4px_rgba(5,150,105,0.45)]',
      bar: 'bg-[#10B981]',
      trend: isDark ? 'bg-[#059669]/25 text-[#A7F3D0]' : 'bg-[#ECFDF5] text-[#065F46]',
      wash: 'from-[#059669]/10 to-transparent',
    },
    amber: {
      chip: 'bg-[#D97706] text-white shadow-[0_6px_16px_-4px_rgba(217,119,6,0.45)]',
      bar: 'bg-[#F59E0B]',
      trend: isDark ? 'bg-[#D97706]/25 text-[#FDE68A]' : 'bg-[#FEF3C7] text-[#92400E]',
      wash: 'from-[#F59E0B]/12 to-transparent',
    },
    blue: {
      chip: 'bg-[#0284C7] text-white shadow-[0_6px_16px_-4px_rgba(2,132,199,0.45)]',
      bar: 'bg-[#0EA5E9]',
      trend: isDark ? 'bg-[#0284C7]/25 text-[#BAE6FD]' : 'bg-[#E0F2FE] text-[#075985]',
      wash: 'from-[#0284C7]/10 to-transparent',
    },
    indigo: {
      chip: 'bg-[#4F46E5] text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.45)]',
      bar: 'bg-[#6366F1]',
      trend: isDark ? 'bg-[#4F46E5]/25 text-[#C7D2FE]' : 'bg-[#EEF2FF] text-[#3730A3]',
      wash: 'from-[#4F46E5]/10 to-transparent',
    },
  }[tone];

  const maxSpark = spark ? Math.max(...spark, 1) : 1;

  return (
    <SurfaceCard isDark={isDark} className="p-5 relative overflow-hidden flex flex-col justify-between group hover:-translate-y-0.5">
      <div className={`pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full bg-gradient-to-br ${toneMap.wash}`} />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] opacity-55">{label}</p>
          <p className={`text-2xl sm:text-[30px] font-bold tracking-tight tabular-nums mt-1.5 ${isDark ? 'text-white' : 'text-current'}`}>
            {value}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${toneMap.chip}`}>
          <SchoolIcon name={icon} className="w-[18px] h-[18px]" />
        </div>
      </div>

      {spark && spark.length > 0 && (
        <div className="relative z-10 flex items-end gap-1.5 h-6 mt-4">
          {spark.map((v, i) => (
            <div
              key={i}
              className={`flex-1 rounded-full ${toneMap.bar} opacity-70 group-hover:opacity-100 transition-all`}
              style={{ height: `${Math.max(20, Math.round((v / maxSpark) * 100))}%` }}
            />
          ))}
        </div>
      )}

      <div className={`relative z-10 mt-4 pt-3 border-t flex items-center justify-between gap-2 text-xs ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
        <span className="truncate opacity-65 font-medium">{subtext}</span>
        {trend && <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${toneMap.trend}`}>{trend}</span>}
      </div>
    </SurfaceCard>
  );
}

export function ProgressRing({
  percentage,
  size = 88,
  stroke = 8,
  color = '#6D28D9',
  trackColor,
  label,
  isDark,
}: {
  percentage: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  isDark: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const resolvedTrack = trackColor ?? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)');

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={resolvedTrack} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill="none"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`text-sm font-bold tabular-nums ${isDark ? 'text-white' : 'text-current'}`}>{clamped}%</span>
        {label && <span className="text-[9px] font-bold uppercase tracking-wider opacity-50">{label}</span>}
      </div>
    </div>
  );
}

export function ModalShell({
  open,
  onClose,
  title,
  subtitle,
  isDark,
  accent,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  isDark: boolean;
  accent?: PortalAccent;
  children: React.ReactNode;
}) {
  const inheritedAccent = useContext(PortalAccentContext);
  const pal = resolvePalette(accent ?? inheritedAccent);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />
      <div
        className={`relative z-10 w-full max-w-lg rounded-[26px] border p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto ${
          isDark ? `${pal.drawerDark} text-white` : `${pal.drawerLight} text-current`
        }`}
      >
        <div className={`flex items-start justify-between gap-4 pb-4 border-b ${isDark ? 'border-white/10' : 'border-black/[0.08]'}`}>
          <div>
            <h3 className="text-lg font-bold tracking-tight">{title}</h3>
            {subtitle && <p className="text-xs opacity-60 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isDark ? 'bg-white/10 hover:bg-white/15 text-white/80' : 'bg-black/[0.05] hover:bg-black/10 text-black/70'
            }`}
            aria-label="Close modal"
          >
            <SchoolIcon name="close" className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Shared button & form styling utilities so portal pages stay DRY and theme-consistent. */
export function primaryButtonClass(accent: PortalAccent) {
  const pal = resolvePalette(accent);
  return `inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${pal.primaryBtn}`;
}

export function secondaryButtonClass(isDark: boolean) {
  return `inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
    isDark
      ? 'bg-white/[0.06] hover:bg-white/[0.11] border-white/12 text-white'
      : 'bg-white hover:bg-black/[0.03] border-black/10 text-current shadow-2xs'
  }`;
}

export function fieldClass(isDark: boolean, accent: PortalAccent = 'chancellery') {
  const pal = resolvePalette(accent);
  return `w-full rounded-xl border px-3.5 py-2.5 text-sm transition-all focus:outline-none ${
    isDark
      ? `bg-white/[0.05] border-white/12 text-white placeholder:text-white/40 ${pal.focusDark}`
      : `bg-black/[0.025] border-black/10 text-current placeholder:text-black/35 focus:bg-white ${pal.focusLight}`
  }`;
}

export function filterPillClass(active: boolean, isDark: boolean, accent: PortalAccent) {
  const pal = resolvePalette(accent);
  if (active) {
    return `px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
      isDark ? pal.subTabActiveDark : pal.subTabActiveLight
    }`;
  }
  return `px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
    isDark ? 'bg-white/[0.05] text-white/65 hover:text-white' : 'bg-black/[0.04] text-black/60 hover:text-black'
  }`;
}

export function tableHeaderClass(isDark: boolean) {
  return `text-[11px] uppercase tracking-wider border-b ${
    isDark ? 'bg-white/[0.04] text-white/50 border-white/[0.08]' : 'bg-black/[0.025] text-black/50 border-black/[0.07]'
  }`;
}

export function tableRowClass(isDark: boolean) {
  return `transition-colors ${isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-black/[0.02]'}`;
}

export function StatusChip({
  label,
  tone = 'neutral',
  isDark,
}: {
  label: string;
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  isDark: boolean;
}) {
  const styles = {
    success: isDark ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: isDark ? 'bg-orange-500/20 text-orange-300 border-orange-500/30' : 'bg-orange-50 text-orange-800 border-orange-200',
    danger: isDark ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' : 'bg-rose-50 text-rose-700 border-rose-200',
    info: isDark ? 'bg-sky-500/20 text-sky-300 border-sky-500/30' : 'bg-sky-50 text-sky-700 border-sky-200',
    neutral: isDark ? 'bg-white/10 text-white/75 border-white/15' : 'bg-black/[0.04] text-black/70 border-black/10',
  }[tone];

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${styles}`}>
      {label}
    </span>
  );
}
