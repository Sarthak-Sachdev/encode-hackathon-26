"use client";

import { useState } from "react";
import { ArrowRight, CircleCheck, OctagonX, TriangleAlert } from "lucide-react";
import { DraftModal } from "@/components/DraftModal";
import { CHECKS, SEVERITY, checkName } from "@/components/Risk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, money, shortDate, type Flag, type InvoiceResult } from "@/lib/api";
import { cn } from "@/lib/utils";

const byWeight = (flags: Flag[]) => [...flags].sort((a, b) => b.points - a.points);

export function InvoiceResultView({ result, onChange }: { result: InvoiceResult; onChange: (r: InvoiceResult) => void }) {
  const { invoice, assessment, matched_payee: payee } = result;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const flags = byWeight(assessment.flags);
  const failed = new Set(flags.map((f) => f.rule_id));
  const passed = CHECKS.filter((c) => !failed.has(c.id));
  const supplier = payee?.canonical_name ?? invoice.supplier_name ?? "the supplier";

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
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-labelledby="verdict-summary">
        <div role="status" aria-label="Verdict">
          <Stamp verdict={assessment.verdict} failedCount={flags.length} />
          <h2 id="verdict-summary" className="mt-6 max-w-2xl font-serif text-[1.75rem] leading-[1.2] font-semibold md:text-[2.1rem]">
            {result.summary}
          </h2>
          <p className="mt-3 text-ink-2">
            {payee ? (
              <>
                Matched to <b className="font-semibold text-ink">{payee.canonical_name}</b>
                {payee.txn_count > 0 ? `, paid ${payee.txn_count} times before.` : ", a supplier you verified."}
              </>
            ) : (
              <>No matching payee: you have never paid this supplier from this account.</>
            )}
            {invoice.verified && " You marked this invoice as verified."}
          </p>
        </div>

        {flags.length > 0 && (
          <div className="mt-10">
            <h3 className="font-serif text-xl font-semibold">
              {flags.length} warning {flags.length === 1 ? "sign" : "signs"}, out of {CHECKS.length} checks
            </h3>
            <div className="mt-3 border-t-2 border-ink">
              <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] gap-6 border-b border-rule py-2 font-mono text-xs tracking-wider text-ink-3 uppercase md:grid">
                <span>What we checked</span>
                <span>Previously</span>
                <span>This invoice</span>
              </div>
              <ul>
                {flags.map((f) => (
                  <EvidenceRow key={f.rule_id} flag={f} />
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="mt-8">
          <h3 className="text-sm font-medium text-ink-2">
            {passed.length === CHECKS.length ? `All ${CHECKS.length} checks passed` : `${passed.length} checks passed`}
          </h3>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-2">
            {passed.map((c) => (
              <li key={c.id} className="inline-flex items-center gap-1.5">
                <CircleCheck className="size-3.5 text-safe" aria-hidden="true" />
                {c.passed}
              </li>
            ))}
          </ul>
        </div>

        <FieldsForm result={result} busy={busy} onRerun={(changes) => post(`/api/invoices/${invoice.id}/recheck`, changes)} />
      </section>

      <aside className="space-y-5 lg:pt-2">
        <div className="rounded-sm border border-rule bg-sheet p-5">
          <p className="text-sm text-ink-3">Amount requested</p>
          <p className="mt-0.5 font-mono text-3xl tabular-nums">{invoice.amount != null ? money(invoice.amount) : "Not found"}</p>
          <dl className="mt-4 space-y-2 border-t border-rule pt-4 text-sm">
            <Row label="Invoice">{invoice.invoice_number ?? "—"}</Row>
            <Row label="Issued">{invoice.issue_date ? shortDate(invoice.issue_date) : "—"}</Row>
            <Row label="Due">{invoice.due_date ? shortDate(invoice.due_date) : "—"}</Row>
            <Row label="Sent from">{invoice.sender_domain ?? "no email given"}</Row>
          </dl>
        </div>

        {assessment.verdict !== "safe" && (
          <Button size="lg" onClick={() => setVerifying(true)} className="h-auto w-full justify-between py-3 text-left whitespace-normal" aria-label="Verify with supplier">
            <span>
              <span className="block text-[0.95rem]">Verify with supplier</span>
              <span className="block text-xs font-normal opacity-80">Drafts an email to {supplier} at the address in your records</span>
            </span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        )}
        {assessment.verdict !== "high_risk" && !invoice.verified && (
          <Button variant="outline" size="lg" onClick={() => post(`/api/invoices/${invoice.id}/verify`)} disabled={busy} className="w-full">
            Mark as verified
          </Button>
        )}
        {error && (
          <p role="alert" className="flex gap-2 text-sm text-risk">
            <OctagonX className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
        <p className="text-sm leading-relaxed text-ink-3">Rules decided this verdict, so every warning shows its evidence. Nothing has been paid or sent.</p>
      </aside>

      {verifying && (
        <DraftModal
          request={{ type: "verify_supplier", invoice_id: invoice.id }}
          title={`${payee?.canonical_name ?? invoice.supplier_name ?? "Supplier"} · ${invoice.invoice_number ?? "invoice"}`}
          onClose={() => setVerifying(false)}
        />
      )}
    </div>
  );
}

/** The verdict as a rubber stamp. Shape differs per verdict too: rotated and heavy, upright, or no stamp at all. */
function Stamp({ verdict, failedCount }: { verdict: InvoiceResult["assessment"]["verdict"]; failedCount: number }) {
  if (verdict === "safe") {
    return (
      <p className="stamp-land inline-flex items-center gap-2.5 text-lg font-medium text-safe">
        <CircleCheck className="size-6" aria-hidden="true" />
        <span>
          <span className="font-serif text-2xl font-semibold">Safe to pay</span>
          <span className="ml-2 text-ink-2">· all {CHECKS.length} checks passed</span>
        </span>
      </p>
    );
  }
  const high = verdict === "high_risk";
  const Icon = high ? OctagonX : TriangleAlert;
  return (
    <div
      className={cn(
        "stamp-land inline-block max-w-full rounded-xs px-4 py-3 sm:px-5",
        high ? "border-[3px] border-risk text-risk [--stamp-rotate:-2deg]" : "border-2 border-caution text-caution",
      )}
      style={{ transform: "rotate(var(--stamp-rotate, 0deg))" }}
    >
      <p className="flex items-center gap-2 font-serif text-[1.55rem] leading-none font-bold tracking-wide uppercase sm:gap-2.5 sm:text-[2.4rem]">
        <Icon className="size-6 shrink-0 sm:size-8" strokeWidth={2.5} aria-hidden="true" />
        {high ? "Do not pay yet" : "Check first"}
      </p>
      <p className="mt-1.5 text-xs font-semibold tracking-[0.16em] uppercase">
        {high ? "High risk" : "Caution"} · {failedCount} of {CHECKS.length} checks {high ? "failed" : "flagged"}
      </p>
    </div>
  );
}

function EvidenceRow({ flag }: { flag: Flag }) {
  const s = SEVERITY[flag.severity];
  const { previously, this_invoice } = flag.evidence;
  return (
    <li className="grid gap-3 border-b border-rule py-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-6">
      <div>
        <p className="flex flex-wrap items-center gap-x-2 font-semibold">
          <span className={cn("inline-flex items-center gap-1.5", s.text)}>
            <s.Icon className="size-4" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-wider uppercase">{s.label}</span>
          </span>
          {checkName(flag.rule_id)}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{flag.message}</p>
      </div>
      <Evidence label="Previously" value={previously} />
      <Evidence label="This invoice" value={this_invoice} tone={flag.severity === "high" ? "risk" : flag.severity === "medium" ? "caution" : undefined} />
    </li>
  );
}

function Evidence({ label, value, tone }: { label: string; value?: string; tone?: "risk" | "caution" }) {
  return (
    <div>
      <p className="text-xs text-ink-3 md:sr-only">{label}</p>
      <p
        className={cn(
          "font-mono text-sm break-words",
          !value && "text-ink-3",
          value && tone === "risk" && "text-risk underline decoration-risk/50 decoration-wavy underline-offset-4",
          value && tone === "caution" && "text-caution",
        )}
      >
        {value ?? "—"}
      </p>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-3">{label}</dt>
      <dd className="truncate text-right font-mono">{children}</dd>
    </div>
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

function FieldsForm({ result, busy, onRerun }: { result: InvoiceResult; busy: boolean; onRerun: (c: object) => void }) {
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
    <details className="group mt-10 border-t border-rule pt-4">
      <summary className="cursor-pointer text-sm text-ink-2 marker:text-ink-3 hover:text-ink">
        <span className="font-medium text-ink">What we read from the invoice</span>{" "}
        ({inv.extraction_source === "llm" ? "read by AI" : "read by rules"}). Wrong? Correct it and re-run the checks.
      </summary>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {FIELDS.map(([key, label]) => (
          <label key={key} className="text-sm text-ink-2">
            {label}
            <Input
              value={values[key]}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })}
              className="mt-1 bg-sheet font-mono"
            />
          </label>
        ))}
        <div className="sm:col-span-2">
          <Button variant="outline" onClick={() => onRerun(changed)} disabled={busy || Object.keys(changed).length === 0}>
            Re-run checks
          </Button>
        </div>
      </div>
    </details>
  );
}
