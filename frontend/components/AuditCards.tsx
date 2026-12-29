import { money, wholePounds, type AuditSummary } from "@/lib/api";

export function AuditCards({ s }: { s: AuditSummary }) {
  const cards = [
    { label: "Monthly subscription spend", value: money(s.monthly_subscription_spend), note: "on card billers", tone: "text-slate-900" },
    { label: "Subscriptions", value: String(s.subscription_count), note: `${s.price_rise_count} with a price rise`, tone: "text-slate-900" },
    { label: "Breached vendors", value: String(s.breached_count), note: "hold your card details", tone: s.breached_count ? "text-red-600" : "text-slate-900" },
    {
      label: "Potential savings",
      value: `${wholePounds(s.annualised_savings)}/yr`,
      note: `${s.likely_unused_count} likely unused · ${money(s.potential_monthly_savings)}/mo`,
      tone: "text-emerald-700",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{c.label}</p>
          <p className={`mt-1 text-3xl font-bold tabular-nums ${c.tone}`}>{c.value}</p>
          <p className="mt-1 text-xs text-slate-500">{c.note}</p>
        </div>
      ))}
    </div>
  );
}
