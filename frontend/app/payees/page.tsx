"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryBadge } from "@/components/CategoryBadge";
import { PayeeDrawer } from "@/components/PayeeDrawer";
import { api, money, shortDate, type Payee } from "@/lib/api";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "recurring", label: "Recurring" },
  { key: "saas", label: "Subscriptions" },
  { key: "supplier", label: "Suppliers" },
  { key: "utility", label: "Utilities" },
  { key: "income", label: "Income" },
] as const;

export default function PayeesPage() {
  const [payees, setPayees] = useState<Payee[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    api<Payee[]>("/api/payees")
      .then(setPayees)
      .catch((e) => setError(String(e.message ?? e)));
  }, []);

  if (error) return <p className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>;
  if (!payees) return <p className="text-slate-500">Loading payees…</p>;
  if (payees.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Payees</h1>
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-8 text-slate-600">
          No payees yet.{" "}
          <Link href="/upload" className="font-medium text-emerald-700 hover:underline">
            Upload a bank statement
          </Link>{" "}
          to build your ledger.
        </div>
      </div>
    );
  }

  const shown = payees.filter((p) =>
    filter === "all" ? true : filter === "recurring" ? p.is_recurring : p.category === filter,
  );
  const recurring = payees.filter((p) => p.is_recurring && p.category !== "income").length;

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payees</h1>
          <p className="mt-1 text-slate-600">
            {payees.length} payees · {recurring} recurring charges · from{" "}
            {shortDate(payees.reduce((a, p) => (p.first_seen < a ? p.first_seen : a), payees[0].first_seen))} to{" "}
            {shortDate(payees.reduce((a, p) => (p.last_seen > a ? p.last_seen : a), payees[0].last_seen))}
          </p>
        </div>
        <Link href="/upload" className="text-sm font-medium text-emerald-700 hover:underline">
          Upload another statement
        </Link>
      </div>

      <div className="mt-4 flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3 py-1 text-sm ${
              filter === f.key ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2">Payee</th>
              <th className="px-4 py-2">Category</th>
              <th className="px-4 py-2 text-right">Payments</th>
              <th className="px-4 py-2 text-right">Typical amount</th>
              <th className="px-4 py-2">Cadence</th>
              <th className="px-4 py-2">Last seen</th>
              <th className="px-4 py-2">Known bank account</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((p) => (
              <tr key={p.id} onClick={() => setOpenId(p.id)} className="cursor-pointer hover:bg-emerald-50/50">
                <td className="px-4 py-2 font-medium text-slate-900">{p.canonical_name}</td>
                <td className="px-4 py-2">
                  <CategoryBadge category={p.category} />
                </td>
                <td className="px-4 py-2 text-right tabular-nums">{p.txn_count}</td>
                <td className="px-4 py-2 text-right tabular-nums">{money(p.typical_amount)}</td>
                <td className="px-4 py-2 capitalize text-slate-600">{p.cadence ?? "—"}</td>
                <td className="px-4 py-2 text-slate-600">{shortDate(p.last_seen)}</td>
                <td className="px-4 py-2 font-mono text-xs text-slate-600">
                  {p.known_bank_accounts.map((a) => `${a.sort_code} ****${a.acct_last4}`).join(", ") || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {openId !== null && <PayeeDrawer id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
