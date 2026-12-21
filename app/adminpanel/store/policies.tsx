'use client';

import { POLICY_PAGES, useStoreDetails, type StorePolicies } from '../demo-data';
import { T, Icon, Button } from './store-kit';

const ICONS: Record<keyof StorePolicies, string> = { returns: 'refresh', privacy: 'lock', terms: 'shield' };

/** Return policy, Privacy policy and Terms & conditions: the points the admin keeps in Store Details. */
export function PolicyPage({ kind }: { kind: keyof StorePolicies }) {
  const storeInfo = useStoreDetails();
  const page = POLICY_PAGES.find((p) => p.key === kind)!;
  const points = storeInfo.policies[kind].filter((p) => p.trim());

  return (
    <div className={`${T.shell} pt-8 sm:pt-12`}>
      <header className="relative overflow-hidden rounded-[32px] bg-[var(--st-ink)] text-white px-6 sm:px-12 py-12 sm:py-16 on-dark">
        <span aria-hidden="true" className="absolute -right-24 -top-24 w-[360px] h-[360px] rounded-full bg-[var(--st-accent)]/30 blur-[90px]" />
        <span aria-hidden="true" className="absolute -left-20 -bottom-32 w-[300px] h-[300px] rounded-full bg-[var(--st-accent-2)]/20 blur-[90px]" />
        <div className="relative max-w-3xl">
          <span className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[var(--st-accent-light)]"><Icon name={ICONS[kind]} size={26} /></span>
          <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.24em] text-[var(--st-accent-light)]">{storeInfo.name}</p>
          <h1 className="font-display mt-3 text-[40px] sm:text-[60px] leading-[1.02]">{page.title}</h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-white/75">{page.intro}</p>
        </div>
      </header>

      <div className="mt-8 sm:mt-10 grid lg:grid-cols-[260px_1fr] gap-8 lg:gap-12 items-start">
        <nav aria-label="Policies" className="lg:sticky lg:top-28 flex lg:flex-col gap-2 overflow-x-auto">
          {POLICY_PAGES.map((p) => (
            <a key={p.key} href={`#/${p.route}`} aria-current={p.key === kind ? 'page' : undefined} className={`shrink-0 flex items-center gap-3 h-12 px-4 rounded-2xl text-[14px] font-semibold transition-colors ${p.key === kind ? 'bg-[var(--st-ink)] text-white' : 'bg-white border border-[#E7E5E4] text-[var(--st-ink)] hover:border-[var(--st-accent)]'}`}>
              <Icon name={ICONS[p.key]} size={17} />{p.title}
            </a>
          ))}
        </nav>

        <div>
          {points.length ? (
            <ol className="space-y-3">
              {points.map((point, i) => (
                <li key={i} className="flex gap-4 sm:gap-5 rounded-[22px] bg-white border border-[#E7E5E4] p-5 sm:p-6 transition-shadow hover:shadow-[0_20px_40px_-28px_rgba(24,24,27,0.45)]">
                  <span className="w-9 h-9 shrink-0 rounded-full bg-[var(--st-accent-soft)] text-[var(--st-accent-dark)] text-[14px] font-bold flex items-center justify-center tabular-nums">{i + 1}</span>
                  <p className="pt-1.5 text-[15.5px] sm:text-[16px] leading-relaxed text-[#3F3F46]">{point}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="rounded-[22px] border border-dashed border-[#D6D3D1] p-10 text-center text-[15px] text-[#71717A]">This policy has not been written yet.</p>
          )}

          <div className="mt-8 rounded-[22px] bg-[var(--st-accent-soft)] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[16px] font-semibold text-[var(--st-ink)]">Still have a question?</p>
              <p className="mt-1 text-[14px] text-[#52525B]">Our team is happy to help{storeInfo.hours ? `, ${storeInfo.hours}` : ''}.</p>
            </div>
            <Button href="#/contact" variant="ink">Contact us <Icon name="arrow" size={16} /></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
