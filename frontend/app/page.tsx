"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuditCards } from "@/components/AuditCards";
import { BackendStatus } from "@/components/BackendStatus";
import { EmptyState } from "@/components/EmptyState";
import { api, money, shortDate, wholePounds, type ActionRow, type ActionType, type AuditSummary, type InvoiceRow, type Verdict, VERDICT_ICON } from "@/lib/api";

const VERDICT: Record<Verdict, { label: string; tone: string }> = {
  safe: { label: "Safe to pay", tone: "bg-emerald-100 text-emerald-800" },
  caution: { label: "Caution", tone: "bg-amber-100 text-amber-800" },
  high_risk: { label: "High risk", tone: "bg-red-100 text-red-800" },
};

const ACTION_LABEL: Record<ActionType, string> = {
  verify_supplier: "Verify supplier",
  cancel_subscription: "Cancellation",
  gdpr_delete: "Data deletion",
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function Dashboard() {
  const [summary, setSummary] = useState<AuditSummary | null>(null);
  const [invoices, setInvoices] = useState<InvoiceRow[] | null>(null);
  const [actions, setActions] = useState<ActionRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api<AuditSummary>("/api/audit/summary"), api<InvoiceRow[]>("/api/invoices")])
      .then(([s, i]) => {
        setSummary(s);
        setInvoices(i);
      })
      .catch((e) => setError(String(e.message ?? e)));
    api<ActionRow[]>("/api/actions")
      .then(setActions)
      .catch((e) => console.error("Could not load drafted actions", e));
  }, []);

  const empty = summary?.subscription_count === 0 && invoices?.length === 0;
  const suspicious = invoices?.filter((i) => i.verdict === "high_risk").length ?? 0;

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-slate-600">Every way money leaves the business: invoices you are asked to pay, and cards being billed.</p>

      {error && <p className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!error && (!summary || !invoices) && <p className="mt-6 text-slate-500">Loading…</p>}

      {summary && invoices && empty && (
        <EmptyState>See who your business pays and which cards are being billed, then check invoices before you pay them.</EmptyState>
      )}

      {summary && invoices && !empty && (
        <>
          <div className="mt-6 rounded-lg bg-slate-900 px-5 py-4 text-white">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Money-out risk</p>
            <p className="mt-1 text-xl font-semibold">
              <span className={summary.breached_count ? "text-red-300" : ""}>{plural(summary.breached_count, "risky vendor")}</span>
              {" · "}
              <span className={suspicious ? "text-red-300" : ""}>{plural(suspicious, "suspicious invoice")}</span>
              {" · "}
              <span className="text-emerald-300">{wholePounds(summary.annualised_savings)}/yr potential savings</span>
            </p>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Spend Audit</h2>
              <Link href="/audit" className="text-sm font-medium text-emerald-700 hover:underline">
                Open Spend Audit
              </Link>
            </div>
            <AuditCards s={summary} />
          </div>

          <div className="mt-8">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Recent invoice checks</h2>
              <Link href="/invoices" className="text-sm font-medium text-emerald-700 hover:underline">
                Check an invoice
              </Link>
            </div>
            {invoices.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                No invoices checked yet. Drop an invoice and its email on Invoice Check before you pay it.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
                {invoices.slice(0, 5).map((i) => (
                  <li key={i.id} className="flex items-center gap-3 px-4 py-2">
                    <span className="min-w-0 flex-1 truncate font-medium text-slate-900">
                      {i.supplier_name ?? i.file_name}
                      <span className="ml-2 font-normal text-slate-500">{i.invoice_number}</span>
                    </span>
                    <span className="tabular-nums text-slate-700">{i.amount != null ? money(i.amount) : "—"}</span>
                    <span className="hidden w-28 text-slate-500 sm:block">{shortDate(i.uploaded_at)}</span>
                    {i.verdict && (
                      <span className={`w-28 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-medium ${VERDICT[i.verdict].tone}`}>
                        <span aria-hidden="true">{VERDICT_ICON[i.verdict]}</span> {VERDICT[i.verdict].label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-8">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Drafted actions</h2>
            {actions.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                No emails drafted yet. Verify a risky invoice, or cancel a subscription from Spend Audit.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
                {actions.slice(0, 5).map((a) => (
                  <li key={a.id} className="flex items-center gap-3 px-4 py-2">
                    <span className="w-32 shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-center text-xs font-medium text-slate-700">
                      {ACTION_LABEL[a.type]}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-slate-900">{a.subject}</span>
                    <span className="hidden w-28 text-slate-500 sm:block">{shortDate(a.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <div className="mt-8">
        <BackendStatus />
      </div>
    </div>
  );
}
