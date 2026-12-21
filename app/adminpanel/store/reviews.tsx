'use client';

import { useState, type FormEvent } from 'react';
import {
  productReviewsStore, siteReviewsStore, newReviewId,
  type Product, type ProductReview, type SiteReview,
} from '../demo-data';
import { T, Icon, Button, SectionHeading, PageTitle, Reveal, useStore, useAccount, formatDate } from './store-kit';

// Shoppers write reviews here. Nothing shows on the site until the admin approves it
// under Admin → Product Reviews / Site Reviews.

// =============================================================================
// Pieces
// =============================================================================

function StarRow({ rating, size = 15 }: { rating: number; size?: number }) {
  return (
    <span aria-label={`${rating} out of 5 stars`} className="inline-flex tracking-[0.12em] leading-none" style={{ fontSize: size }}>
      <span className="text-[#F5B000]">{'★'.repeat(rating)}</span>
      <span className="text-[#D6D3D1]">{'★'.repeat(5 - rating)}</span>
    </span>
  );
}

const STAR_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Your rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className={`text-[30px] leading-none transition-transform duration-150 hover:scale-125 ${n <= shown ? 'text-[#F5B000]' : 'text-[#D6D3D1]'}`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="text-[13px] font-semibold text-[#52525B] min-w-[80px]">{STAR_WORDS[shown] || 'Tap to rate'}</span>
    </div>
  );
}

const inputClass = 'w-full h-[52px] px-4 rounded-[16px] border border-[#E7E5E4] bg-[var(--st-page)] text-[15px] font-medium text-[var(--st-ink)] outline-none transition-all placeholder:text-[#A1A1AA] focus:bg-white focus:border-[var(--st-accent)] focus:ring-4 focus:ring-[var(--st-accent)]/10';
const labelClass = 'block text-[12.5px] font-bold text-[#3F3F46] mb-2';

/** Name, email, city, stars and text: shared by both review forms. */
function useReviewForm() {
  const account = useAccount();
  const [name, setName] = useState(account?.name ?? '');
  const [email, setEmail] = useState(account?.email ?? '');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [problem, setProblem] = useState('');
  const check = () => {
    if (!rating) return 'Choose a star rating.';
    if (!name.trim()) return 'Add your name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Add a valid email. It is never shown on the site.';
    if (text.trim().length < 10) return 'Write at least a sentence about your experience.';
    return '';
  };
  const clear = () => { setRating(0); setTitle(''); setText(''); setProblem(''); };
  return { name, setName, email, setEmail, city, setCity, rating, setRating, title, setTitle, text, setText, problem, setProblem, check, clear };
}

function ThankYou({ onAnother }: { onAnother: () => void }) {
  return (
    <div className="rise rounded-[24px] border border-[var(--st-accent-line)] bg-[var(--st-accent-soft)] p-7 text-center">
      <span className="mx-auto w-12 h-12 rounded-full bg-[var(--st-accent)] text-white flex items-center justify-center"><Icon name="check" size={22} stroke={2} /></span>
      <h3 className="mt-4 text-[19px] font-bold text-[var(--st-ink)]">Thank you for your review</h3>
      <p className="mt-2 text-[14.5px] text-[#52525B] max-w-sm mx-auto">Our team checks every review before it goes live. Yours will appear here once it’s approved.</p>
      <button type="button" onClick={onAnother} className="mt-5 text-[13.5px] font-bold text-[var(--st-accent)] hover:underline">Write another review</button>
    </div>
  );
}

function ReviewCard({ name, city, rating, title, text, date }: { name: string; city: string; rating: number; title?: string; text: string; date: string }) {
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <figure className="h-full flex flex-col rounded-[24px] bg-white border border-[#E7E5E4] p-6 transition-transform duration-500 hover:-translate-y-1">
      <div className="flex items-center justify-between gap-3">
        <StarRow rating={rating} />
        <span className="text-[12px] text-[#8B8B94]">{formatDate(date)}</span>
      </div>
      {title && <p className="mt-4 text-[16px] font-bold text-[var(--st-ink)]">{title}</p>}
      <blockquote className={`${title ? 'mt-1.5' : 'mt-4'} flex-1 text-[15px] leading-relaxed text-[#3F3F46]`}>“{text}”</blockquote>
      <figcaption className="mt-5 pt-4 border-t border-[#E7E5E4] flex items-center gap-3">
        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--st-accent)] to-[var(--st-accent-2)] text-white text-[12px] font-bold flex items-center justify-center">{initials}</span>
        <span className="text-[13.5px] font-semibold text-[var(--st-ink)]">{name}{city && <span className="font-normal text-[#8B8B94]"> · {city}</span>}</span>
        <span className="ml-auto inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0F8A5F]"><Icon name="check" size={13} stroke={2} />Verified</span>
      </figcaption>
    </figure>
  );
}

