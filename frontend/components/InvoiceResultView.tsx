"use client";

import { useState } from "react";
import { DraftModal } from "@/components/DraftModal";
import { api, money, shortDate, VERDICT_ICON, type Flag, type InvoiceResult, type Verdict } from "@/lib/api";

const VERDICT: Record<Verdict, { label: string; box: string; badge: string }> = {
  safe: { label: "Safe to pay", box: "border-emerald-300 bg-emerald-50", badge: "bg-emerald-600" },
  caution: { label: "Caution", box: "border-amber-300 bg-amber-50", badge: "bg-amber-500" },
  high_risk: { label: "High risk", box: "border-red-300 bg-red-50", badge: "bg-red-600" },
};
const SEVERITY: Record<Flag["severity"], { icon: string; tone: string }> = {
  high: { icon: "!", tone: "bg-red-600 text-white" },
  medium: { icon: "!", tone: "bg-amber-500 text-white" },
  low: { icon: "i", tone: "bg-slate-400 text-white" },
};

export function InvoiceResultView({ result, onChange }: { result: InvoiceResult; onChange: (r: InvoiceResult) => void }) {
  const { invoice, assessment, matched_payee: payee } = result;
  const v = VERDICT[assessment.verdict];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  async function post(path: string, body?: object) {
    setBusy(true);
    setError(null);
    try {
      onChange(
        await api<InvoiceResult>(path, {
          method: "POST",
          headers: body ? { "Content-Type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className={`rounded-xl border-2 p-5 ${v.box}`} role="status" aria-label="Verdict">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <span className={`whitespace-nowrap rounded-lg px-4 py-2 text-lg font-bold uppercase tracking-wide text-white ${v.badge}`}>
            <span aria-hidden="true">{VERDICT_ICON[assessment.verdict]}</span> {v.label}
          </span>
          <div>
            <p className="text-lg font-semibold text-slate-900">{result.summary}</p>
            <p className="text-sm text-slate-600">
              {invoice.supplier_name ?? "Unknown supplier"} · {invoice.invoice_number ?? "no invoice number"} ·{" "}
              {invoice.amount != null ? money(invoice.amount) : "amount not found"}
              {invoice.verified && " · verified by you"}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-700">
          {payee ? (
            <>
              Matched to <b>{payee.canonical_name}</b>
              {payee.txn_count > 0 ? ` (${payee.txn_count} previous payments)` : " (verified supplier)"}
            </>
          ) : (
            <>No matching payee: you have never paid this supplier from this account.</>
          )}
        </p>
      </div>

      {assessment.flags.length > 0 && (
        <div className="rounded-xl border border-slate-200">
          <p className="border-b border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">
            {assessment.flags.length} warning {assessment.flags.length === 1 ? "sign" : "signs"} (out of 8 checks)
          </p>
          <ul className="divide-y divide-slate-100">
            {assessment.flags.map((f) => (
              <FlagRow key={f.rule_id} flag={f} />
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {assessment.verdict !== "safe" && (
          <button
            onClick={() => setVerifying(true)}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Verify with supplier
          </button>
        )}
        {assessment.verdict !== "high_risk" && !invoice.verified && (
          <button
            onClick={() => post(`/api/invoices/${invoice.id}/verify`)}
            disabled={busy}
            className="rounded-md border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            Mark as verified
          </button>
        )}
        {error && <span className="text-sm text-red-700">{error}</span>}
      </div>

      {verifying && (
        <DraftModal
          request={{ type: "verify_supplier", invoice_id: invoice.id }}
          title={`${payee?.canonical_name ?? invoice.supplier_name ?? "Supplier"} · ${invoice.invoice_number ?? "invoice"}`}
          onClose={() => setVerifying(false)}
        />
      )}

      <FieldsCard result={result} busy={busy} onRerun={(changes) => post(`/api/invoices/${invoice.id}/recheck`, changes)} />
    </div>
  );
}

function FlagRow({ flag }: { flag: Flag }) {
  const [open, setOpen] = useState(flag.severity === "high");
  const s = SEVERITY[flag.severity];
  const ev = flag.evidence;
  return (
    <li className="px-5 py-3">
      <button onClick={() => setOpen(!open)} className="flex w-full items-start gap-3 text-left">
        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${s.tone}`}>
          {s.icon}
        </span>
        <span className="flex-1 text-sm text-slate-800">{flag.message}</span>
        <span className="text-xs uppercase text-slate-400">{flag.severity}</span>
      </button>
      {open && (ev.previously || ev.this_invoice) && (
        <div className={`ml-8 mt-2 grid gap-2 text-xs ${ev.previously ? "grid-cols-2" : "grid-cols-1"}`}>
          {ev.previously && (
            <div className="rounded-md bg-emerald-50 p-2">
              <p className="font-semibold text-emerald-800">Previously</p>
              <p className="mt-0.5 font-mono text-slate-700">{ev.previously}</p>
            </div>
          )}
          <div className="rounded-md bg-red-50 p-2">
            <p className="font-semibold text-red-800">This invoice</p>
            <p className="mt-0.5 font-mono text-slate-700">{ev.this_invoice ?? "—"}</p>
          </div>
        </div>
      )}
    </li>
  );
}

const FIELDS = [
  ["supplier_name", "Supplier"],
  ["invoice_number", "Invoice number"],
  ["amount", "Amount (£)"],
  ["sender_email", "Sent from"],
  ["bank_sort_code", "Sort code"],
  ["bank_account", "Account number"],
] as const;

function FieldsCard({ result, busy, onRerun }: { result: InvoiceResult; busy: boolean; onRerun: (c: object) => void }) {
  const inv = result.invoice;
  const initial: Record<string, string> = {
    supplier_name: inv.supplier_name ?? "",
    invoice_number: inv.invoice_number ?? "",
    amount: inv.amount != null ? String(inv.amount) : "",
    sender_email: inv.sender_email ?? "",
    bank_sort_code: inv.bank_sort_code ?? "",
    bank_account: inv.bank_account_masked ?? "",
  };
  const [values, setValues] = useState(initial);
  const changed = Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== initial[k]));

  return (
    <details className="rounded-xl border border-slate-200">
      <summary className="cursor-pointer px-5 py-3 text-sm font-semibold text-slate-700">
        What we read from the invoice{" "}
        <span className="font-normal text-slate-500">
          ({inv.extraction_source === "llm" ? "read by AI" : "read by rules"}
          {inv.issue_date && ` · issued ${shortDate(inv.issue_date)}`}
          {inv.due_date && ` · due ${shortDate(inv.due_date)}`}) · click to correct
        </span>
      </summary>
      <div className="grid grid-cols-2 gap-3 px-5 pb-4">
        {FIELDS.map(([key, label]) => (
          <label key={key} className="text-xs text-slate-500">
            {label}
            <input
              value={values[key]}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 font-mono text-sm text-slate-900"
            />
          </label>
        ))}
        <div className="col-span-2">
          <button
            onClick={() => onRerun(changed)}
            disabled={busy || Object.keys(changed).length === 0}
            className="rounded-md bg-slate-800 px-3 py-1.5 text-sm text-white disabled:opacity-40"
          >
            Re-run checks
          </button>
        </div>
      </div>
    </details>
  );
}
