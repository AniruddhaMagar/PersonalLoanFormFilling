import { useEffect, useMemo, useState, type ChangeEvent, type FC } from "react";
import { cn } from "@/components/ui/cn";

const CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Ahmedabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Jaipur",
  "Lucknow",
  "Kanpur",
  "Nagpur",
  "Indore",
  "Thane",
  "Bhopal",
  "Visakhapatnam",
];

interface CityInputProps {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export const CityInput: FC<CityInputProps> = ({
  label,
  value,
  error,
  onChange,
}) => {
  const [query, setQuery] = useState(value);
  const [showList, setShowList] = useState(false);

  const filtered = useMemo(
    () =>
      CITIES.filter((c) =>
        c.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6),
    [query]
  );

  useEffect(() => {
    setQuery(value);
  }, [value]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setShowList(true);
    onChange(e.target.value);
  };

  const handleSelect = (city: string) => {
    setQuery(city);
    setShowList(false);
    onChange(city);
  };

  return (
    <div className="relative space-y-1.5">
      <label
        htmlFor="city"
        className="block text-xs font-semibold text-brand-navy"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id="city"
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => setShowList(true)}
          onBlur={() => setTimeout(() => setShowList(false), 150)}
          placeholder="Enter your city"
          autoComplete="address-level2"
          className={cn(
            "block w-full rounded-lg border bg-brand-surface/50 px-3 py-2.5 text-sm text-brand-navy placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-navy transition-colors",
            error ? "border-red-500 focus:ring-red-500/30" : "border-slate-300"
          )}
        />
        {showList && query.length > 0 && filtered.length > 0 && (
          <div className="absolute z-20 w-full mt-1 rounded-lg border border-slate-200 bg-white shadow-card-lg max-h-48 overflow-auto">
            {filtered.map((city) => (
              <button
                key={city}
                type="button"
                onMouseDown={() => handleSelect(city)}
                className={cn(
                  "w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-brand-surface hover:text-brand-navy transition-colors",
                  value === city && "bg-brand-surface font-semibold text-brand-navy"
                )}
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
