"use client";

import { useEffect, useRef, useState } from "react";
import { api, type DraftedEmail, type DraftRequest } from "@/lib/api";

const TITLES: Record<DraftRequest["type"], string> = {
  verify_supplier: "Verify with the supplier",
  cancel_subscription: "Cancel subscription",
  gdpr_delete: "Data-deletion request",
};

// Placeholders like {{your_name}} that the user still has to fill in.
const placeholders = (text: string) => [...new Set(text.match(/\{\{\w+\}\}/g) ?? [])];

/** Draft an email for the user to check, edit and send themselves. Nothing is sent from the app. */
export function DraftModal({ request, title, onClose }: { request: DraftRequest; title: string; onClose: () => void }) {
  const [draft, setDraft] = useState<DraftedEmail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [done, setDone] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<string | null>(null);

  const { type, invoice_id, payee_id } = request;
  // Each draft is stored, so ask once per request (React's dev mode runs effects twice).
  const asked = useRef<string | null>(null);
  useEffect(() => {
    const key = `${type}:${invoice_id}:${payee_id}`;
    if (asked.current === key) return;
    asked.current = key;
    api<DraftedEmail>("/api/actions/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, invoice_id, payee_id }),
    })
      .then((d) => {
        setDraft(d);
        setTo(d.to ?? "");
        setSubject(d.subject);
        setBody(d.body);
      })
      .catch((e) => setError(String(e.message ?? e)));
  }, [type, invoice_id, payee_id]);

  // Never let the user write back to the address a suspicious invoice came from.
  const blocked = draft?.blocked_domains.find((d) => to.toLowerCase().includes(d.toLowerCase()));
  const toFill = placeholders(subject + body);
  const mailto = `mailto:${encodeURIComponent(to.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopied("Copied");
    } catch {
      setCopied("Copy failed: select the text and copy it yourself");
    }
  }

  const toggle = (i: number) =>
    setDone((s) => {
      const next = new Set(s);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/30 p-2 sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-label={TITLES[request.type]}
        className="w-full max-w-3xl rounded-xl bg-white p-4 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{TITLES[request.type]}</p>
            <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          </div>
          <button onClick={onClose} className="text-xl text-slate-400 hover:text-slate-600" aria-label="Close">
            ×
          </button>
        </div>

        {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {!draft && !error && <p className="mt-4 text-slate-500">Drafting…</p>}

        {draft && (
          <div className="mt-4 grid gap-6 md:grid-cols-[1fr_15rem]">
            <div className="space-y-3">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">To</span>
                <input
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Add the address yourself"
                  className={`mt-1 w-full rounded-md border px-3 py-2 font-mono text-sm ${blocked ? "border-red-500 bg-red-50" : "border-slate-300"}`}
                />
                <span className="mt-1 block text-xs text-slate-500">{draft.to_note}</span>
                {blocked && (
                  <span className="mt-1 block text-sm font-medium text-red-700" role="alert">
                    {blocked} is where the suspicious invoice came from. Don&apos;t reply to it: use the address in
                    your own records.
                  </span>
                )}
              </label>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Subject</span>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Message</span>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={16}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm leading-relaxed"
                />
              </label>
              {toFill.length > 0 && (
                <p className="text-sm text-amber-800">
                  Fill in before sending:{" "}
                  {toFill.map((p) => (
                    <code key={p} className="mr-1 rounded bg-amber-100 px-1.5 py-0.5 text-xs">
                      {p}
                    </code>
                  ))}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                {blocked ? (
                  <span className="cursor-not-allowed rounded-md bg-slate-300 px-4 py-2 text-sm font-medium text-white">
                    Open in email app
                  </span>
                ) : (
                  <a href={mailto} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
                    Open in email app
                  </a>
                )}
                <button
                  onClick={copy}
                  disabled={!!blocked}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Copy email
                </button>
                {copied && <span className="text-sm text-slate-600">{copied}</span>}
              </div>
              <p className="text-xs text-slate-500">
                PayeeGuard never sends anything: you check the email and send it yourself.{" "}
                {draft.source === "llm" ? "Wording by AI, fact-checked against your data." : "Written from a template."}
              </p>
              {draft.notes.map((n) => (
                <p key={n} className="text-xs text-slate-500">
                  {n}
                </p>
              ))}
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">Checklist</p>
              <ul className="mt-2 space-y-2">
                {draft.checklist.map((c, i) => (
                  <li key={c}>
                    <label className="flex items-start gap-2 text-sm text-slate-700">
                      <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="mt-1" />
                      <span className={done.has(i) ? "text-slate-400 line-through" : ""}>{c}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
