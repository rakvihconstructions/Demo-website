'use client';

import { useRef, useState, type ReactNode } from 'react';
import { storeDetailsStore, useStoreDetails, DEFAULT_STORE_DETAILS, DEFAULT_POLICIES, POLICY_PAGES, type StoreDetails, type StorePolicies } from './demo-data';

const MAX_LOGO_FILE = 2 * 1024 * 1024;

/** Shrinks a raster logo to at most 600×240 so it fits comfortably in browser storage. SVGs are kept as they are. */
function readLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('This file could not be read.'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (file.type === 'image/svg+xml') return resolve(dataUrl);
      const img = new Image();
      img.onerror = () => reject(new Error('This file is not an image we can read.'));
      img.onload = () => {
        const scale = Math.min(1, 600 / img.width, 240 / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

const URL_RE = /^https?:\/\/\S+$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function problemsIn(d: StoreDetails) {
  const problems: Partial<Record<string, string>> = {};
  if (!d.name.trim()) problems.name = 'Enter the store name.';
  if (d.email.trim() && !EMAIL_RE.test(d.email.trim())) problems.email = 'Enter a valid email address.';
  if (d.phone.trim() && !/^[\d+\s()-]{6,}$/.test(d.phone.trim())) problems.phone = 'Use digits, spaces, + and - only.';
  if (d.whatsapp.trim() && d.whatsapp.replace(/\D/g, '').length < 8) problems.whatsapp = 'Enter the full number with country code.';
  (Object.keys(d.social) as (keyof StoreDetails['social'])[]).forEach((key) => {
    if (d.social[key].trim() && !URL_RE.test(d.social[key].trim())) problems[key] = 'Start the link with https://';
  });
  if (d.logoUrl && !d.logoUrl.startsWith('data:image/') && !URL_RE.test(d.logoUrl)) problems.logoUrl = 'Paste an image link starting with https://';
  return problems;
}

const input = 'w-full px-4 py-3 bg-[#F7F4F3] border border-[#EBE4E2] rounded-xl text-[14px] font-semibold text-[#111012] outline-none focus:bg-white focus:border-[#A8636D] focus:ring-4 focus:ring-[#A8636D]/10 transition-all';
const label = 'block text-[11.5px] font-extrabold uppercase tracking-wider text-[#71717A] mb-1.5';

function Field({ id, title, hint, error, children }: { id: string; title: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={label}>{title}</label>
      {children}
      {error ? <p className="mt-1.5 text-[12px] font-semibold text-red-600">{error}</p> : hint && <p className="mt-1.5 text-[12px] text-[#71717A]">{hint}</p>}
    </div>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="bg-white border border-[#EBE4E2] rounded-[24px] shadow-sm p-5 sm:p-7">
      <h2 className="text-lg font-bold tracking-tight text-[#111012]">{title}</h2>
      <p className="mt-0.5 text-[13px] text-[#71717A]">{text}</p>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

/** How the logo and name will look, using the default theme's mark when no logo is uploaded. */
function LogoPreview({ d, dark }: { d: StoreDetails; dark: boolean }) {
  const [first = '', ...rest] = d.name.trim().split(/\s+/);
  const text = dark ? 'text-white' : 'text-[#111012]';
  return (
    <span className="flex items-center gap-3 min-w-0">
      {d.logoUrl ? (
        <span className={`shrink-0 inline-flex items-center ${dark ? 'bg-white/95 rounded-xl px-2 py-1.5' : ''}`}>
          <img src={d.logoUrl} alt="" className="h-9 w-auto max-w-[140px] object-contain" />
        </span>
      ) : (
        <span className="shrink-0 w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#A8636D] to-[#111012] flex items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="M6 4h6a8 8 0 0 1 0 16H6z" fill="none" stroke="white" strokeWidth="2.6" strokeLinejoin="round" /><circle cx="12" cy="12" r="2.4" fill="#D4D4D8" /></svg>
        </span>
      )}
      {(!d.logoUrl || d.showNameWithLogo) && (
        <span className={`flex flex-col leading-none min-w-0 ${text}`}>
          <span className="text-[19px] font-extrabold tracking-[-0.04em] truncate">{first || 'Store'}</span>
          {rest.length > 0 && <span className={`text-[9.5px] font-semibold uppercase tracking-[0.3em] mt-1 truncate ${dark ? 'text-white/60' : 'text-[#8B8B94]'}`}>{rest.join(' ')}</span>}
        </span>
      )}
    </span>
  );
}

/** A numbered list of policy points: edit in place, reorder, remove, add. Enter adds a point below. */
function PolicyPoints({ points, onChange }: { points: string[]; onChange: (points: string[]) => void }) {
  const list = useRef<HTMLOListElement>(null);
  const focusAt = (i: number) => requestAnimationFrame(() => list.current?.querySelectorAll('textarea')[i]?.focus());
  const update = (i: number, text: string) => onChange(points.map((p, j) => (j === i ? text : p)));
  const insert = (i: number) => { onChange([...points.slice(0, i), '', ...points.slice(i)]); focusAt(i); };
  const remove = (i: number) => { onChange(points.filter((_, j) => j !== i)); focusAt(Math.max(0, i - 1)); };
  const move = (i: number, by: number) => {
    const next = [...points];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const iconBtn = 'w-8 h-8 rounded-lg flex items-center justify-center text-[#71717A] hover:bg-white hover:text-[#111012] disabled:opacity-25 disabled:hover:bg-transparent transition-colors';
  return (
    <div>
      <ol ref={list} className="space-y-2.5">
        {points.map((point, i) => (
          <li key={i} className="group flex items-start gap-3 rounded-2xl bg-[#F7F4F3] border border-[#EBE4E2] p-2.5 pl-3 focus-within:bg-white focus-within:border-[#A8636D] focus-within:ring-4 focus-within:ring-[#A8636D]/10 transition-all">
            <span className="mt-1.5 w-7 h-7 shrink-0 rounded-full bg-gradient-to-br from-[#A8636D] to-[#C98F8A] text-white text-[12px] font-black flex items-center justify-center">{i + 1}</span>
            <textarea
              rows={2}
              value={point}
              onChange={(e) => update(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); insert(i + 1); }
                if (e.key === 'Backspace' && !point && points.length > 1) { e.preventDefault(); remove(i); }
              }}
              placeholder="Write a point…"
              aria-label={`Point ${i + 1}`}
              className="flex-1 min-w-0 bg-transparent outline-none resize-none py-1.5 text-[14px] font-semibold leading-relaxed text-[#111012] placeholder:text-[#A1A1AA]"
            />
            <span className="flex shrink-0 opacity-60 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move point ${i + 1} up`} className={iconBtn}>↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === points.length - 1} aria-label={`Move point ${i + 1} down`} className={iconBtn}>↓</button>
              <button type="button" onClick={() => remove(i)} aria-label={`Delete point ${i + 1}`} className={`${iconBtn} hover:!text-red-600`}>
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></svg>
              </button>
            </span>
          </li>
        ))}
      </ol>
      {points.length === 0 && <p className="rounded-2xl border border-dashed border-[#DDD3D0] p-6 text-center text-[13px] font-semibold text-[#71717A]">No points yet. The page will be hidden from the footer until you add one.</p>}
      <button type="button" onClick={() => insert(points.length)} className="mt-3 inline-flex items-center gap-2 h-10 px-4 rounded-full border border-dashed border-[#A8636D]/60 text-[#8C4D57] text-[13px] font-bold hover:bg-[#F7ECEA] transition-colors">
        <span className="text-[16px] leading-none">+</span> Add point
      </button>
    </div>
  );
}

function PoliciesSection({ policies, onChange }: { policies: StorePolicies; onChange: (p: StorePolicies) => void }) {
  const [tab, setTab] = useState<keyof StorePolicies>('returns');
  const page = POLICY_PAGES.find((p) => p.key === tab)!;
  const points = policies[tab];
  return (
    <section className="bg-white border border-[#EBE4E2] rounded-[24px] shadow-sm p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#111012]">Policies</h2>
          <p className="mt-0.5 text-[13px] text-[#71717A]">Each policy is its own page on the website, linked from the footer. Press Enter to add the next point.</p>
        </div>
        <a href={`/adminpanel/store#/${page.route}`} target="_blank" rel="noreferrer" className="text-[13px] font-bold text-[#A8636D] hover:underline">View page ↗</a>
      </div>
      <div role="tablist" aria-label="Policy" className="mt-5 flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F7F4F3] border border-[#EBE4E2]">
        {POLICY_PAGES.map((p) => (
          <button key={p.key} type="button" role="tab" aria-selected={tab === p.key} onClick={() => setTab(p.key)} className={`flex-1 min-w-[120px] h-10 px-4 rounded-xl text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${tab === p.key ? 'bg-white text-[#111012] shadow-sm' : 'text-[#71717A] hover:text-[#111012]'}`}>
            {p.title}
            <span className={`min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-black flex items-center justify-center ${tab === p.key ? 'bg-[#F7ECEA] text-[#8C4D57]' : 'bg-white text-[#71717A]'}`}>{policies[p.key].filter((x) => x.trim()).length}</span>
          </button>
        ))}
      </div>
      <div className="mt-5" role="tabpanel" aria-label={page.title}>
        <PolicyPoints key={tab} points={points} onChange={(next) => onChange({ ...policies, [tab]: next })} />
        {JSON.stringify(points) !== JSON.stringify(DEFAULT_POLICIES[tab]) && (
          <button type="button" onClick={() => { if (window.confirm(`Put the ${page.title.toLowerCase()} back to the sample points?`)) onChange({ ...policies, [tab]: DEFAULT_POLICIES[tab] }); }} className="mt-3 ml-3 text-[12.5px] font-bold text-[#71717A] hover:text-[#111012]">Reset to sample points</button>
        )}
      </div>
    </section>
  );
}

export function StoreDetailsSettings({ notify }: { notify: (message: string) => void }) {
  const saved = useStoreDetails();
  const [draft, setDraft] = useState<StoreDetails>(saved);
  const [logoError, setLogoError] = useState('');
  const [logoLink, setLogoLink] = useState(saved.logoUrl.startsWith('data:') ? '' : saved.logoUrl);
  const [tried, setTried] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const problems = problemsIn(draft);
  const show = (key: string) => (tried ? problems[key] : undefined);
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = (patch: Partial<StoreDetails>) => setDraft((d) => ({ ...d, ...patch }));
  const setSocial = (key: keyof StoreDetails['social'], value: string) => setDraft((d) => ({ ...d, social: { ...d.social, [key]: value } }));

  const pickLogo = (file: File | undefined) => {
    if (!file) return;
    setLogoError('');
    if (!file.type.startsWith('image/')) return setLogoError('Choose an image file: PNG, JPG, WebP or SVG.');
    if (file.size > MAX_LOGO_FILE) return setLogoError('The logo is larger than 2 MB.');
    readLogo(file).then((url) => { set({ logoUrl: url }); setLogoLink(''); }, (reason: Error) => setLogoError(reason.message));
  };

  const save = () => {
    setTried(true);
    if (Object.keys(problems).length) return notify('Fix the highlighted fields first.');
    const clean: StoreDetails = {
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      whatsapp: draft.whatsapp.trim(),
      policies: { returns: draft.policies.returns.map((x) => x.trim()).filter(Boolean), privacy: draft.policies.privacy.map((x) => x.trim()).filter(Boolean), terms: draft.policies.terms.map((x) => x.trim()).filter(Boolean) },
      social: Object.fromEntries(Object.entries(draft.social).map(([k, v]) => [k, v.trim()])) as StoreDetails['social'],
    };
    try {
      storeDetailsStore.set(clean);
      setDraft(clean);
      notify('Store details saved. The website shows them now.');
    } catch {
      notify('Could not save: the logo may be too large for browser storage.');
    }
  };
  const discard = () => { setDraft(saved); setTried(false); setLogoError(''); };
  const reset = () => {
    if (!window.confirm('Put the name, logo, contact details and footer text back to the defaults?')) return;
    storeDetailsStore.set(DEFAULT_STORE_DETAILS);
    setDraft(DEFAULT_STORE_DETAILS);
    setLogoLink('');
    setTried(false);
    notify('Store details reset to the defaults.');
  };

  const actions = (
    <div className="flex flex-wrap items-center gap-2.5">
      <button type="button" onClick={reset} className="h-11 px-5 rounded-full text-[13px] font-bold text-[#71717A] hover:text-red-600">Reset to defaults</button>
      <button type="button" onClick={discard} disabled={!changed} className="h-11 px-6 rounded-full bg-[#F2EDEB] text-[#111012] text-[13.5px] font-bold hover:bg-[#EBE4E2] disabled:opacity-50">Discard</button>
      <button type="button" onClick={save} disabled={!changed} className="h-11 px-7 rounded-full bg-gradient-to-r from-[#A8636D] to-[#C98F8A] text-white text-[13.5px] font-bold shadow-md disabled:opacity-50 disabled:shadow-none">Save changes</button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#EBE4E2] rounded-[24px] shadow-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#111012]">Logo, contact details &amp; footer</h2>
          <p className="mt-1 text-sm text-[#71717A]">Shown in the website header and footer, the contact page, invoices and shipping labels.{changed && <span className="ml-2 font-bold text-amber-600">Unsaved changes</span>}</p>
        </div>
        {actions}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          <Section title="Logo & store name" text="Upload a logo, or keep the built-in mark. Transparent PNG or SVG looks best.">
            <Field id="sd-name" title="Store name" hint="The first word is shown large, the rest small beneath it." error={show('name')}>
              <input id="sd-name" value={draft.name} onChange={(e) => set({ name: e.target.value })} className={input} />
            </Field>
            <div>
              <p className={label}>Logo</p>
              <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                <div className="w-full sm:w-56 h-28 shrink-0 rounded-2xl border-2 border-dashed border-[#DDD3D0] bg-[repeating-conic-gradient(#F3F6FA_0%_25%,#FFFFFF_0%_50%)] bg-[length:16px_16px] flex items-center justify-center p-3">
                  {draft.logoUrl ? <img src={draft.logoUrl} alt="Logo preview" className="max-h-full max-w-full object-contain" /> : <span className="text-[12.5px] font-semibold text-[#8B8B94]">Built-in mark</span>}
                </div>
                <div className="space-y-2.5 min-w-0 flex-1">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => fileInput.current?.click()} className="h-10 px-5 rounded-full bg-[#A8636D] text-white text-[13px] font-bold hover:bg-[#8C4D57]">{draft.logoUrl ? 'Replace logo' : 'Upload logo'}</button>
                    {draft.logoUrl && <button type="button" onClick={() => { set({ logoUrl: '' }); setLogoLink(''); }} className="h-10 px-5 rounded-full border border-[#EBE4E2] text-[13px] font-bold text-red-600 hover:bg-red-50">Remove</button>}
                    <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => { pickLogo(e.target.files?.[0]); e.target.value = ''; }} />
                  </div>
                  <div className="flex gap-2">
                    <input value={logoLink} onChange={(e) => setLogoLink(e.target.value)} placeholder="…or paste an image link (https://…)" aria-label="Logo image link" className={`${input} py-2.5`} />
                    <button type="button" onClick={() => set({ logoUrl: logoLink.trim() })} disabled={!logoLink.trim()} className="shrink-0 h-[42px] px-4 rounded-xl border border-[#EBE4E2] text-[13px] font-bold text-[#A8636D] hover:bg-[#F7ECEA] disabled:opacity-50">Use link</button>
                  </div>
                  {(logoError || show('logoUrl')) && <p className="text-[12px] font-semibold text-red-600">{logoError || show('logoUrl')}</p>}
                  <p className="text-[12px] text-[#71717A]">PNG, JPG, WebP or SVG, up to 2 MB. Large images are scaled down automatically.</p>
                </div>
              </div>
            </div>
            <label className={`flex items-center justify-between gap-4 rounded-2xl border border-[#EBE4E2] px-4 py-3 ${draft.logoUrl ? 'cursor-pointer' : 'opacity-50'}`}>
              <span><span className="block text-[14px] font-bold text-[#111012]">Show the store name next to the logo</span><span className="block text-[12px] text-[#71717A]">Turn off if your logo already includes the name.</span></span>
              <input type="checkbox" disabled={!draft.logoUrl} checked={draft.showNameWithLogo} onChange={(e) => set({ showNameWithLogo: e.target.checked })} className="w-5 h-5 accent-[#A8636D]" />
            </label>
          </Section>

          <Section title="Contact details" text="Shown in the footer and on the contact page; the address and phone also print on invoices.">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="sd-phone" title="Phone" error={show('phone')}>
                <input id="sd-phone" type="tel" value={draft.phone} onChange={(e) => set({ phone: e.target.value })} className={input} />
              </Field>
              <Field id="sd-email" title="Email" error={show('email')}>
                <input id="sd-email" type="email" value={draft.email} onChange={(e) => set({ email: e.target.value })} className={input} />
              </Field>
              <Field id="sd-whatsapp" title="WhatsApp number" hint="With country code. Leave empty to hide the WhatsApp button." error={show('whatsapp')}>
                <input id="sd-whatsapp" type="tel" value={draft.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} className={input} />
              </Field>
              <Field id="sd-hours" title="Opening hours">
                <input id="sd-hours" value={draft.hours} onChange={(e) => set({ hours: e.target.value })} placeholder="Mon–Sun, 9am–9pm" className={input} />
              </Field>
            </div>
            <Field id="sd-address" title="Address">
              <textarea id="sd-address" rows={2} value={draft.address} onChange={(e) => set({ address: e.target.value })} className={`${input} resize-none`} />
            </Field>
          </Section>

          <Section title="Footer text" text="The words in the website footer. Leave a field empty to hide it.">
            <Field id="sd-tagline" title="Footer headline" hint="The large line under the logo.">
              <input id="sd-tagline" value={draft.tagline} onChange={(e) => set({ tagline: e.target.value })} className={input} />
            </Field>
            <Field id="sd-about" title="Footer description" hint={`${draft.footerAbout.length}/300`}>
              <textarea id="sd-about" rows={3} maxLength={300} value={draft.footerAbout} onChange={(e) => set({ footerAbout: e.target.value })} className={`${input} resize-none`} />
            </Field>
            <Field id="sd-note" title="Bottom line" hint={`Shown after “© ${new Date().getFullYear()} ${draft.name.trim() || 'Store'}.”`}>
              <input id="sd-note" value={draft.footerNote} onChange={(e) => set({ footerNote: e.target.value })} className={input} />
            </Field>
          </Section>

          <Section title="Social links" text="Each filled link adds an icon to the footer.">
            <div className="grid sm:grid-cols-2 gap-4">
              {([['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube'], ['x', 'X (Twitter)']] as const).map(([key, name]) => (
                <Field key={key} id={`sd-${key}`} title={name} error={show(key)}>
                  <input id={`sd-${key}`} type="url" value={draft.social[key]} onChange={(e) => setSocial(key, e.target.value)} placeholder={`https://${key === 'x' ? 'x' : key}.com/yourstore`} className={input} />
                </Field>
              ))}
            </div>
          </Section>

          <Section title="Return policy summary" text="One or two lines, printed on invoices and used as the returns answer in the contact page FAQ.">
            <Field id="sd-returns" title="Short summary">
              <textarea id="sd-returns" rows={3} value={draft.returnPolicy} onChange={(e) => set({ returnPolicy: e.target.value })} className={`${input} resize-none`} />
            </Field>
          </Section>

          <PoliciesSection policies={draft.policies} onChange={(policies) => set({ policies })} />
        </div>

        {/* Live preview of the header and footer with the unsaved changes */}
        <aside className="xl:sticky xl:top-6 space-y-4 min-w-0">
          <p className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#71717A]">Live preview</p>
          <div className="rounded-[20px] overflow-hidden border border-[#EBE4E2] shadow-sm bg-white">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[#F2EDEB]">
              <LogoPreview d={draft} dark={false} />
              <span className="flex gap-2 shrink-0">{[0, 1, 2].map((i) => <span key={i} className="w-6 h-6 rounded-full bg-[#F7F4F3]" />)}</span>
            </div>
            <div className="bg-[#111113] text-white p-5 space-y-3">
              <LogoPreview d={draft} dark />
              {draft.tagline && <p className="text-[17px] font-bold leading-snug">{draft.tagline.replace(/\.$/, '')}.</p>}
              {draft.footerAbout && <p className="text-[12.5px] leading-relaxed text-[#A1A1AA] whitespace-pre-line">{draft.footerAbout}</p>}
              <ul className="space-y-1.5 text-[12.5px] text-[#D4D4D8]">
                {draft.address && <li className="whitespace-pre-line">📍 {draft.address}</li>}
                {draft.phone && <li>📞 {draft.phone}</li>}
                {draft.email && <li className="break-all">✉️ {draft.email}</li>}
                {draft.hours && <li>🕘 {draft.hours}</li>}
              </ul>
              {(Object.values(draft.social).some((v) => v.trim()) || draft.whatsapp.trim()) && (
                <div className="flex gap-1.5">
                  {[...Object.entries(draft.social).filter(([, v]) => v.trim()).map(([k]) => k), ...(draft.whatsapp.trim() ? ['whatsapp'] : [])].map((k) => (
                    <span key={k} className="h-7 px-2.5 rounded-full bg-white/10 text-[10.5px] font-bold uppercase flex items-center">{k === 'x' ? 'X' : k}</span>
                  ))}
                </div>
              )}
              <p className="pt-3 border-t border-white/10 text-[11px] text-[#71717A]">© {new Date().getFullYear()} {draft.name.trim() || 'Store'}.{draft.footerNote && ` ${draft.footerNote}`}</p>
            </div>
          </div>
          <a href="/adminpanel/store" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[13px] font-bold text-[#A8636D] hover:underline">Open the website ↗</a>
        </aside>
      </div>

      <div className="flex justify-end">{actions}</div>
    </div>
  );
}
