'use client';

import { STANDARD, buildVariantStock, sizeTotal, variantColors, variantSizes, type VariantStock } from './demo-data';

/** One card per size with a quantity box for each color; the totals update as you type. */
export function VariantStockGrid({
  sizes,
  colors,
  values,
  onChange,
  colorHex = {},
}: {
  sizes: string[];
  colors: string[];
  values: VariantStock;
  onChange: (values: VariantStock) => void;
  colorHex?: Record<string, string>;
}) {
  const { variantStock, stock } = buildVariantStock(sizes, colors, values);

  return (
    <div className="space-y-4">
      {variantSizes(sizes).map((size) => (
        <fieldset key={size} className="bg-[#F7F4F3] border border-[#EBE4E2] rounded-[24px] p-5">
          <legend className="px-3 py-1 bg-white border border-[#EBE4E2] rounded-full text-[12px] font-extrabold text-[#111012] shadow-sm">
            {size === STANDARD ? 'One Size' : size}
            <span className="ml-2 text-[#A8636D]">{sizeTotal(variantStock, size)} units</span>
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-2">
            {variantColors(colors).map((color) => (
              <label key={color} className="block">
                <span className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#71717A] mb-1.5 pl-2">
                  {color !== STANDARD && (
                    <span
                      className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: colorHex[color] ?? '#DDD3D0' }}
                    />
                  )}
                  <span className="truncate">{color === STANDARD ? 'Stock Quantity' : color}</span>
                </span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  aria-label={`Stock for ${size}, ${color}`}
                  value={variantStock[size][color]}
                  onChange={(e) => {
                    const qty = e.target.value === '' ? 0 : Number(e.target.value);
                    if (!Number.isSafeInteger(qty) || qty < 0) return;
                    onChange({ ...values, [size]: { ...values[size], [color]: qty } });
                  }}
                  className="w-full px-5 py-3 bg-white border border-[#EBE4E2] rounded-full text-[14px] font-bold text-[#111012] focus:outline-none focus:border-[#A8636D] transition-all"
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="flex justify-between items-center px-5 py-3 bg-[#F7ECEA] border border-[#E6C8C4] rounded-full">
        <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#A8636D]">Total Stock</span>
        <span className="text-[15px] font-black text-[#111012]">{stock} units</span>
      </div>
    </div>
  );
}
