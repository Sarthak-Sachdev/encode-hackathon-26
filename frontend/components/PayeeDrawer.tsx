"use client";

import { useEffect, useState } from "react";
import { CategoryBadge } from "@/components/CategoryBadge";
import { api, money, shortDate, type PayeeDetail } from "@/lib/api";

export function PayeeDrawer({ id, onClose }: { id: number; onClose: () => void }) {
  const [payee, setPayee] = useState<PayeeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<PayeeDetail>(`/api/payees/${id}`)
      .then(setPayee)
      .catch((e) => setError(String(e.message ?? e)));
  }, [id]);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/20" onClick={onClose}>
      <aside
        className="h-full w-full max-w-[32rem] overflow-y-auto bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="Payee details"
      >
        <button onClick={onClose} className="float-right text-xl text-slate-400 hover:text-slate-600" aria-label="Close">
          ×
        </button>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {!payee && !error && <p className="text-slate-500">Loading…</p>}
        {payee && (
          <>
            <h2 className="text-xl font-bold text-slate-900">{payee.canonical_name}</h2>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <CategoryBadge category={payee.category} />
              <span>
                {payee.txn_count} payments · {money(payee.total_amount)} total
                {payee.cadence && ` · ${payee.cadence}`}
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <Fact label="Typical amount" value={money(payee.typical_amount)} />
              <Fact
                label={payee.is_recurring ? "Next expected" : "Last seen"}
                value={shortDate(payee.next_expected_date ?? payee.last_seen)}
              />
              <Fact
                label="Known bank account"
                value={
                  payee.known_bank_accounts.map((a) => `${a.sort_code} ****${a.acct_last4}`).join(", ") || "—"
                }
                mono
              />
              <Fact label="Known email domain" value={payee.known_domains.join(", ") || "—"} mono />
            </dl>

            <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Merged from {payee.raw_descriptions.length} statement{" "}
              {payee.raw_descriptions.length === 1 ? "description" : "descriptions"}
            </h3>
            <ul className="mt-2 space-y-1">
              {payee.raw_descriptions.map((d) => (
                <li key={d.raw_description} className="flex justify-between rounded bg-slate-50 px-3 py-1.5 text-xs">
                  <span className="font-mono text-slate-700">{d.raw_description}</span>
                  <span className="text-slate-500">×{d.count}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">History</h3>
            <table className="mt-2 w-full text-sm">
              <tbody className="divide-y divide-slate-100">
                {payee.transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="whitespace-nowrap py-1.5 text-slate-600">{shortDate(t.date)}</td>
                    <td className="py-1.5 pl-3 font-mono text-xs text-slate-500">{t.raw_description}</td>
                    <td
                      className={`whitespace-nowrap py-1.5 pl-3 text-right tabular-nums ${t.direction === "in" ? "text-emerald-700" : ""}`}
                    >
                      {t.direction === "in" ? "+" : "−"}
                      {money(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </aside>
    </div>
  );
}

function Fact({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-md border border-slate-200 p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className={`mt-0.5 font-medium text-slate-900 ${mono ? "font-mono text-xs" : ""}`}>{value}</dd>
    </div>
  );
}
