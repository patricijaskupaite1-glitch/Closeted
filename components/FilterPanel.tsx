"use client";

import { COUNTRIES } from "@/lib/countries";

export default function FilterPanel({
  country,
  onCountryChange,
  minPrice,
  maxPrice,
  onPriceChange,
  bounds,
}: {
  country: string;
  onCountryChange: (country: string) => void;
  minPrice: number;
  maxPrice: number;
  onPriceChange: (min: number, max: number) => void;
  bounds: { min: number; max: number };
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium mb-1">Ships to</label>
        <select
          value={country}
          onChange={(e) => onCountryChange(e.target.value)}
          className="w-full rounded-lg border border-black/20 px-3 py-2 text-sm bg-white"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">
          Price range: ${minPrice} – ${maxPrice}
        </label>
        <div className="flex items-center gap-3 pt-2">
          <input
            type="range"
            min={bounds.min}
            max={bounds.max}
            value={minPrice}
            onChange={(e) =>
              onPriceChange(Math.min(Number(e.target.value), maxPrice), maxPrice)
            }
            className="w-full"
            aria-label="Minimum price"
          />
          <input
            type="range"
            min={bounds.min}
            max={bounds.max}
            value={maxPrice}
            onChange={(e) =>
              onPriceChange(minPrice, Math.max(Number(e.target.value), minPrice))
            }
            className="w-full"
            aria-label="Maximum price"
          />
        </div>
      </div>
    </div>
  );
}
