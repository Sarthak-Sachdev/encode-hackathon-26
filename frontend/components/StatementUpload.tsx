"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, CircleCheck, FileSpreadsheet, Loader2, TriangleAlert } from "lucide-react";
import { ErrorNote } from "@/components/Page";
import { Button } from "@/components/ui/button";
import { api, shortDate, type IngestSummary } from "@/lib/api";
import { cn } from "@/lib/utils";

export function StatementUpload({ onDone }: { onDone?: (s: IngestSummary) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<IngestSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(request: () => Promise<IngestSummary>) {
    setBusy(true);
    setError(null);
    setSummary(null);
    try {
      const s = await request();
      setSummary(s);
      onDone?.(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function upload(file: File) {
    const body = new FormData();
    body.append("file", file);
    run(() => api<IngestSummary>("/api/statements", { method: "POST", body }));
  }

  function loadDemo() {
    run(() => api<{ ingest: IngestSummary }>("/api/demo/reset", { method: "POST" }).then((r) => r.ingest));
  }

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) upload(file);
        }}
        onClick={() => input.current?.click()}
        className={cn(
          "flex min-h-48 w-full flex-col items-center justify-center rounded-sm border-[1.5px] border-dashed bg-sheet p-8 text-center transition-colors",
          dragging ? "border-solid border-ink" : "border-ink-3 hover:border-ink",
        )}
      >
        {busy ? (
          <Loader2 className="size-6 animate-spin text-ink-2" aria-hidden="true" />
        ) : (
          <FileSpreadsheet className="size-6 text-ink-2" aria-hidden="true" />
        )}
        <span className="mt-3 font-serif text-xl font-semibold">{busy ? "Reading your statement…" : "Drop a bank statement CSV here"}</span>
        <span className="mt-1 text-sm text-ink-2">or click to choose a file</span>
      </button>
      <input
        ref={input}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = "";
        }}
      />
      <p className="mt-3 text-sm text-ink-2">
        No statement to hand?{" "}
        <button onClick={loadDemo} disabled={busy} className="font-medium text-ink underline underline-offset-4 hover:no-underline disabled:opacity-40">
          Load the Northwind Studio demo statement
        </button>{" "}
        <span className="text-ink-3">(a fictional business)</span>
      </p>

      <div className="mt-6">
        {error && <ErrorNote>{error}</ErrorNote>}
        {summary && <Summary summary={summary} />}
      </div>
    </div>
  );
}

/** The import result, right under the drop zone where the person is looking. */
function Summary({ summary }: { summary: IngestSummary }) {
  const ai = summary.normaliser.llm ?? 0;
  return (
    <div role="status" className="rise-in border-t-2 border-ink pt-4">
      <p className="flex items-center gap-2 font-serif text-xl font-semibold">
        <CircleCheck className="size-5 text-safe" aria-hidden="true" />
        Statement imported
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-ink-3">New transactions</dt>
          <dd className="font-mono text-lg">
            {summary.rows_new}
            {summary.rows_duplicate > 0 && <span className="ml-1 text-sm text-ink-2">+{summary.rows_duplicate} already imported</span>}
          </dd>
        </div>
        <div>
          <dt className="text-ink-3">Payees</dt>
          <dd className="font-mono text-lg">{summary.payee_count}</dd>
        </div>
        {summary.date_range && (
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-ink-3">Covering</dt>
            <dd className="font-mono">
              {shortDate(summary.date_range[0])} – {shortDate(summary.date_range[1])}
            </dd>
          </div>
        )}
      </dl>
      {ai > 0 && <p className="mt-3 text-sm text-ink-2">{ai} merchant names cleaned up by AI.</p>}
      {summary.rows_skipped.length > 0 && (
        <p className="mt-3 flex gap-2 text-sm text-caution">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {summary.rows_skipped.length} rows skipped (line {summary.rows_skipped[0].line}: {summary.rows_skipped[0].reason})
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/">
            See what needs you <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/payees">View your payees</Link>
        </Button>
      </div>
    </div>
  );
}
