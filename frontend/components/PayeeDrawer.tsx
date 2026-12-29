"use client";

import { useEffect, useState } from "react";
import { ErrorNote } from "@/components/Page";
import { Tag } from "@/components/Risk";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { api, money, shortDate, type PayeeDetail } from "@/lib/api";
import { categoryLabel } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { useRestoreFocus } from "@/lib/useRestoreFocus";

/** The payee's page in the ledger: what we know about them, and every payment. */
export function PayeeDrawer({ id, onClose }: { id: number; onClose: () => void }) {
  useRestoreFocus();
  const [payee, setPayee] = useState<PayeeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<PayeeDetail>(`/api/payees/${id}`)
      .then(setPayee)
      .catch((e) => setError(String(e.message ?? e)));
  }, [id]);

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-[34rem]" aria-describedby={undefined}>
        <SheetHeader className="border-b-2 border-ink px-6 pt-6 pb-4">
          <SheetTitle className="pr-8 font-serif text-[1.65rem] leading-tight font-semibold">
            {payee?.canonical_name ?? (error ? "Payee" : "Loading payee…")}
          </SheetTitle>
          {payee && (
            <SheetDescription className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
              <Tag>{categoryLabel(payee.category)}</Tag>
              <span>
                {payee.txn_count} payments · <span className="font-mono">{money(payee.total_amount)}</span> total
                {payee.cadence && ` · ${payee.cadence}`}
              </span>
            </SheetDescription>
          )}
        </SheetHeader>

        <div className="px-6 py-5">
          {error && <ErrorNote>{error}</ErrorNote>}
          {!payee && !error && (
            <div className="space-y-3" aria-hidden="true">
              <Skeleton className="h-20 w-full bg-sunken" />
              <Skeleton className="h-8 w-full bg-sunken" />
              <Skeleton className="h-8 w-full bg-sunken" />
            </div>
          )}
          {payee && (
            <>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <Fact label="Typical amount" value={money(payee.typical_amount)} mono />
                <Fact label={payee.is_recurring ? "Next expected" : "Last seen"} value={shortDate(payee.next_expected_date ?? payee.last_seen)} mono />
                <Fact
                  label="Known bank account"
                  value={payee.known_bank_accounts.map((a) => `${a.sort_code} ****${a.acct_last4}`).join(", ") || "None on record"}
                  mono
                />
                <Fact label="Known email domain" value={payee.known_domains.join(", ") || "None on record"} mono />
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-ink-3">
                Invoice Check compares new invoices from this payee with these details.
              </p>

              <h3 className="mt-8 font-serif text-lg font-semibold">
                Merged from {payee.raw_descriptions.length} statement {payee.raw_descriptions.length === 1 ? "description" : "descriptions"}
              </h3>
              <ul className="mt-2 border-t border-ink">
                {payee.raw_descriptions.map((d) => (
                  <li key={d.raw_description} className="flex justify-between gap-4 border-b border-rule py-2 text-xs">
                    <span className="font-mono break-all">{d.raw_description}</span>
                    <span className="font-mono text-ink-3">×{d.count}</span>
                  </li>
                ))}
              </ul>

              <h3 className="mt-8 font-serif text-lg font-semibold">History</h3>
              <table className="mt-2 w-full border-t border-ink text-sm">
                <caption className="sr-only">Every payment to and from {payee.canonical_name}</caption>
                <tbody>
                  {payee.transactions.map((t) => (
                    <tr key={t.id} className="border-b border-rule">
                      <td className="py-2 pr-3 font-mono whitespace-nowrap text-ink-2">{shortDate(t.date)}</td>
                      <td className="py-2 pr-3 font-mono text-xs break-all text-ink-3">{t.raw_description}</td>
                      <td className="py-2 text-right font-mono whitespace-nowrap tabular-nums">
                        {t.direction === "in" ? "+" : "−"}
                        {money(t.amount)}
                        <span className="sr-only">{t.direction === "in" ? " received" : " paid"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Fact({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="border-t border-rule pt-2">
      <dt className="text-ink-3">{label}</dt>
      <dd className={cn("mt-0.5 break-words", mono && "font-mono")}>{value}</dd>
    </div>
  );
}
