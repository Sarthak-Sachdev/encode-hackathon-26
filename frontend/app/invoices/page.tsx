"use client";

import { useEffect, useRef, useState } from "react";
import { InvoiceResultView } from "@/components/InvoiceResultView";
import { PrototypeVariants } from "./prototype-variants";
import { api, money, VERDICT_ICON, type InvoiceResult, type InvoiceRow, type Verdict } from "@/lib/api";

const STEPS = ["Reading invoice", "Matching supplier", "Running 8 checks"];
const DOT: Record<Verdict, string> = { safe: "bg-emerald-500", caution: "bg-amber-500", high_risk: "bg-red-600" };

export default function InvoiceCheckPage() {
  const input = useRef<HTMLInputElement>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [eml, setEml] = useState<File | null>(null);
  const [emailText, setEmailText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const [result, setResult] = useState<InvoiceResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<InvoiceRow[]>([]);

  // PROTOTYPE (redesign stage 3): ?variant=A|B|C shows the three directions.
  const [variant, setVariant] = useState<string | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- throwaway prototype switch
  useEffect(() => setVariant(new URLSearchParams(window.location.search).get("variant")), []);

  const loadHistory = () => api<InvoiceRow[]>("/api/invoices").then(setHistory).catch(() => {});
  useEffect(() => {
    loadHistory();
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
    setResult(await api<InvoiceResult>(`/api/invoices/${id}`));
  }

  if (variant) return <PrototypeVariants variant={variant} />;

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold">Invoice Check</h1>
        <p className="mt-1 text-slate-600">
          Check an invoice against everything you have paid before, in seconds, before the money leaves.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              take(e.dataTransfer.files);
            }}
            onClick={() => input.current?.click()}
            className={`flex cursor-pointer flex-col justify-center rounded-xl border-2 border-dashed p-6 text-center ${
              dragging ? "border-emerald-500 bg-emerald-50" : "border-slate-300 hover:border-slate-400"
            }`}
          >
            <p className="font-semibold text-slate-800">{pdf ? pdf.name : "Drop the invoice PDF here"}</p>
            <p className="mt-1 text-xs text-slate-500">
              {eml ? `+ email ${eml.name}` : "Drop its .eml email too, or paste the email on the right"}
            </p>
            <input
              ref={input}
              type="file"
              multiple
              accept=".pdf,application/pdf,.eml,message/rfc822"
              className="hidden"
              onChange={(e) => {
                take(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
          <textarea
            value={emailText}
            onChange={(e) => setEmailText(e.target.value)}
            disabled={!!eml}
            placeholder={"Optional: paste the email it came with, headers included\n\nFrom: Acme Print Ltd <accounts@…>\nSubject: …"}
            className="h-32 rounded-xl border border-slate-300 p-3 font-mono text-xs disabled:bg-slate-50"
          />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={check}
            disabled={!pdf || step !== null}
            className="rounded-md bg-emerald-600 px-5 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
          >
            Check invoice
          </button>
          {(pdf || eml) && (
            <button
              onClick={() => {
                setPdf(null);
                setEml(null);
              }}
              className="text-sm text-slate-500 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {step !== null && (
          <ol className="mt-5 space-y-1 text-sm">
            {STEPS.map((s, i) => (
              <li key={s} className={i <= step ? "text-slate-900" : "text-slate-400"}>
                {i < step ? "✓" : i === step ? "…" : "○"} {s}
              </li>
            ))}
          </ol>
        )}
        {error && <p className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {result && (
          <div className="mt-6">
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
      </div>

      <aside className="shrink-0 lg:w-64">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Checked invoices</h2>
        {history.length === 0 && <p className="mt-2 text-sm text-slate-400">None yet.</p>}
        <ul className="mt-2 space-y-1">
          {history.map((h) => (
            <li key={h.id}>
              <button
                onClick={() => open(h.id)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-100 ${
                  result?.invoice.id === h.id ? "bg-slate-100" : ""
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                    h.verdict ? DOT[h.verdict] : "bg-slate-300"
                  }`}
                  aria-label={h.verdict ?? "not checked"}
                >
                  {h.verdict && VERDICT_ICON[h.verdict]}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  {h.supplier_name ?? h.file_name}
                  <span className="block text-xs text-slate-500">
                    {h.invoice_number} · {h.amount != null ? money(h.amount) : "—"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
