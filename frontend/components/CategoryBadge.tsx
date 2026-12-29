const STYLES: Record<string, string> = {
  saas: "bg-violet-100 text-violet-800",
  supplier: "bg-sky-100 text-sky-800",
  utility: "bg-amber-100 text-amber-800",
  income: "bg-emerald-100 text-emerald-800",
  payroll: "bg-rose-100 text-rose-800",
  tax: "bg-rose-100 text-rose-800",
  rent: "bg-orange-100 text-orange-800",
  other: "bg-slate-100 text-slate-700",
};
const LABELS: Record<string, string> = { saas: "Subscription" };

export function CategoryBadge({ category }: { category: string }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STYLES[category] ?? STYLES.other}`}>
      {LABELS[category] ?? category}
    </span>
  );
}
