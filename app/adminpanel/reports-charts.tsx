'use client';

import { useState, type ReactNode } from 'react';

// Charts for Admin → Reports. Plain SVG, no chart library.
// Categorical colours come from a palette validated for colour-blind separation (fixed order, never cycled).
export const SERIES = ['#257DE0', '#F47230', '#00B894', '#F2A600', '#EE7FAC', '#008A17', '#6A4CE2', '#EC4647'];
const INK = '#111012';
const MUTED = '#71717A';
const GRID = '#EFEEEC';

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const compact = (n: number) => (n >= 100000 ? `₹${(n / 100000).toFixed(n >= 1000000 ? 0 : 1)}L` : n >= 1000 ? `₹${Math.round(n / 1000)}k` : `₹${n}`);

/** A white card with a title, an optional legend row, and a Chart / Table switch. */
export function ChartCard({ title, sub, legend, table, children, className = '' }: { title: string; sub?: string; legend?: { label: string; color: string }[]; table: { head: string[]; rows: (string | number)[][] }; children: ReactNode; className?: string }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className={`bg-white border border-[#EBE4E2] rounded-[28px] p-6 sm:p-7 shadow-sm flex flex-col ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[17px] font-bold tracking-tight text-[#111012]">{title}</h3>
          {sub && <p className="mt-0.5 text-[12.5px] font-semibold text-[#71717A]">{sub}</p>}
        </div>
        <div role="tablist" aria-label={`${title} view`} className="shrink-0 flex p-1 rounded-full bg-[#F7F4F3] border border-[#EBE4E2]">
          {(['Chart', 'Table'] as const).map((v) => {
            const on = (v === 'Table') === asTable;
            return <button key={v} role="tab" aria-selected={on} onClick={() => setAsTable(v === 'Table')} className={`h-7 px-3 rounded-full text-[11.5px] font-bold transition-colors ${on ? 'bg-white text-[#111012] shadow-sm' : 'text-[#71717A] hover:text-[#111012]'}`}>{v}</button>;
          })}
        </div>
      </div>
      {legend && legend.length > 1 && !asTable && (
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {legend.map((l) => <li key={l.label} className="flex items-center gap-1.5 text-[12px] font-semibold text-[#52525B]"><span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: l.color }} />{l.label}</li>)}
        </ul>
      )}
      <div className="mt-5 flex-1">
        {asTable ? (
          <div className="overflow-x-auto rounded-2xl border border-[#EBE4E2]">
            <table className="w-full text-[13px]">
              <thead className="bg-[#F7F4F3] text-[11px] uppercase tracking-wider text-[#71717A]">
                <tr>{table.head.map((h, i) => <th key={h} className={`px-4 py-2.5 font-extrabold ${i ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {table.rows.map((r, ri) => (
                  <tr key={ri} className="border-t border-[#F2EDEB]">
                    {r.map((c, i) => <td key={i} className={`px-4 py-2.5 font-semibold ${i ? 'text-right tabular-nums text-[#111012]' : 'text-left text-[#52525B]'}`}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : children}
      </div>
    </section>
  );
}

function Tooltip({ x, y, children }: { x: string; y: string; children: ReactNode }) {
  return (
    <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full -mt-3 min-w-[150px] rounded-xl bg-[#111012] text-white px-3 py-2.5 text-[12px] shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)]" style={{ left: x, top: y }}>
      {children}
    </div>
  );
}

/** Columns per period, stacked by series, with a hover tooltip per column. */
export function StackedColumns({ periods, series }: { periods: string[]; series: { label: string; color: string; values: number[] }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 260, L = 48, B = 28, T = 10;
  const totals = periods.map((_, i) => series.reduce((s, se) => s + se.values[i], 0));
  const rawMax = Math.max(...totals, 1);
  const step = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const max = Math.ceil(rawMax / step) * step;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const band = (W - L) / periods.length;
  const bw = Math.min(46, band * 0.5);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  return (
    <div className="relative" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Revenue by month">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W} y1={y(t)} y2={y(t)} stroke={t === 0 ? '#DDD3D0' : GRID} strokeWidth={1} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill={MUTED} fontWeight="600">{compact(t)}</text>
          </g>
        ))}
        {periods.map((p, i) => {
          const cx = L + band * i + band / 2;
          let acc = 0;
          const segs = series.map((se) => ({ se, from: acc, to: (acc += se.values[i]) })).filter((s) => s.to > s.from);
          return (
            <g key={p}>
              {hover === i && <rect x={cx - band / 2 + 4} y={T} width={band - 8} height={H - T - B} rx={10} fill="#F7F4F3" />}
              {segs.map((s, si) => {
                const top = y(s.to), bottom = y(s.from);
                const last = si === segs.length - 1;
                const h = Math.max(bottom - top - (si > 0 ? 2 : 0), 1);
                return last
                  ? <path key={s.se.label} d={`M${cx - bw / 2} ${top + h} V${top + 4} q0 -4 4 -4 H${cx + bw / 2 - 4} q4 0 4 4 V${top + h} Z`} fill={s.se.color} />
                  : <rect key={s.se.label} x={cx - bw / 2} y={top} width={bw} height={h} fill={s.se.color} />;
              })}
              <text x={cx} y={H - 8} textAnchor="middle" fontSize="11.5" fill={hover === i ? INK : MUTED} fontWeight="700">{p}</text>
              <rect x={cx - band / 2} y={0} width={band} height={H} fill="transparent" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${p}: ${inr(totals[i])}`} />
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <Tooltip x={`${((L + band * hover + band / 2) / W) * 100}%`} y={`${(y(totals[hover]) / H) * 100}%`}>
          <p className="font-bold">{periods[hover]}</p>
          {series.map((se) => <p key={se.label} className="mt-1 flex items-center justify-between gap-4"><span className="flex items-center gap-1.5 text-white/75"><span className="w-2 h-2 rounded-[2px]" style={{ background: se.color }} />{se.label}</span><span className="font-semibold tabular-nums">{inr(se.values[hover])}</span></p>)}
          <p className="mt-1.5 pt-1.5 border-t border-white/15 flex justify-between gap-4 font-bold"><span>Total</span><span className="tabular-nums">{inr(totals[hover])}</span></p>
        </Tooltip>
      )}
    </div>
  );
}

/** A donut with the total in the middle and a labelled legend beside it. */
export function Donut({ items, centerLabel, format = inr }: { items: { label: string; value: number }[]; centerLabel: string; format?: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = items.reduce((s, it) => s + it.value, 0);
  const R = 80, r = 52, C = 100;
  const gap = items.filter((it) => it.value > 0).length > 1 ? 0.025 : 0; // a thin surface gap between slices
  let angle = -Math.PI / 2;
  const arcs = items.map((it, i) => {
    const sweep = total ? (it.value / total) * Math.PI * 2 : 0;
    const a0 = angle + gap / 2, a1 = angle + sweep - gap / 2;
    angle += sweep;
    if (sweep <= gap) return null;
    const big = a1 - a0 > Math.PI ? 1 : 0;
    const p = (rad: number, a: number) => `${C + rad * Math.cos(a)} ${C + rad * Math.sin(a)}`;
    const full = sweep >= Math.PI * 2 - 0.001;
    const d = full
      ? `M${C} ${C - R} A${R} ${R} 0 1 1 ${C - 0.01} ${C - R} L${C - 0.01} ${C - r} A${r} ${r} 0 1 0 ${C} ${C - r} Z`
      : `M${p(R, a0)} A${R} ${R} 0 ${big} 1 ${p(R, a1)} L${p(r, a1)} A${r} ${r} 0 ${big} 0 ${p(r, a0)} Z`;
    return <path key={it.label} d={d} fill={SERIES[i]} opacity={hover === null || hover === i ? 1 : 0.35} className="transition-opacity cursor-pointer" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />;
  });
  const shown = hover === null ? null : items[hover];
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-[180px] h-[180px] shrink-0">
        <svg viewBox="0 0 200 200" className="w-full h-full" role="img" aria-label={`${centerLabel}: ${items.map((it) => `${it.label} ${format(it.value)}`).join(', ')}`}>
          {total === 0 ? <circle cx={C} cy={C} r={(R + r) / 2} fill="none" stroke={GRID} strokeWidth={R - r} /> : arcs}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-10">
          <span className="text-[16px] font-black tracking-tight text-[#111012] leading-none tabular-nums">{shown ? format(shown.value) : format(total)}</span>
          <span className="mt-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#71717A] leading-tight">{shown ? `${total ? Math.round((shown.value / total) * 100) : 0}% · ${shown.label}` : centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {items.map((it, i) => (
          <li key={it.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className={`flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors ${hover === i ? 'bg-[#F7F4F3]' : ''}`}>
            <span className="w-3 h-3 rounded-[4px] shrink-0" style={{ background: SERIES[i] }} />
            <span className="flex-1 min-w-0 truncate text-[13px] font-semibold text-[#3F3F46]">{it.label}</span>
            <span className="text-[13px] font-bold text-[#111012] tabular-nums">{format(it.value)}</span>
            <span className="w-10 text-right text-[12px] font-semibold text-[#71717A] tabular-nums">{total ? Math.round((it.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars for a ranked list (one series). */
export function HBars({ items }: { items: { label: string; value: number; note?: string }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...items.map((it) => it.value), 1);
  return (
    <ul className="space-y-3.5">
      {items.map((it, i) => (
        <li key={it.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="group">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="min-w-0 truncate font-semibold text-[#3F3F46] flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-[3px] shrink-0" style={{ background: SERIES[i % SERIES.length] }} />{it.label}</span>
            <span className="shrink-0 font-bold text-[#111012] tabular-nums">{inr(it.value)}{it.note && <span className="ml-1.5 font-semibold text-[#71717A]">{it.note}</span>}</span>
          </div>
          <div className="mt-1.5 h-2.5 rounded-full bg-[#F7F4F3] overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(it.value / max) * 100}%`, background: SERIES[i % SERIES.length], opacity: hover === null || hover === i ? 1 : 0.45 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Vertical columns for a few counts (one series), with the count above each column and a hover highlight. */
export function Columns({ items, unit = '' }: { items: { label: string; value: number }[]; unit?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...items.map((it) => it.value), 1);
  const total = items.reduce((s, it) => s + it.value, 0);
  return (
    <div>
      <div className="flex items-end gap-2 h-[200px] border-b border-[#DDD3D0] px-1">
        {items.map((it, i) => (
          <div key={it.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="flex-1 h-full flex flex-col items-center justify-end gap-2 cursor-default">
            <span className={`text-[13px] font-black tabular-nums transition-colors ${hover === null || hover === i ? 'text-[#111012]' : 'text-[#A1A1AA]'}`}>{it.value}</span>
            <div className="w-full max-w-[44px] rounded-t-[6px] transition-all duration-700" style={{ height: `${Math.max((it.value / max) * 150, it.value ? 6 : 2)}px`, background: it.value ? SERIES[i] : '#EBE4E2', opacity: hover === null || hover === i ? 1 : 0.4 }} />
          </div>
        ))}
      </div>
      <div className="flex gap-2 px-1 mt-2.5">
        {items.map((it, i) => (
          <div key={it.label} className="flex-1 min-w-0 text-center">
            <p className={`text-[11px] font-bold leading-tight whitespace-nowrap ${hover === i ? 'text-[#111012]' : 'text-[#71717A]'}`}>{it.label}</p>
            <p className="mt-0.5 text-[10.5px] font-semibold text-[#A1A1AA] tabular-nums">{total ? Math.round((it.value / total) * 100) : 0}%</p>
          </div>
        ))}
      </div>
      {unit && <p className="mt-4 text-[12px] font-semibold text-[#71717A]"><span className="font-black text-[#111012]">{total}</span> {unit} in total</p>}
    </div>
  );
}

/** One 100% bar split by share, then the parts ranked with their amounts. */
export function SplitBar({ items }: { items: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = items.reduce((s, it) => s + it.value, 0);
  const ranked = items.map((it, i) => ({ ...it, i })).sort((a, b) => b.value - a.value);
  return (
    <div>
      <p className="text-[26px] font-black tracking-tight text-[#111012] tabular-nums">{inr(total)}</p>
      <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#71717A]">Collected</p>
      <div className="mt-4 flex h-5 gap-[2px] rounded-full overflow-hidden bg-[#F7F4F3]" role="img" aria-label={items.map((it) => `${it.label} ${inr(it.value)}`).join(', ')}>
        {items.map((it, i) => it.value > 0 && (
          <div key={it.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="h-full transition-opacity" style={{ width: `${(it.value / total) * 100}%`, background: SERIES[i], opacity: hover === null || hover === i ? 1 : 0.35 }} />
        ))}
      </div>
      <ul className="mt-5 space-y-1">
        {ranked.map((it) => (
          <li key={it.label} onMouseEnter={() => setHover(it.i)} onMouseLeave={() => setHover(null)} className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${hover === it.i ? 'bg-[#F7F4F3]' : ''}`}>
            <span className="w-3 h-3 rounded-[4px] shrink-0" style={{ background: SERIES[it.i] }} />
            <span className="flex-1 min-w-0 truncate text-[13px] font-semibold text-[#3F3F46]">{it.label}</span>
            <span className="text-[13px] font-bold text-[#111012] tabular-nums">{inr(it.value)}</span>
            <span className="w-10 text-right text-[12px] font-semibold text-[#71717A] tabular-nums">{total ? Math.round((it.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
