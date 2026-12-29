"use client";

import { useEffect, useRef, useState } from "react";
import { Check, FileText, Loader2, Mail, OctagonX } from "lucide-react";
import { InvoiceResultView } from "@/components/InvoiceResultView";
import { VerdictTag } from "@/components/Risk";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { api, money, shortDate, type InvoiceResult, type InvoiceRow } from "@/lib/api";
import { cn } from "@/lib/utils";

const STEPS = ["Reading the invoice", "Matching it to your payees", "Running the 8 checks"];

export default function InvoiceCheckPage() {
  const input = useRef<HTMLInputElement>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [eml, setEml] = useState<File | null>(null);
  const [emailText, setEmailText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const [result, setResult] = useState<InvoiceResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<InvoiceRow[] | null>(null);
  const [historyError, setHistoryError] = useState(false);

  const loadHistory = () =>
    api<InvoiceRow[]>("/api/invoices")
      .then((rows) => {
        setHistory(rows);
        setHistoryError(false);
      })
      .catch((e) => {
        console.error("Could not load checked invoices", e);
        setHistory([]);
        setHistoryError(true);
      });
  useEffect(() => {
    loadHistory();
    // Deep link from the Dashboard: /invoices?open=<id> shows that invoice's result.
    const id = Number(new URLSearchParams(window.location.search).get("open"));
    if (id) open(id);
  }, []);

  // Drop the PDF and (optionally) the .eml it came with, together or one at a time.
  function take(files: FileList | null) {
    for (const f of Array.from(files ?? [])) {
      if (f.name.toLowerCase().endsWith(".eml")) setEml(f);
      else setPdf(f);
    }
  }

  async function check() {
    if (!pdf) return;
    setError(null);
    setResult(null);
    setStep(0);
    const timer = setInterval(() => setStep((s) => (s !== null && s < STEPS.length - 1 ? s + 1 : s)), 350);
    const body = new FormData();
    body.append("invoice", pdf);
    if (eml) body.append("email_file", eml);
    else if (emailText.trim()) body.append("email_text", emailText);
    try {
      setResult(await api<InvoiceResult>("/api/invoices", { method: "POST", body }));
      setPdf(null);
      setEml(null);
      setEmailText("");
      loadHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      clearInterval(timer);
      setStep(null);
    }
  }

  async function open(id: number) {
    setError(null);
    try {
      setResult(await api<InvoiceResult>(`/api/invoices/${id}`));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  const compact = result !== null || step !== null;
  const dropProps = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      take(e.dataTransfer.files);
    },
  };
  const fileInput = (
    <input
      ref={input}
      type="file"
      multiple
      accept=".pdf,application/pdf,.eml,message/rfc822"
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(e) => {
        take(e.target.files);
        e.target.value = "";
      }}
    />
  );
  const chosen = (pdf || eml) && (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
      {pdf && (
        <span className="inline-flex items-center gap-1.5">
          <FileText className="size-4" aria-hidden="true" />
          <span className="font-mono">{pdf.name}</span>
        </span>
      )}
      {eml && (
        <span className="inline-flex items-center gap-1.5">
          <Mail className="size-4" aria-hidden="true" />
          <span className="font-mono">{eml.name}</span>
        </span>
      )}
    </p>
  );
  const actions = (
    <div className="flex items-center gap-3">
      <Button onClick={check} disabled={!pdf || step !== null} size="lg">
        {step !== null && <Loader2 className="animate-spin" aria-hidden="true" />}
        Check invoice
      </Button>
      {(pdf || eml) && step === null && (
        <Button
          variant="link"
          onClick={() => {
            setPdf(null);
            setEml(null);
          }}
        >
          Clear
        </Button>
      )}
    </div>
  );

  return (
    <div>
      {!compact ? (
        <>
          <h1 className="font-serif text-4xl font-semibold tracking-tight">Invoice Check</h1>
          <p className="mt-2 max-w-2xl text-lg text-ink-2">
            Before you pay, check the invoice against everything you have paid before. It takes a few seconds.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <button
              type="button"
              {...dropProps}
              onClick={() => input.current?.click()}
              className={cn(
                "flex min-h-44 flex-col items-center justify-center rounded-sm border-[1.5px] border-dashed bg-sheet p-6 text-center transition-colors",
                dragging ? "border-solid border-ink" : "border-ink-3 hover:border-ink",
              )}
            >
              <FileText className="size-6 text-ink-2" aria-hidden="true" />
              <span className="mt-3 font-serif text-xl font-semibold">Drop the invoice PDF here</span>
              <span className="mt-1 text-sm text-ink-2">Add its .eml email too, or paste the email beside it. Or click to choose files.</span>
            </button>
            {fileInput}
            <label className="flex flex-col text-sm text-ink-2">
              <span className="mb-1.5">The email it came with (optional, headers included)</span>
              <Textarea
                value={emailText}
                onChange={(e) => setEmailText(e.target.value)}
                disabled={!!eml}
                placeholder={"From: Acme Print Ltd <accounts@…>\nSubject: Invoice …"}
                className="min-h-36 flex-1 bg-sheet font-mono text-xs"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            {chosen || <span className="text-sm text-ink-3">No invoice chosen yet.</span>}
            {actions}
          </div>
        </>
      ) : (
        <div
          {...dropProps}
          className={cn(
            "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-sm border bg-sheet px-4 py-3",
            dragging ? "border-ink" : "border-rule",
          )}
        >
          <span className="font-medium">Check another invoice</span>
          <Button variant="outline" size="sm" onClick={() => input.current?.click()} disabled={step !== null}>
            Choose files
          </Button>
          {fileInput}
          <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">{chosen || <span className="hidden text-sm text-ink-3 sm:inline">or drop the PDF and its .eml here</span>}</div>
          {actions}
        </div>
      )}

      {step !== null && (
        <div className="mt-10" aria-live="polite">
          <ol className="space-y-2 text-sm">
            {STEPS.map((s, i) => (
              <li key={s} className={cn("flex items-center gap-2", i <= step ? "text-ink" : "text-ink-3")}>
                {i < step ? (
                  <Check className="size-4 text-ink" aria-hidden="true" />
                ) : i === step ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <span className="size-4" aria-hidden="true" />
                )}
                {s}
              </li>
            ))}
          </ol>
          <div className="mt-8 space-y-4" aria-hidden="true">
            <Skeleton className="h-16 w-80 bg-sunken" />
            <Skeleton className="h-8 w-full max-w-2xl bg-sunken" />
            <Skeleton className="h-8 w-2/3 max-w-xl bg-sunken" />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 flex gap-2 rounded-sm border border-risk/40 bg-risk-tint p-4 text-sm text-risk">
          <OctagonX className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {result && (
        <div className="mt-10">
          <InvoiceResultView
            key={`${result.invoice.id}-${result.assessment.score}-${result.invoice.verified}`}
            result={result}
            onChange={(r) => {
              setResult(r);
              loadHistory();
            }}
          />
        </div>
      )}

      <section className="mt-16" aria-labelledby="history-heading">
        <h2 id="history-heading" className="font-serif text-2xl font-semibold">
          Checked invoices
        </h2>
        {history === null ? (
          <div className="mt-4 space-y-2" aria-hidden="true">
            <Skeleton className="h-10 w-full bg-sunken" />
            <Skeleton className="h-10 w-full bg-sunken" />
          </div>
        ) : historyError ? (
          <p className="mt-3 text-ink-2">Couldn&apos;t load your checked invoices. Is the backend running? Reload the page to try again.</p>
        ) : history.length === 0 ? (
          <p className="mt-3 text-ink-2">None yet. Each invoice you check is kept here with its verdict.</p>
        ) : (
          <div className="mt-4 border-t-2 border-ink">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Supplier</TableHead>
                  <TableHead className="hidden sm:table-cell">Invoice</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="hidden md:table-cell">Checked</TableHead>
                  <TableHead>Verdict</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => (
                  <TableRow key={h.id} data-state={result?.invoice.id === h.id ? "selected" : undefined} className="data-[state=selected]:bg-sunken">
                    <TableCell>
                      <button onClick={() => open(h.id)} className="text-left font-medium underline-offset-2 hover:underline">
                        {h.supplier_name ?? h.file_name}
                      </button>
                    </TableCell>
                    <TableCell className="hidden font-mono text-ink-2 sm:table-cell">{h.invoice_number ?? "—"}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">{h.amount != null ? money(h.amount) : "—"}</TableCell>
                    <TableCell className="hidden font-mono text-ink-2 md:table-cell">{shortDate(h.uploaded_at)}</TableCell>
                    <TableCell>{h.verdict ? <VerdictTag verdict={h.verdict} /> : <span className="text-ink-3">—</span>}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
