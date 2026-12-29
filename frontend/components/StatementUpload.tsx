"use client";

import { useRef, useState } from "react";
import { api, shortDate, type IngestSummary } from "@/lib/api";

export function StatementUpload({ onDone }: { onDone?: (s: IngestSummary) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<IngestSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(request: () => Promise<IngestSummary>) {
    setBusy(true);
    setError(null);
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
      <div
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
        className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition ${
          dragging ? "border-emerald-500 bg-emerald-50" : "border-slate-300 hover:border-slate-400"
        }`}
      >
        <p className="text-lg font-semibold text-slate-800">
          {busy ? "Reading your statement…" : "Drop a bank statement CSV here"}
        </p>
        <p className="mt-1 text-sm text-slate-500">or click to choose a file · account numbers are masked on arrival</p>
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }}
        />
      </div>
      <div className="mt-3 text-sm text-slate-500">
        No statement to hand?{" "}
        <button onClick={loadDemo} disabled={busy} className="font-medium text-emerald-700 hover:underline">
          Load the Northwind Studio demo statement
        </button>
      </div>

      {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {summary && <SummaryToast summary={summary} onClose={() => setSummary(null)} />}
    </div>
  );
}

function SummaryToast({ summary, onClose }: { summary: IngestSummary; onClose: () => void }) {
  const ai = summary.normaliser.llm ?? 0;
  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 left-4 z-50 rounded-xl sm:left-auto sm:w-96 border border-emerald-200 bg-white p-4 shadow-lg"
    >
      <div className="flex items-start justify-between">
        <p className="font-semibold text-emerald-800">Statement imported</p>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Close">
          ×
        </button>
      </div>
      <p className="mt-1 text-sm text-slate-700">
        {summary.rows_new} new transactions
        {summary.rows_duplicate > 0 && `, ${summary.rows_duplicate} already imported`}
        {summary.date_range && ` · ${shortDate(summary.date_range[0])} – ${shortDate(summary.date_range[1])}`}
      </p>
      <p className="mt-1 text-sm text-slate-700">
        {summary.payee_count} payees{ai > 0 && ` · ${ai} merchant names cleaned up by AI`}
      </p>
      {summary.rows_skipped.length > 0 && (
        <p className="mt-1 text-sm text-amber-700">
          {summary.rows_skipped.length} rows skipped (line {summary.rows_skipped[0].line}:{" "}
          {summary.rows_skipped[0].reason})
        </p>
      )}
    </div>
  );
}
