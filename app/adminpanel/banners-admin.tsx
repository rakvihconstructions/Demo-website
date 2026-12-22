'use client';

import { useEffect, useState } from 'react';
import type { HeroBanner } from './demo-data';

/** Desktop shade: darkest on the side the text sits, so white text reads on bright photos too. */
const shadeClass = (a: HeroBanner['textAlign']) =>
  a === 'right' ? 'bg-gradient-to-l from-black/70 via-black/25 to-black/5' : a === 'center' ? 'bg-black/40' : 'bg-gradient-to-r from-black/70 via-black/25 to-black/5';
const alignClass = (a: HeroBanner['textAlign']) => (a === 'center' ? 'items-center text-center' : a === 'right' ? 'items-end text-right' : 'items-start text-left');

function SlideArt({ banner, phone = false, big = false }: { banner: HeroBanner; phone?: boolean; big?: boolean }) {
  const src = phone ? banner.mobileImageUrl || banner.imageUrl : banner.imageUrl;
  return (
    <>
      {src ? <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" /> : <div className="absolute inset-0 bg-[#27272A]" />}
      <div className={`absolute inset-0 ${phone ? 'bg-gradient-to-t from-black/75 via-black/15 to-transparent' : shadeClass(banner.textAlign)}`} />
      <div className={`absolute inset-0 flex flex-col ${phone ? 'justify-end items-center text-center p-4' : `justify-center ${alignClass(banner.textAlign)} ${big ? 'p-8 sm:p-12' : 'p-5'}`}`} style={{ color: banner.textColor }}>
        <p className={`font-black tracking-tight leading-[1.05] ${phone ? 'text-[15px]' : big ? 'text-[26px] sm:text-[40px] max-w-xl' : 'text-[17px] max-w-[80%]'}`}>{banner.title || 'Untitled slide'}</p>
        {banner.subtitle && <p className={`mt-1.5 font-semibold opacity-90 ${phone ? 'text-[10px]' : big ? 'text-[14px] sm:text-[16px] max-w-md' : 'text-[11.5px] max-w-[75%] line-clamp-1'}`}>{banner.subtitle}</p>}
        {banner.ctaText && <span className={`mt-3 inline-flex items-center rounded-full bg-white text-[#111012] font-extrabold shadow-md ${big ? 'h-10 px-5 text-[13px]' : 'h-7 px-3 text-[10.5px]'}`}>{banner.ctaText} →</span>}
      </div>
    </>
  );
}

/** Admin → Hero Banners: live slideshow preview, then one card per slide. Adding and editing use the page's banner dialog. */
export function BannersManager({ banners, onChange, onAdd, onEdit }: { banners: HeroBanner[]; onChange: (next: HeroBanner[]) => void; onAdd: () => void; onEdit: (b: HeroBanner) => void }) {
  const live = banners.filter((b) => b.isActive);
  const [slide, setSlide] = useState(0);
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const current = live.length ? live[slide % live.length] : null;

  useEffect(() => {
    if (live.length < 2 || paused) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % live.length), 4500);
    return () => clearInterval(t);
  }, [live.length, paused]);

  const move = (i: number, by: number) => {
    const j = i + by;
    if (j < 0 || j >= banners.length) return;
    const next = [...banners];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const toggle = (id: string) => onChange(banners.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b)));
  const duplicate = (i: number) => onChange([...banners.slice(0, i + 1), { ...banners[i], id: `bn-${Date.now()}`, title: `${banners[i].title} (copy)`, isActive: false }, ...banners.slice(i + 1)]);
  const remove = (id: string) => { onChange(banners.filter((b) => b.id !== id)); setConfirmId(null); };

  const stats = [
    { label: 'Live slides', value: live.length, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'Hidden', value: banners.length - live.length, tone: 'text-[#52525B] bg-[#F7F4F3]' },
    { label: 'With phone image', value: banners.filter((b) => b.mobileImageUrl).length, tone: 'text-[#8C4D57] bg-[#F7ECEA]' },
  ];

  return (
    <div className="space-y-6">
      {/* Header: one compact strip */}
      <section className="relative overflow-hidden rounded-[22px] bg-[#111012] text-white px-5 py-4 sm:px-6">
        <span aria-hidden="true" className="absolute -right-16 -top-20 w-[220px] h-[220px] rounded-full bg-[#A8636D]/25 blur-[70px]" />
        <div className="relative flex flex-col xl:flex-row xl:items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-[#C98F8A]">Storefront · Home page</p>
            <h2 className="mt-1 text-[19px] font-extrabold tracking-tight leading-tight">Hero banners</h2>
            <p className="mt-0.5 text-[12.5px] font-semibold text-white/55 truncate">The big slides at the top of your home page, played in the order below.</p>
          </div>
          <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
            {stats.map((s) => (
              <span key={s.label} className="h-9 pl-1.5 pr-3 whitespace-nowrap rounded-full bg-white/[0.07] border border-white/10 flex items-center gap-2 text-[12px] font-semibold text-white/70">
                <span className="min-w-6 h-6 px-1.5 rounded-full bg-white/10 text-white text-[12.5px] font-black tabular-nums flex items-center justify-center">{s.value}</span>{s.label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            <a href="/adminpanel/store" target="_blank" rel="noreferrer" className="h-9 px-4 rounded-full border border-white/20 bg-white/5 text-[12.5px] font-bold flex items-center hover:bg-white/10">View website ↗</a>
            <button type="button" onClick={onAdd} className="h-9 px-4 rounded-full bg-gradient-to-r from-[#A8636D] to-[#C98F8A] text-[12.5px] font-extrabold shadow-[0_10px_24px_-12px_rgba(168,99,109,0.8)] flex items-center gap-1.5 hover:brightness-110">
              <span className="text-[16px] leading-none">+</span> Add banner
            </button>
          </div>
        </div>
      </section>

      {/* Live preview */}
      <section className="bg-white border border-[#EBE4E2] rounded-[28px] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-[16px] font-bold text-[#111012]">Live preview</h3>
            <p className="text-[12.5px] font-semibold text-[#71717A]">{live.length ? `Slide ${(slide % live.length) + 1} of ${live.length} · hover to pause` : 'No live slides: the home page falls back to featured products.'}</p>
          </div>
          <div role="tablist" aria-label="Preview device" className="flex p-1 rounded-full bg-[#F7F4F3] border border-[#EBE4E2]">
            {(['desktop', 'phone'] as const).map((d) => (
              <button key={d} role="tab" aria-selected={device === d} onClick={() => setDevice(d)} className={`h-8 px-4 rounded-full text-[12px] font-bold capitalize transition-colors ${device === d ? 'bg-white text-[#111012] shadow-sm' : 'text-[#71717A] hover:text-[#111012]'}`}>{d}</button>
            ))}
          </div>
        </div>
        {current ? (
          <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className={device === 'phone' ? 'flex justify-center bg-[#F7F4F3] rounded-[22px] py-6' : ''}>
            <div className={`relative overflow-hidden bg-[#111012] ${device === 'phone' ? 'w-[240px] aspect-[9/16] rounded-[34px] border-[8px] border-[#111012] shadow-xl' : 'aspect-[16/6] min-h-[220px] rounded-[22px]'}`}>
              <div key={`${current.id}-${device}`} className="absolute inset-0 [animation:rk-fade_.5s_ease-out_both]"><SlideArt banner={current} phone={device === 'phone'} big={device === 'desktop'} /></div>
              {live.length > 1 && (
                <>
                  <button type="button" onClick={() => setSlide((s) => (s - 1 + live.length) % live.length)} aria-label="Previous slide" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 text-[#111012] font-black hover:bg-white">‹</button>
                  <button type="button" onClick={() => setSlide((s) => (s + 1) % live.length)} aria-label="Next slide" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 text-[#111012] font-black hover:bg-white">›</button>
                  <div className="absolute bottom-4 inset-x-0 flex justify-center gap-1.5">
                    {live.map((b, i) => <button key={b.id} type="button" onClick={() => setSlide(i)} aria-label={`Show slide ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === slide % live.length ? 'w-7 bg-white' : 'w-3 bg-white/45'}`} />)}
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="aspect-[16/6] min-h-[200px] rounded-[22px] border-2 border-dashed border-[#EBE4E2] bg-[#FBF8F7] flex flex-col items-center justify-center text-center p-6">
            <p className="text-[15px] font-bold text-[#111012]">Nothing is live yet</p>
            <p className="mt-1 text-[13px] text-[#71717A]">Turn on a slide below, or add a new one.</p>
          </div>
        )}
      </section>

      {/* Slides */}
      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-[16px] font-bold text-[#111012]">All slides <span className="ml-1 text-[#A1A1AA]">{banners.length}</span></h3>
          <p className="text-[12.5px] font-semibold text-[#71717A] hidden sm:block">Use the arrows to change the order</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {banners.map((b, i) => (
            <article key={b.id} className={`group bg-white border rounded-[24px] overflow-hidden shadow-sm transition-all hover:shadow-[0_20px_40px_-24px_rgba(17,16,18,0.4)] ${b.isActive ? 'border-[#EBE4E2]' : 'border-dashed border-[#DDD3D0]'}`}>
              <button type="button" onClick={() => onEdit(b)} aria-label={`Edit ${b.title}`} className={`relative block w-full aspect-[16/7] bg-[#111012] overflow-hidden ${b.isActive ? '' : 'grayscale-[70%] opacity-75'}`}>
                <SlideArt banner={b} />
                <span className="absolute top-3 left-3 h-7 px-3 rounded-full bg-black/60 backdrop-blur text-white text-[11px] font-black flex items-center">#{i + 1}</span>
                {b.mobileImageUrl && <span className="absolute top-3 right-3 h-7 px-3 rounded-full bg-black/60 backdrop-blur text-white text-[11px] font-bold flex items-center">📱 Phone image</span>}
                <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity h-10 px-5 rounded-full bg-white text-[#111012] text-[13px] font-extrabold flex items-center">Edit slide</span>
                </span>
              </button>
              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-[#111012] truncate">{b.title || 'Untitled slide'}</p>
                    <p className="mt-1 text-[12px] font-semibold text-[#71717A] truncate">Button → <span className="font-mono text-[#3F3F46]">{b.ctaLink || '—'}</span></p>
                  </div>
                  <button type="button" role="switch" aria-checked={b.isActive} aria-label={`Show ${b.title} on the website`} onClick={() => toggle(b.id)} className="shrink-0 flex items-center gap-2">
                    <span className={`text-[11.5px] font-extrabold ${b.isActive ? 'text-emerald-600' : 'text-[#A1A1AA]'}`}>{b.isActive ? 'Live' : 'Hidden'}</span>
                    <span className={`relative w-11 h-6 rounded-full transition-colors ${b.isActive ? 'bg-emerald-500' : 'bg-[#DDD3D0]'}`}>
                      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${b.isActive ? 'left-[22px]' : 'left-0.5'}`} />
                    </span>
                  </button>
                </div>
                <div className="mt-4 pt-4 border-t border-[#F2EDEB] flex flex-wrap items-center gap-2">
                  <div className="flex rounded-full border border-[#EBE4E2] overflow-hidden">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move slide earlier" className="w-9 h-9 text-[13px] font-black text-[#52525B] hover:bg-[#F7F4F3] disabled:opacity-30">↑</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === banners.length - 1} aria-label="Move slide later" className="w-9 h-9 border-l border-[#EBE4E2] text-[13px] font-black text-[#52525B] hover:bg-[#F7F4F3] disabled:opacity-30">↓</button>
                  </div>
                  <button type="button" onClick={() => onEdit(b)} className="h-9 px-4 rounded-full bg-[#F7ECEA] text-[#8C4D57] text-[12.5px] font-extrabold hover:bg-[#F0DCD9]">Edit</button>
                  <button type="button" onClick={() => duplicate(i)} className="h-9 px-4 rounded-full border border-[#EBE4E2] text-[#52525B] text-[12.5px] font-bold hover:bg-[#F7F4F3]">Duplicate</button>
                  <span className="flex-1" />
                  {confirmId === b.id ? (
                    <span className="flex items-center gap-2">
                      <span className="text-[12px] font-semibold text-[#71717A]">Delete?</span>
                      <button type="button" onClick={() => remove(b.id)} className="h-9 px-4 rounded-full bg-red-600 text-white text-[12.5px] font-extrabold hover:bg-red-700">Delete</button>
                      <button type="button" onClick={() => setConfirmId(null)} className="h-9 px-3 rounded-full text-[12.5px] font-bold text-[#52525B] hover:bg-[#F7F4F3]">Keep</button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setConfirmId(b.id)} aria-label={`Delete ${b.title}`} className="w-9 h-9 rounded-full text-[#A1A1AA] hover:text-red-600 hover:bg-red-50 flex items-center justify-center">
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></svg>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
          <button type="button" onClick={onAdd} className="min-h-[260px] rounded-[24px] border-2 border-dashed border-[#EBE4E2] bg-[#FBF8F7] flex flex-col items-center justify-center gap-3 text-[#71717A] hover:border-[#A8636D] hover:text-[#8C4D57] hover:bg-[#FBF6F5] transition-colors">
            <span className="w-14 h-14 rounded-2xl bg-white border border-[#EBE4E2] flex items-center justify-center text-[28px] font-light">+</span>
            <span className="text-[14px] font-bold">Add a new slide</span>
            <span className="text-[12px] font-semibold">Landscape 1600 × 500 px works best</span>
          </button>
        </div>
      </section>
    </div>
  );
}