function RatingSummary({ reviews }: { reviews: { rating: number }[] }) {
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  return (
    <div className="rounded-[24px] bg-white border border-[#E7E5E4] p-6">
      <p className="text-[44px] font-bold leading-none tracking-[-0.03em] text-[var(--st-ink)]">{avg.toFixed(1)}</p>
      <div className="mt-2"><StarRow rating={Math.round(avg)} size={17} /></div>
      <p className="mt-1 text-[13px] text-[#71717A]">{reviews.length} approved review{reviews.length === 1 ? '' : 's'}</p>
      <div className="mt-5 space-y-1.5">
        {[5, 4, 3, 2, 1].map((n) => {
          const count = reviews.filter((r) => r.rating === n).length;
          return (
            <div key={n} className="flex items-center gap-2.5 text-[12px] text-[#52525B]">
              <span className="w-3">{n}</span>
              <span className="flex-1 h-1.5 rounded-full bg-[#F0EFED] overflow-hidden">
                <span className="block h-full rounded-full bg-[#F5B000]" style={{ width: `${(count / reviews.length) * 100}%` }} />
              </span>
              <span className="w-5 text-right">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =============================================================================
// Product page: approved reviews + "Write a review"
// =============================================================================

export function ProductReviews({ product }: { product: Product }) {
  const all = useStore(productReviewsStore);
  const approved = all.filter((r) => r.productId === product.id && r.status === 'Approved').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const form = useReviewForm();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = form.check();
    if (problem) { form.setProblem(problem); return; }
    const review: ProductReview = {
      id: newReviewId('pr'), productId: product.id, name: form.name.trim(), email: form.email.trim(), city: form.city.trim(),
      rating: form.rating, title: form.title.trim(), text: form.text.trim(), status: 'Pending', createdAt: new Date().toISOString(),
    };
    productReviewsStore.set([review, ...productReviewsStore.get()]);
    form.clear();
    setSent(true);
  };

  return (
    <section id="reviews" className="pt-12 sm:pt-16">
      <SectionHeading eyebrow="Customer reviews" title={<>What buyers <em>are saying</em></>} />
      <div className="grid lg:grid-cols-[300px_1fr] gap-5 items-start">
        <div className="space-y-4 lg:sticky lg:top-28">
          {approved.length > 0 ? <RatingSummary reviews={approved} /> : (
            <div className="rounded-[24px] bg-white border border-[#E7E5E4] p-6">
              <p className="text-[16px] font-bold text-[var(--st-ink)]">No reviews yet</p>
              <p className="mt-1 text-[13.5px] text-[#71717A]">Be the first to share how this piece feels.</p>
            </div>
          )}
          {!open && !sent && <Button variant="accent" onClick={() => setOpen(true)} className="w-full">Write a review</Button>}
        </div>

        <div className="space-y-5">
          {sent && <ThankYou onAnother={() => { setSent(false); setOpen(true); }} />}
          {open && !sent && (
            <form onSubmit={submit} noValidate className="rise rounded-[24px] bg-white border border-[#E7E5E4] p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[19px] font-bold text-[var(--st-ink)]">Review {product.name}</h3>
                  <p className="mt-1 text-[13px] text-[#71717A]">Reviews are checked by our team before they appear.</p>
                </div>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-[#F0EFED] flex items-center justify-center text-[#71717A]"><Icon name="close" size={16} /></button>
              </div>
              <StarPicker value={form.rating} onChange={(n) => { form.setRating(n); form.setProblem(''); }} />
              <div className="grid sm:grid-cols-2 gap-4">
                <label><span className={labelClass}>Your name</span><input className={inputClass} value={form.name} onChange={(e) => form.setName(e.target.value)} autoComplete="name" /></label>
                <label><span className={labelClass}>Email (not shown)</span><input className={inputClass} type="email" value={form.email} onChange={(e) => form.setEmail(e.target.value)} autoComplete="email" /></label>
                <label><span className={labelClass}>City (optional)</span><input className={inputClass} value={form.city} onChange={(e) => form.setCity(e.target.value)} autoComplete="address-level2" /></label>
                <label><span className={labelClass}>Headline (optional)</span><input className={inputClass} value={form.title} onChange={(e) => form.setTitle(e.target.value)} maxLength={80} placeholder="Sum it up in a few words" /></label>
              </div>
              <label className="block">
                <span className={labelClass}>Your review</span>
                <textarea value={form.text} onChange={(e) => { form.setText(e.target.value); form.setProblem(''); }} rows={4} maxLength={800} placeholder="How does it look and feel? How was the fit and finish?" className={`${inputClass} h-auto py-3 resize-y`} />
              </label>
              {form.problem && <p role="alert" className="text-[13px] font-semibold text-[#D23B3B]">{form.problem}</p>}
              <div className="flex flex-wrap gap-3">
                <Button type="submit" variant="accent">Submit review</Button>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              </div>
            </form>
          )}
          {approved.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {approved.map((r, i) => (
                <Reveal key={r.id} delay={Math.min(i, 3) * 80}>
                  <ReviewCard name={r.name} city={r.city} rating={r.rating} title={r.title} text={r.text} date={r.createdAt} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// =============================================================================
// Site reviews: the home pages' testimonials, and a page to read and write them
// =============================================================================

/** Approved site reviews, newest first, in the shape the home page sections draw. */
export function useHomeReviews(limit = 3) {
  const all = useStore(siteReviewsStore);
  return all
    .filter((r) => r.status === 'Approved')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
    .map((r) => ({ id: r.id, name: r.name, city: r.city, rating: r.rating, text: r.text, productId: '' }));
}

export function SiteReviewsPage() {
  const all = useStore(siteReviewsStore);
  const approved = all.filter((r) => r.status === 'Approved').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const form = useReviewForm();
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = form.check();
    if (problem) { form.setProblem(problem); return; }
    const review: SiteReview = {
      id: newReviewId('sr'), name: form.name.trim(), email: form.email.trim(), city: form.city.trim(),
      rating: form.rating, text: form.text.trim(), status: 'Pending', createdAt: new Date().toISOString(),
    };
    siteReviewsStore.set([review, ...siteReviewsStore.get()]);
    form.clear();
    setSent(true);
  };

  return (
    <div className={T.shell}>
      <PageTitle eyebrow="Customer reviews" title={<>Kind words from <em>our customers</em></>} text="Real reviews of shopping with us: delivery, packaging, service and returns. Share yours below." />
      <div className="grid lg:grid-cols-[1fr_400px] gap-6 lg:gap-8 items-start pb-16">
        <div className="space-y-5">
          {approved.length > 0 && <RatingSummaryWide reviews={approved} />}
          {approved.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {approved.map((r, i) => (
                <Reveal key={r.id} delay={Math.min(i, 3) * 80}>
                  <ReviewCard name={r.name} city={r.city} rating={r.rating} text={r.text} date={r.createdAt} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="rounded-[24px] bg-white border border-[#E7E5E4] p-8 text-center text-[15px] text-[#71717A]">No reviews yet. Be the first to share your experience.</p>
          )}
        </div>

        <div className="lg:sticky lg:top-28">
          {sent ? <ThankYou onAnother={() => setSent(false)} /> : (
            <form onSubmit={submit} noValidate className="rounded-[24px] bg-white border border-[#E7E5E4] p-6 sm:p-7 space-y-5 shadow-[0_30px_60px_-45px_rgba(24,24,27,0.45)]">
              <div>
                <h2 className="text-[21px] font-bold tracking-[-0.02em] text-[var(--st-ink)]">Review our store</h2>
                <p className="mt-1 text-[13px] text-[#71717A]">Tell us about ordering, delivery and service. Reviews go live after a quick check.</p>
              </div>
              <StarPicker value={form.rating} onChange={(n) => { form.setRating(n); form.setProblem(''); }} />
              <label className="block"><span className={labelClass}>Your name</span><input className={inputClass} value={form.name} onChange={(e) => form.setName(e.target.value)} autoComplete="name" /></label>
              <label className="block"><span className={labelClass}>Email (not shown)</span><input className={inputClass} type="email" value={form.email} onChange={(e) => form.setEmail(e.target.value)} autoComplete="email" /></label>
              <label className="block"><span className={labelClass}>City (optional)</span><input className={inputClass} value={form.city} onChange={(e) => form.setCity(e.target.value)} autoComplete="address-level2" /></label>
              <label className="block">
                <span className={labelClass}>Your experience</span>
                <textarea value={form.text} onChange={(e) => { form.setText(e.target.value); form.setProblem(''); }} rows={4} maxLength={800} placeholder="How was ordering, delivery and our service?" className={`${inputClass} h-auto py-3 resize-y`} />
              </label>
              {form.problem && <p role="alert" className="text-[13px] font-semibold text-[#D23B3B]">{form.problem}</p>}
              <Button type="submit" variant="accent" className="w-full">Submit review</Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function RatingSummaryWide({ reviews }: { reviews: { rating: number }[] }) {
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[24px] bg-white border border-[#E7E5E4] px-6 py-5">
      <p className="text-[40px] font-bold leading-none tracking-[-0.03em] text-[var(--st-ink)]">{avg.toFixed(1)}</p>
      <div>
        <StarRow rating={Math.round(avg)} size={18} />
        <p className="mt-1 text-[13px] text-[#71717A]">Average from {reviews.length} approved review{reviews.length === 1 ? '' : 's'}</p>
      </div>
    </div>
  );
}
