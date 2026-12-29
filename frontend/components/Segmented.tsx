import { cn } from "@/lib/utils";

/** Two or more mutually exclusive buttons in one track. Each is a toggle button (aria-pressed). */
export function Segmented<K extends string>({
  label,
  value,
  options,
  onSelect,
  size = "md",
}: {
  label: string;
  value: K | null;
  options: { key: K; label: React.ReactNode; title?: string }[];
  onSelect: (key: K) => void;
  size?: "sm" | "md";
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md bg-sunken p-0.5">
      {options.map((o) => {
        const on = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            title={o.title}
            onClick={() => onSelect(o.key)}
            className={cn(
              "rounded-[3px] whitespace-nowrap transition-colors",
              size === "sm" ? "min-h-9 px-3 text-xs sm:min-h-0 sm:px-2.5 sm:py-1" : "min-h-10 px-3 text-sm sm:min-h-0 sm:py-1.5",
              on ? "bg-sheet font-medium text-ink shadow-[0_0_0_1px_var(--color-rule)]" : "text-ink-2 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
