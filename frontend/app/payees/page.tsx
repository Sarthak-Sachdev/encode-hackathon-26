"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { ErrorNote, PageHeader, PageSkeleton } from "@/components/Page";
import { PayeeDrawer } from "@/components/PayeeDrawer";
import { Tag } from "@/components/Risk";
import { Segmented } from "@/components/Segmented";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, money, shortDate, type Payee } from "@/lib/api";
import { categoryLabel } from "@/lib/categories";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "recurring", label: "Recurring" },
  { key: "saas", label: "Subscriptions" },
  { key: "supplier", label: "Suppliers" },
  { key: "utility", label: "Utilities" },
  { key: "income", label: "Income" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

const matches = (p: Payee, f: FilterKey) => (f === "all" ? true : f === "recurring" ? p.is_recurring : p.category === f);

export default function PayeesPage() {
  const [payees, setPayees] = useState<Payee[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    api<Payee[]>("/api/payees")
      .then(setPayees)
      .catch((e) => setError(String(e.message ?? e)));
  }, []);

  if (error)
    return (
      <div>
        <PageHeader title="Payees" />
        <div className="mt-6">
          <ErrorNote>{error}</ErrorNote>
        </div>
      </div>
    );
  if (!payees) return <PageSkeleton label="Loading payees…" />;
  if (payees.length === 0) {
    return (
      <div>
        <PageHeader title="Payees">Everyone the business pays, merged from your bank statements.</PageHeader>
        <EmptyState>No payees yet. A CSV export from your business bank builds the ledger of everyone you pay.</EmptyState>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const shown = payees.filter((p) => matches(p, filter) && (!q || p.canonical_name.toLowerCase().includes(q)));
  const recurring = payees.filter((p) => p.is_recurring && p.category !== "income").length;
  const from = payees.reduce((a, p) => (p.first_seen < a ? p.first_seen : a), payees[0].first_seen);
  const to = payees.reduce((a, p) => (p.last_seen > a ? p.last_seen : a), payees[0].last_seen);

  return (
    <div>
      <PageHeader
        title="Payees"
        action={
          <Link href="/upload" className="text-sm font-medium underline underline-offset-4 hover:no-underline">
            Upload another statement
          </Link>
        }
      >
        {payees.length} payees, {recurring} of them recurring charges, from {shortDate(from)} to {shortDate(to)}.
      </PageHeader>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Segmented
            label="Show"
            value={filter}
            onSelect={setFilter}
            options={FILTERS.map((f) => ({
              key: f.key,
              label: (
                <>
                  {f.label} <span className="font-mono text-ink-3">{payees.filter((p) => matches(p, f.key)).length}</span>
                </>
              ),
            }))}
          />
        </div>
        <label className="relative w-full sm:w-64">
          <span className="sr-only">Search payees</span>
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search payees" className="bg-sheet pl-8" />
        </label>
      </div>

      <div className="mt-4 border-t-2 border-ink">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Payee</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Payments</TableHead>
              <TableHead className="text-right">Typical amount</TableHead>
              <TableHead>Cadence</TableHead>
              <TableHead>Last seen</TableHead>
              <TableHead>Known bank account</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((p) => (
              <TableRow key={p.id} onClick={() => setOpenId(p.id)} className="cursor-pointer">
                <TableCell className="font-medium">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenId(p.id);
                    }}
                    className="text-left underline-offset-2 hover:underline"
                  >
                    {p.canonical_name}
                  </button>
                </TableCell>
                <TableCell>
                  <Tag>{categoryLabel(p.category)}</Tag>
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">{p.txn_count}</TableCell>
                <TableCell className="text-right font-mono tabular-nums">{money(p.typical_amount)}</TableCell>
                <TableCell className="text-ink-2 capitalize">{p.cadence ?? "—"}</TableCell>
                <TableCell className="font-mono text-ink-2">{shortDate(p.last_seen)}</TableCell>
                <TableCell className="font-mono text-xs text-ink-2">
                  {p.known_bank_accounts.map((a) => `${a.sort_code} ****${a.acct_last4}`).join(", ") || "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {shown.length === 0 && <p className="border-b border-rule py-6 text-ink-2">No payees match “{query}”.</p>}
      </div>

      {openId !== null && <PayeeDrawer id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
