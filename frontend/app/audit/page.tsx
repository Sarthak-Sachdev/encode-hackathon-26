"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AuditCards } from "@/components/AuditCards";
import { DraftModal } from "@/components/DraftModal";
import {
  api,
  money,
  shortDate,
  type AuditSummary,
  type DraftRequest,
  type OverlapSuggestions,
  type Subscription,
  type Utility,
} from "@/lib/api";

type Audit = { subscriptions: Subscription[]; utilities: Utility[] };

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "breached", label: "Breached", test: (s: Subscription) => !!s.breach },
  { key: "rises", label: "Price rises", test: (s: Subscription) => !!s.price_rise },
  { key: "unused", label: "Unused", test: (s: Subscription) => s.likely_unused },
] as const;

function Chip({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{children}</span>;
}

export default function AuditPage() {
  const [audit, setAudit] = useState<Audit | null>(null);
  const [summary, setSummary] = useState<AuditSummary | null>(null);
  const [overlaps, setOverlaps] = useState<OverlapSuggestions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [drafting, setDrafting] = useState<{ request: DraftRequest; title: string } | null>(null);

  const load = useCallback(
    () =>
      Promise.all([api<Audit>("/api/audit/subscriptions"), api<AuditSummary>("/api/audit/summary")])
        .then(([a, s]) => {
          setAudit(a);
          setSummary(s);
        })
        .catch((e) => setError(String(e.message ?? e))),
    [],
  );

  useEffect(() => {
    load();
    // Loaded separately: with the AI on this can take a few seconds, and it's only a suggestion.
    api<OverlapSuggestions>("/api/audit/overlaps").then(setOverlaps).catch(() => setOverlaps(null));
  }, [load]);

  async function mark(s: Subscription, used: boolean | null) {
    try {
      await api(`/api/audit/subscriptions/${s.payee_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ used }),
      });
      await load();
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  }

  if (error) return <p className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>;
  if (!audit || !summary) return <p className="text-slate-500">Loading the spend audit…</p>;
  if (audit.subscriptions.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Spend Audit</h1>
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-8 text-slate-600">
          No subscriptions found yet.{" "}
          <Link href="/upload" className="font-medium text-emerald-700 hover:underline">
            Upload a bank statement
          </Link>{" "}
          to see every vendor billing your card.
        </div>
      </div>
    );
  }

  const subs = audit.subscriptions;
  const alerts = [
    ...subs.filter((s) => s.breach).map((s) => ({ tone: "border-red-200 bg-red-50 text-red-900", text: s.breach!.message })),
    ...subs
      .filter((s) => s.price_rise)
      .map((s) => ({ tone: "border-orange-200 bg-orange-50 text-orange-900", text: s.price_rise!.message })),
  ];
  const top = subs.slice(0, 10);
  const shown = subs.filter(FILTERS.find((f) => f.key === filter)!.test);

  return (
    <div>
      <h1 className="text-2xl font-bold">Spend Audit</h1>
      <p className="mt-1 text-slate-600">Who has your card? Every subscription billing the business, from your statement.</p>

      <div className="mt-6">
        <AuditCards s={summary} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Needs attention</h2>
          <ul className="mt-2 space-y-2">
            {alerts.map((a) => (
              <li key={a.text} className={`rounded-md border px-3 py-2 text-sm ${a.tone}`}>
                {a.text}
              </li>
            ))}
            {summary.likely_unused_count > 0 && (
              <li className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {summary.likely_unused_count} tools are likely unused, costing {money(summary.potential_monthly_savings)} a
                month. Please confirm in the table below.
              </li>
            )}
          </ul>
        </section>
        <section className="lg:col-span-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Top vendors per month</h2>
          <ul className="mt-2 space-y-1.5">
            {top.map((s) => (
              <li key={s.payee_id} className="flex items-center gap-2 text-sm">
                <span className="w-36 shrink-0 truncate text-slate-700">{s.name}</span>
                <span className="h-3 flex-1 rounded-sm bg-slate-100">
                  <span
                    className={`block h-3 rounded-sm ${s.price_rise ? "bg-orange-400" : "bg-violet-400"}`}
                    style={{ width: `${(s.monthly_cost / top[0].monthly_cost) * 100}%` }}
                  />
                </span>
                <span className="w-16 shrink-0 text-right tabular-nums text-slate-600">{money(s.monthly_cost)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-8 flex items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3 py-1 text-sm ${
              filter === f.key ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {f.label} <span className="opacity-60">{subs.filter(f.test).length}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="whitespace-nowrap bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2">Vendor</th>
              <th className="px-4 py-2 text-right">Per month</th>
              <th className="px-4 py-2">Next charge</th>
              <th className="px-4 py-2">Flags</th>
              <th className="px-4 py-2">Still used?</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((s) => (
              <tr key={s.payee_id} className="align-top">
                <td className="px-4 py-2">
                  <p className="font-medium text-slate-900">{s.name}</p>
                  {s.likely_unused && s.user_marked === null && (
                    <p className="mt-0.5 max-w-xs text-xs text-slate-500">
                      Likely unused, please confirm. {s.unused_reasons.join(" ")}
                    </p>
                  )}
                </td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {money(s.monthly_cost)}
                  <span className="block text-xs capitalize text-slate-400">{s.cadence}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-slate-600">{s.next_charge ? shortDate(s.next_charge) : "—"}</td>
                <td className="px-4 py-2">
                  <div className="flex flex-wrap gap-1">
                    {s.breach && <Chip tone="bg-red-100 text-red-800">● Breached {s.breach.breach_date}</Chip>}
                    {s.price_rise && (
                      <Chip tone="bg-orange-100 text-orange-800">
                        ▲ Price up {s.price_rise.percent}% ({money(s.price_rise.from)} → {money(s.price_rise.to)})
                      </Chip>
                    )}
                    {s.likely_unused && <Chip tone="bg-slate-200 text-slate-700">○ Likely unused</Chip>}
                    {s.overlaps_with && <Chip tone="bg-sky-100 text-sky-800">⇄ Overlaps with {s.overlaps_with}</Chip>}
                    {s.after_trial && <Chip tone="bg-violet-100 text-violet-800">Paid after a £1 trial</Chip>}
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="inline-flex overflow-hidden rounded-md border border-slate-200 text-xs">
                    {([
                      ["used", true, "Used"],
                      ["unused", false, "Not used"],
                    ] as const).map(([key, used, label]) => (
                      <button
                        key={key}
                        onClick={() => mark(s, s.user_marked === key ? null : used)}
                        title={s.user_marked === key ? "Click again to clear" : `Mark as ${label.toLowerCase()}`}
                        className={`whitespace-nowrap px-2 py-1 ${
                          s.user_marked === key
                            ? key === "used"
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-700 text-white"
                            : "bg-white text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="flex flex-col items-start gap-1 whitespace-nowrap text-xs">
                    {(s.likely_unused || s.price_rise) && (
                      <button
                        onClick={() =>
                          setDrafting({ request: { type: "cancel_subscription", payee_id: s.payee_id }, title: s.name })
                        }
                        className="font-medium text-sky-700 hover:underline"
                      >
                        Draft cancellation
                      </button>
                    )}
                    {(s.breach || s.user_marked === "unused") && (
                      <button
                        onClick={() => setDrafting({ request: { type: "gdpr_delete", payee_id: s.payee_id }, title: s.name })}
                        className="font-medium text-sky-700 hover:underline"
                      >
                        Draft data-deletion request
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Utilities (not counted above)</h2>
          <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
            {audit.utilities.map((u) => (
              <li key={u.payee_id} className="flex justify-between px-4 py-2">
                <span>{u.name}</span>
                <span className="tabular-nums text-slate-600">about {money(u.typical_monthly_cost)}/mo</span>
              </li>
            ))}
          </ul>
        </section>
        {overlaps && overlaps.groups.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Tools that overlap{" "}
              <span className="normal-case tracking-normal text-slate-400">
                ({overlaps.source === "llm" ? "AI suggestion" : "from the overlap rules"})
              </span>
            </h2>
            <ul className="mt-2 space-y-2 text-sm">
              {overlaps.groups.map((g) => (
                <li key={g.tools.join()} className="rounded-md border border-slate-200 px-3 py-2">
                  <p className="font-medium text-slate-900">{g.tools.join(" · ")}</p>
                  <p className="text-xs text-slate-500">{g.reason}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {drafting && <DraftModal request={drafting.request} title={drafting.title} onClose={() => setDrafting(null)} />}
    </div>
  );
}
