"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CircleCheck, CircleSlash, OctagonX, TrendingUp, TriangleAlert, type LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { ErrorNote, Figures, PageHeader, PageSkeleton, SectionTitle } from "@/components/Page";
import { VerdictTag } from "@/components/Risk";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, money, shortDate, wholePounds, type ActionRow, type ActionType, type AuditSummary, type InvoiceRow } from "@/lib/api";
import { cn } from "@/lib/utils";

const ACTION_LABEL: Record<ActionType, string> = {
  verify_supplier: "Verify supplier",
  cancel_subscription: "Cancellation",
  gdpr_delete: "Data deletion",
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Todo = { icon: LucideIcon; tone: string; word: string; text: string; href: string; cta: string };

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

  const header = (
    <PageHeader title="Dashboard">Every way money leaves the business: invoices you are asked to pay, and cards being billed.</PageHeader>
  );
  if (error)
    return (
      <div>
        {header}
        <div className="mt-6">
          <ErrorNote>{error}</ErrorNote>
        </div>
      </div>
    );
  if (!summary || !invoices) return <PageSkeleton label="Loading the dashboard…" />;
  if (summary.subscription_count === 0 && invoices.length === 0)
    return (
      <div>
        {header}
        <EmptyState>See who your business pays and which cards are being billed, then check invoices before you pay them.</EmptyState>
      </div>
    );

  const risky = invoices.filter((i) => i.verdict === "high_risk" && !i.verified);
  const caution = invoices.filter((i) => i.verdict === "caution" && !i.verified);
  const todos: Todo[] = [
    ...risky.map((i) => ({
      icon: OctagonX,
      tone: "text-risk",
      word: "Don't pay",
      text: `${i.supplier_name ?? i.file_name} ${i.invoice_number ?? ""}, ${i.amount != null ? money(i.amount) : ""}: high risk. Verify with the supplier before paying.`,
      href: `/invoices?open=${i.id}`,
      cta: "Open this invoice",
    })),
    ...(summary.breached_count
      ? [
          {
            icon: OctagonX,
            tone: "text-risk",
            word: "Breached",
            text: `${plural(summary.breached_count, "vendor")} billing your card had a data breach. Check your card and ask them to delete your data.`,
            href: "/audit",
            cta: "Open Spend Audit",
          },
        ]
      : []),
    ...caution.map((i) => ({
      icon: TriangleAlert,
      tone: "text-caution",
      word: "Check first",
      text: `${i.supplier_name ?? i.file_name} ${i.invoice_number ?? ""}: one thing looks unusual. Worth a quick check.`,
      href: `/invoices?open=${i.id}`,
      cta: "Open this invoice",
    })),
    ...(summary.price_rise_count
      ? [
          {
            icon: TrendingUp,
            tone: "text-caution",
            word: "Price rise",
            text: `${plural(summary.price_rise_count, "subscription")} went up in price.`,
            href: "/audit",
            cta: "See which",
          },
        ]
      : []),
    ...(summary.likely_unused_count
      ? [
          {
            icon: CircleSlash,
            tone: "text-ink-2",
            word: "Unused?",
            text: `${plural(summary.likely_unused_count, "tool")} look unused: ${wholePounds(summary.annualised_savings)} a year if you cancel them.`,
            href: "/audit",
            cta: "Confirm them",
          },
        ]
      : []),
  ];

  return (
    <div>
      {header}

      <section className="mt-10" aria-labelledby="todo">
        <h2 id="todo" className="font-serif text-[1.75rem] leading-tight font-semibold md:text-[2.1rem]">
          {todos.length === 0 ? "Nothing needs you right now." : `${plural(todos.length, "thing")} ${todos.length === 1 ? "needs" : "need"} you.`}
        </h2>
        {todos.length === 0 ? (
          <p className="mt-3 inline-flex items-center gap-2 text-ink-2">
            <CircleCheck className="size-4 text-safe" aria-hidden="true" />
            Every invoice checked so far is safe or verified, and no vendor needs action.
          </p>
        ) : (
          <ul className="mt-4 border-t-2 border-ink">
            {todos.map((t) => (
              <li key={t.text} className="grid gap-x-4 gap-y-1 border-b border-rule py-3.5 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-center">
                <span className={cn("inline-flex items-center gap-1.5 text-sm font-semibold", t.tone)}>
                  <t.icon className="size-4 shrink-0" aria-hidden="true" />
                  {t.word}
                </span>
                <span>{t.text}</span>
                <Link href={t.href} className="inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap underline underline-offset-4 hover:no-underline">
                  {t.cta}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14" aria-labelledby="audit-figures">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <SectionTitle id="audit-figures">Spend Audit</SectionTitle>
          <Link href="/audit" className="text-sm font-medium underline underline-offset-4 hover:no-underline">
            Open Spend Audit
          </Link>
        </div>
        <Figures
          items={[
            { label: "Subscription spend", value: money(summary.monthly_subscription_spend), note: "a month, on card billers" },
            { label: "Subscriptions", value: String(summary.subscription_count), note: `${summary.price_rise_count} with a price rise` },
            {
              label: "Breached vendors",
              value: String(summary.breached_count),
              note: "still hold your card details",
              tone: summary.breached_count ? "risk" : undefined,
            },
            {
              label: "Could save",
              value: `${wholePounds(summary.annualised_savings)}/yr`,
              note: `${summary.likely_unused_count} likely unused · ${money(summary.potential_monthly_savings)}/mo`,
            },
          ]}
        />
      </section>

      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-2">
        <section aria-labelledby="recent-checks">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <SectionTitle id="recent-checks">Recent invoice checks</SectionTitle>
            <Link href="/invoices" className="text-sm font-medium underline underline-offset-4 hover:no-underline">
              Check an invoice
            </Link>
          </div>
          {invoices.length === 0 ? (
            <p className="border-t border-ink pt-3 text-ink-2">No invoices checked yet. Drop an invoice and its email on Invoice Check before you pay it.</p>
          ) : (
            <div className="border-t-2 border-ink">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Verdict</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.slice(0, 5).map((i) => (
                    <TableRow key={i.id}>
                      <TableCell>
                        <span className="font-medium">{i.supplier_name ?? i.file_name}</span>
                        <span className="ml-2 font-mono text-xs text-ink-3">{i.invoice_number}</span>
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{i.amount != null ? money(i.amount) : "—"}</TableCell>
                      <TableCell>{i.verdict && <VerdictTag verdict={i.verdict} />}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        <section aria-labelledby="drafted">
          <div className="mb-3">
            <SectionTitle id="drafted">Drafted actions</SectionTitle>
          </div>
          {actions.length === 0 ? (
            <p className="border-t border-ink pt-3 text-ink-2">No emails drafted yet. Verify a risky invoice, or cancel a subscription from Spend Audit.</p>
          ) : (
            <div className="border-t-2 border-ink">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Kind</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead className="hidden sm:table-cell">Drafted</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {actions.slice(0, 5).map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="text-ink-2">{ACTION_LABEL[a.type]}</TableCell>
                      <TableCell className="max-w-[16rem] truncate">{a.subject}</TableCell>
                      <TableCell className="hidden font-mono text-ink-2 sm:table-cell">{shortDate(a.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
