'use client';

import { useState } from 'react';
import {
  productReviewsStore, siteReviewsStore, productsStore, useStore,
  type ProductReview, type SiteReview, type ReviewStatus,
} from './demo-data';

// Admin → Product Reviews and Site Reviews. Shoppers' reviews arrive as Pending;
// Approve shows them on the website, Unpublish hides them again, Delete removes them.

type Kind = 'product' | 'site';
type Filter = 'Pending' | 'Approved' | 'All';
type AnyReview = (ProductReview | SiteReview) & { title?: string; productId?: string };

const STAR_FILTERS = [0, 5, 4, 3, 2, 1];

function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5 stars`} className="text-[15px] tracking-[0.1em] leading-none">
      <span className="text-[#F5B000]">{'★'.repeat(rating)}</span>
      <span className="text-[#D6D3D1]">{'★'.repeat(5 - rating)}</span>
    </span>
  );
}

const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function ReviewsManager({ kind }: { kind: Kind }) {
  const store = kind === 'product' ? productReviewsStore : siteReviewsStore;
  const reviews = useStore(store as typeof productReviewsStore) as AnyReview[];
  const products = useStore(productsStore);
  const [filter, setFilter] = useState<Filter>('Pending');
  const [stars, setStars] = useState(0);
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [flash, setFlash] = useState('');

  const save = (next: AnyReview[]) => (store as typeof productReviewsStore).set(next as ProductReview[]);
  const say = (message: string) => { setFlash(message); window.setTimeout(() => setFlash(''), 2600); };
  const setStatus = (id: string, status: ReviewStatus) => {
    save(reviews.map((r) => (r.id === id ? { ...r, status } : r)));
    say(status === 'Approved' ? 'Review approved. It now shows on the website.' : 'Review unpublished. It is hidden from the website.');
  };
  const remove = (id: string) => {
    save(reviews.filter((r) => r.id !== id));
    setConfirmDelete(null);
    say('Review deleted.');
  };
  const approveAll = () => {
    const count = reviews.filter((r) => r.status === 'Pending').length;
    save(reviews.map((r) => ({ ...r, status: 'Approved' as ReviewStatus })));
    say(`${count} review${count === 1 ? '' : 's'} approved.`);
  };

  const productOf = (id?: string) => products.find((p) => p.id === id);
  const pending = reviews.filter((r) => r.status === 'Pending');
  const approved = reviews.filter((r) => r.status === 'Approved');
  const avg = approved.length ? approved.reduce((s, r) => s + r.rating, 0) / approved.length : 0;
  const q = query.trim().toLowerCase();
  const shown = reviews
    .filter((r) => filter === 'All' || r.status === filter)
    .filter((r) => !stars || r.rating === stars)
    .filter((r) => !q || [r.name, r.email, r.city, r.text, r.title ?? '', productOf(r.productId)?.name ?? ''].join(' ').toLowerCase().includes(q))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const noun = kind === 'product' ? 'product review' : 'site review';
  const where = kind === 'product' ? 'on the product page' : 'on the home page and the Customer reviews page';

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Waiting for approval', value: pending.length, tone: 'bg-amber-50 text-amber-600', icon: <path d="M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z" /> },
          { label: 'Live on website', value: approved.length, tone: 'bg-emerald-50 text-emerald-600', icon: <path d="M20 6 9 17l-5-5" /> },
          { label: 'Average rating', value: avg ? avg.toFixed(1) : '–', tone: 'bg-[#FFF0EB] text-[#FF6B4A]', icon: <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" /> },
          { label: 'Total received', value: reviews.length, tone: 'bg-[#18181B] text-white', icon: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /> },
        ].map((card) => (
          <div key={card.label} className="bg-white border border-[#E7E5E4] rounded-[24px] p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#71717A]">{card.label}</p>
              <span className={`p-2 rounded-xl ${card.tone}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{card.icon}</svg>
              </span>
            </div>
            <p className="mt-2 text-3xl font-black tracking-tight text-[#18181B]">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-[#E7E5E4] rounded-[24px] p-4 shadow-sm flex flex-col xl:flex-row xl:items-center gap-3">
        <div className="flex p-1 rounded-full bg-[#F5F5F3] self-start">
          {(['Pending', 'Approved', 'All'] as Filter[]).map((f) => {
            const count = f === 'Pending' ? pending.length : f === 'Approved' ? approved.length : reviews.length;
            return (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-[13px] font-bold transition-all ${filter === f ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#71717A] hover:text-[#18181B]'}`}>
                {f === 'Approved' ? 'Live' : f} <span className={`ml-1 text-[11px] px-1.5 py-0.5 rounded-full ${filter === f && f === 'Pending' && count ? 'bg-[#FF6B4A] text-white' : 'bg-[#E7E5E4] text-[#52525B]'}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STAR_FILTERS.map((n) => (
            <button key={n} onClick={() => setStars(n)} className={`px-3 py-1.5 rounded-full text-[12.5px] font-bold border transition-all ${stars === n ? 'bg-[#18181B] text-white border-[#18181B]' : 'bg-white text-[#52525B] border-[#E7E5E4] hover:border-[#FF6B4A]'}`}>
              {n ? `${n} ★` : 'All stars'}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={kind === 'product' ? 'Search name, product or text…' : 'Search name, city or text…'}
          className="flex-1 min-w-[200px] px-4 py-2.5 bg-[#F5F5F3] border border-[#E7E5E4] rounded-full text-[13px] font-semibold outline-none focus:bg-white focus:border-[#FF6B4A]"
        />
        {pending.length > 1 && (
          <button onClick={approveAll} className="px-4 py-2.5 bg-gradient-to-r from-[#FF6B4A] to-[#FF9466] text-white rounded-full text-[13px] font-extrabold shadow-sm whitespace-nowrap">
            Approve all {pending.length}
          </button>
        )}
      </div>

      {flash && <p role="status" className="rk-rise px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-[13px] font-bold">{flash}</p>}

      {/* List */}
      {shown.length === 0 ? (
        <div className="bg-white border border-dashed border-[#D6D3D1] rounded-[24px] p-12 text-center">
          <p className="text-[16px] font-bold text-[#18181B]">{filter === 'Pending' ? 'You’re all caught up' : `No ${noun}s here`}</p>
          <p className="mt-1 text-[13px] text-[#71717A]">{filter === 'Pending' ? `New ${noun}s from shoppers will wait here for your approval.` : 'Try another filter or search.'}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {shown.map((r) => {
            const product = productOf(r.productId);
            const isPending = r.status === 'Pending';
            return (
              <article key={r.id} className={`rk-rise bg-white border rounded-[24px] p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row gap-5 ${isPending ? 'border-amber-200' : 'border-[#E7E5E4]'}`}>
                {kind === 'product' && (
                  <a href={product ? `/adminpanel/store#/product/${product.id}` : undefined} target="_blank" rel="noopener" className="flex lg:flex-col items-center lg:items-start gap-3 lg:w-[150px] shrink-0 group">
                    {product?.image
                      ? <img src={product.image} alt="" className="w-14 h-14 lg:w-full lg:h-[110px] rounded-2xl object-cover bg-[#F5F5F3]" />
                      : <span className="w-14 h-14 rounded-2xl bg-[#F5F5F3]" />}
                    <span className="text-[12.5px] font-bold text-[#18181B] leading-snug group-hover:text-[#FF6B4A]">{product?.name ?? 'Deleted product'}</span>
                  </a>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <Stars rating={r.rating} />
                    <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider ${isPending ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>{isPending ? 'Waiting for approval' : 'Live on website'}</span>
                    <span className="text-[12px] text-[#8B8B94] font-semibold">{ago(r.createdAt)}</span>
                  </div>
                  {r.title && <h3 className="mt-3 text-[16px] font-extrabold text-[#18181B]">{r.title}</h3>}
                  <p className={`${r.title ? 'mt-1' : 'mt-3'} text-[14.5px] leading-relaxed text-[#3F3F46]`}>{r.text}</p>
                  <p className="mt-3 text-[12.5px] text-[#71717A] font-semibold">
                    <span className="text-[#18181B]">{r.name}</span>{r.city && ` · ${r.city}`} · <a href={`mailto:${r.email}`} className="hover:text-[#FF6B4A]">{r.email}</a>
                  </p>
                </div>
                <div className="flex lg:flex-col gap-2 lg:w-[150px] shrink-0">
                  {isPending ? (
                    <button onClick={() => setStatus(r.id, 'Approved')} className="flex-1 lg:flex-none px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FF6B4A] to-[#FF9466] text-white text-[13px] font-extrabold shadow-sm">Approve</button>
                  ) : (
                    <button onClick={() => setStatus(r.id, 'Pending')} className="flex-1 lg:flex-none px-4 py-2.5 rounded-full border border-[#E7E5E4] bg-white text-[#18181B] text-[13px] font-bold hover:border-[#FF6B4A]">Unpublish</button>
                  )}
                  {confirmDelete === r.id ? (
                    <div className="flex-1 lg:flex-none flex gap-2">
                      <button onClick={() => remove(r.id)} className="flex-1 px-3 py-2.5 rounded-full bg-red-500 text-white text-[12.5px] font-extrabold">Delete</button>
                      <button onClick={() => setConfirmDelete(null)} className="flex-1 px-3 py-2.5 rounded-full bg-[#F5F5F3] text-[#52525B] text-[12.5px] font-bold">Keep</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmDelete(r.id)} className="flex-1 lg:flex-none px-4 py-2.5 rounded-full border border-red-100 bg-red-50 text-red-600 text-[13px] font-bold hover:bg-red-100">Delete</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-[12.5px] text-[#8B8B94] font-semibold">Approved {noun}s appear {where}. Shoppers’ email addresses are never shown on the site.</p>
    </div>
  );
}
