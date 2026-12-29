"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, OctagonX, TriangleAlert } from "lucide-react";
import { ErrorNote } from "@/components/Page";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, type DraftedEmail, type DraftRequest } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useRestoreFocus } from "@/lib/useRestoreFocus";

const TITLES: Record<DraftRequest["type"], string> = {
  verify_supplier: "Verify with the supplier",
  cancel_subscription: "Cancel subscription",
  gdpr_delete: "Data-deletion request",
};

// Placeholders like {{your_name}} that the user still has to fill in.
const placeholders = (text: string) => [...new Set(text.match(/\{\{\w+\}\}/g) ?? [])];

/** Draft an email for the user to check, edit and send themselves. Nothing is sent from the app. */
export function DraftModal({ request, title, onClose }: { request: DraftRequest; title: string; onClose: () => void }) {
  useRestoreFocus();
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
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-4xl" aria-describedby={undefined}>
        <DialogHeader className="border-b-2 border-ink px-5 pt-5 pb-4 text-left sm:px-6">
          <p className="text-sm text-ink-3">{TITLES[request.type]}</p>
          <DialogTitle className="pr-8 font-serif text-[1.6rem] leading-tight font-semibold">{title}</DialogTitle>
        </DialogHeader>

        <div className="px-5 py-5 sm:px-6">
          {error && <ErrorNote>{error}</ErrorNote>}
          {!draft && !error && (
            <div className="space-y-3" aria-busy="true">
              <p className="flex items-center gap-2 text-sm text-ink-2">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Drafting the email…
              </p>
              <Skeleton className="h-9 w-full bg-sunken" />
              <Skeleton className="h-48 w-full bg-sunken" />
            </div>
          )}

          {draft && (
            <div className="grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)]">
              <section aria-labelledby="checklist-title" className="md:border-r md:border-rule md:pr-6">
                <h3 id="checklist-title" className="font-serif text-lg font-semibold">
                  Checklist
                </h3>
                <p className="mt-1 text-sm text-ink-3">Before you send it</p>
                <ul className="mt-3 space-y-3">
                  {draft.checklist.map((c, i) => (
                    <li key={c}>
                      <label className="flex items-start gap-2.5 text-sm leading-snug">
                        <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="mt-0.5 size-4 shrink-0 accent-ink" />
                        <span className={done.has(i) ? "text-ink-3 line-through" : ""}>{c}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="space-y-4">
                <label className="block text-sm">
                  <span className="font-medium">To</span>
                  <Input
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="Add the address yourself"
                    aria-invalid={!!blocked}
                    className={cn("mt-1 bg-sheet font-mono", blocked && "border-risk bg-risk-tint")}
                  />
                  <span className="mt-1 block text-xs text-ink-3">{draft.to_note}</span>
                  {blocked && (
                    <span className="mt-2 flex gap-2 text-sm font-medium text-risk" role="alert">
                      <OctagonX className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>
                        {blocked} is where the suspicious invoice came from. Don&apos;t reply to it: use the address in your own records.
                      </span>
                    </span>
                  )}
                </label>
                <label className="block text-sm">
                  <span className="font-medium">Subject</span>
                  <Input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 bg-sheet" />
                </label>
                <label className="block text-sm">
                  <span className="font-medium">Message</span>
                  <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={12} className="mt-1 bg-sheet leading-relaxed" />
                </label>
                {toFill.length > 0 && (
                  <p className="flex flex-wrap items-center gap-1.5 text-sm text-caution">
                    <TriangleAlert className="size-4" aria-hidden="true" />
                    Fill in before sending:
                    {toFill.map((p) => (
                      <code key={p} className="rounded-xs bg-caution-tint px-1.5 py-0.5 font-mono text-xs">
                        {p}
                      </code>
                    ))}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  {blocked ? (
                    <Button size="lg" disabled>
                      Open in email app
                    </Button>
                  ) : (
                    <Button size="lg" asChild>
                      <a href={mailto}>Open in email app</a>
                    </Button>
                  )}
                  <Button size="lg" variant="outline" onClick={copy} disabled={!!blocked}>
                    Copy email
                  </Button>
                  {copied && (
                    <span className="text-sm text-ink-2" role="status">
                      {copied}
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-ink-3">
                  PayeeGuard never sends anything: you check the email and send it yourself.{" "}
                  {draft.source === "llm" ? "Wording by AI, fact-checked against your data." : "Written from a template."}
                </p>
                {draft.notes.map((n) => (
                  <p key={n} className="text-xs text-ink-3">
                    {n}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
