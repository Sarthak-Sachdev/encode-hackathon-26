"use client";
// PROTOTYPE (redesign stage 3): three visual directions for the Invoice Check result, on the real
// /invoices route via ?variant=A|B|C, using the real API result for the latest high-risk invoice.
// Read-only: no mutations. Throwaway: the winner is rebuilt properly, the rest is deleted.

import { useEffect, useState } from "react";
import { api, money, shortDate, type Flag, type InvoiceResult, type InvoiceRow } from "@/lib/api";
import { bricolage, jetMono, plex, plexMono, publicSans, schibsted, serif } from "./prototype-fonts";

const CHECKS: [string, string][] = [
  ["BANK_DETAILS_CHANGED", "Bank details match history"],
  ["LOOKALIKE_DOMAIN", "Sender domain is genuine"],
  ["DOMAIN_MISMATCH", "Sender matches supplier"],
  ["NEW_PAYEE_HIGH_VALUE", "Known payee or small amount"],
  ["AMOUNT_ANOMALY", "Amount is usual"],
  ["URGENCY_LANGUAGE", "No pressure wording"],
  ["DUPLICATE_INVOICE", "Not already paid"],
  ["FREEMAIL_SENDER", "Business email address"],
];
const SHORT: Record<string, string> = {
  BANK_DETAILS_CHANGED: "Bank details changed",
  LOOKALIKE_DOMAIN: "Look-alike email domain",
  URGENCY_LANGUAGE: "Pressure to pay fast",
  DOMAIN_MISMATCH: "Unexpected sender",
  NEW_PAYEE_HIGH_VALUE: "New payee, large amount",
  AMOUNT_ANOMALY: "Unusual amount",
  DUPLICATE_INVOICE: "Possible duplicate",
  FREEMAIL_SENDER: "Free-mail sender",
};

export function PrototypeVariants({ variant }: { variant: string }) {
  const [r, setR] = useState<InvoiceResult | null>(null);
  useEffect(() => {
    api<InvoiceRow[]>("/api/invoices").then((rows) => {
      const pick = rows.find((x) => x.verdict === "high_risk") ?? rows[0];
      if (pick) api<InvoiceResult>(`/api/invoices/${pick.id}`).then(setR);
    });
  }, []);
  const V = { A: Ledger, B: Instrument, C: Plain }[variant] ?? Ledger;
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto">
      {r ? <V r={r} /> : <p className="p-10">Loading the latest checked invoice… (check the fraud invoice first)</p>}
      <Switcher current={variant} />
    </div>
  );
}

function Switcher({ current }: { current: string }) {
  const keys = ["A", "B", "C"];
  const names: Record<string, string> = { A: "Ledger", B: "Instrument", C: "Plain answer" };
  const go = (d: number) => {
    const k = keys[(keys.indexOf(current) + d + keys.length) % keys.length];
    window.location.search = `?variant=${k}`;
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,[contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });
  if (process.env.NODE_ENV === "production") return null;
  return (
    <div data-switcher className="fixed bottom-4 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-full bg-fuchsia-600 px-4 py-2 font-sans text-sm font-semibold text-white shadow-xl">
      <button onClick={() => go(-1)} aria-label="Previous variant">←</button>
      <span>
        {current} ({names[current]})
      </span>
      <button onClick={() => go(1)} aria-label="Next variant">→</button>
    </div>
  );
}

const ordered = (flags: Flag[]) => [...flags].sort((a, b) => b.points - a.points);

/* ---------------- A: Ledger ---------------- */
function Ledger({ r }: { r: InvoiceResult }) {
  const { invoice: inv, assessment: a, matched_payee: p } = r;
  return (
    <div className={`${plex.className} min-h-full bg-[#F4F1EA] text-[#1C1B19]`}>
      <header className="flex items-center justify-between border-b border-[#1C1B19]/15 px-10 py-4">
        <span className={`${serif.className} text-xl font-semibold`}>PayeeGuard</span>
        <nav className="flex gap-6 text-sm text-[#4A4740]">
          <span>Overview</span><span>Statement</span><span>Payees</span><span>Card audit</span>
          <span className="border-b-2 border-[#1C1B19] font-medium text-[#1C1B19]">Invoice check</span>
        </nav>
      </header>
      <main className="mx-auto grid max-w-6xl grid-cols-[1fr_22rem] gap-12 px-10 py-12">
        <section>
          <p className="text-sm uppercase tracking-[0.18em] text-[#4A4740]">Invoice {inv.invoice_number} · {inv.supplier_name}</p>
          <div className="mt-6 flex items-start gap-6">
            <div className="-rotate-2 rounded-sm border-[3px] border-[#B3261E] px-5 py-3 text-[#B3261E]">
              <p className={`${serif.className} text-4xl font-bold uppercase leading-none tracking-wide`}>✕ Do not pay</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em]">High risk · {a.flags.length} of 8 checks failed</p>
            </div>
          </div>
          <h1 className={`${serif.className} mt-8 max-w-2xl text-[2.1rem] leading-tight`}>{r.summary}</h1>
          <p className="mt-3 text-[#4A4740]">
            Matched to <b className="text-[#1C1B19]">{p?.canonical_name}</b>, paid {p?.txn_count} times before.
          </p>

          <div className="mt-10 border-t-2 border-[#1C1B19]">
            <div className={`${plexMono.className} grid grid-cols-[1.4fr_1fr_1fr] border-b border-[#1C1B19]/30 py-2 text-xs uppercase tracking-wider text-[#4A4740]`}>
              <span>What we checked</span><span>Previously</span><span>This invoice</span>
            </div>
            {ordered(a.flags).map((f) => (
              <div key={f.rule_id} className="grid grid-cols-[1.4fr_1fr_1fr] gap-4 border-b border-[#1C1B19]/15 py-4">
                <div>
                  <p className="font-semibold">
                    <span className={f.severity === "high" ? "text-[#B3261E]" : "text-[#8A5A00]"}>{f.severity === "high" ? "✕" : "!"}</span>{" "}
                    {SHORT[f.rule_id]} <span className="ml-1 text-xs font-medium uppercase tracking-wider text-[#4A4740]">{f.severity}</span>
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#4A4740]">{f.message}</p>
                </div>
                <p className={`${plexMono.className} text-sm`}>{f.evidence.previously ?? "—"}</p>
                <p className={`${plexMono.className} text-sm text-[#B3261E] underline decoration-[#B3261E]/40 decoration-wavy underline-offset-4`}>{f.evidence.this_invoice ?? "—"}</p>
              </div>
            ))}
          </div>
        </section>
        <aside className="space-y-6">
          <div className="border border-[#1C1B19]/20 bg-[#FBFAF6] p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-[#4A4740]">Amount requested</p>
            <p className={`${plexMono.className} mt-1 text-3xl`}>{money(inv.amount ?? 0)}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[#4A4740]">Issued</dt><dd>{inv.issue_date && shortDate(inv.issue_date)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#4A4740]">Due</dt><dd>{inv.due_date && shortDate(inv.due_date)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#4A4740]">From</dt><dd className={plexMono.className}>{inv.sender_domain}</dd></div>
            </dl>
          </div>
          <button className="w-full bg-[#1C1B19] px-5 py-3.5 text-left font-medium text-[#F4F1EA]">Verify with Acme Print Ltd →<span className="block text-xs font-normal opacity-70">Drafts an email to the address in your records</span></button>
          <p className="text-sm leading-relaxed text-[#4A4740]">Rules decided this verdict. Nothing has been paid or sent.</p>
        </aside>
      </main>
    </div>
  );
}

/* ---------------- B: Instrument ---------------- */
function Instrument({ r }: { r: InvoiceResult }) {
  const { invoice: inv, assessment: a, matched_payee: p } = r;
  const failed = new Map(a.flags.map((f) => [f.rule_id, f]));
  return (
    <div className={`${schibsted.className} min-h-full bg-[#0D1214] text-[#DCE3E5]`}>
      <div className="flex min-h-full">
        <nav className="w-16 shrink-0 border-r border-white/10 py-5 text-center text-[10px] uppercase tracking-widest text-white/50">
          <div className="mx-auto mb-8 h-7 w-7 rounded-md bg-[#E8F0F2]" />
          {["Home", "Ledger", "Payees", "Card", "Check"].map((n, i) => (
            <p key={n} className={`py-3 ${i === 4 ? "text-white" : ""}`}>{n}</p>
          ))}
        </nav>
        <main className="flex-1">
          <div className="flex items-center gap-6 bg-[#E5484D] px-8 py-6 text-[#160607]">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#160607] text-3xl text-[#E5484D]">✕</span>
            <div>
              <p className="text-4xl font-extrabold uppercase tracking-tight">High risk · stop</p>
              <p className="text-base font-medium">{a.flags.length} of 8 checks failed on {inv.supplier_name} {inv.invoice_number}</p>
            </div>
            <span className={`${jetMono.className} ml-auto text-3xl`}>{money(inv.amount ?? 0)}</span>
          </div>
          <div className="grid grid-cols-[1fr_20rem] gap-8 p-8">
            <section>
              <p className="text-lg text-white">{r.summary}</p>
              <div className="mt-6 space-y-4">
                {ordered(a.flags).map((f) => (
                  <div key={f.rule_id} className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
                    <div className="flex items-center gap-3">
                      <span className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${f.severity === "high" ? "bg-[#E5484D] text-[#160607]" : "bg-[#FFB224] text-[#1F1300]"}`}>
                        {f.severity === "high" ? "✕ High" : "! Medium"}
                      </span>
                      <p className="font-bold text-white">{SHORT[f.rule_id]}</p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{f.message}</p>
                    {(f.evidence.previously || f.evidence.this_invoice) && (
                      <div className={`${jetMono.className} mt-3 rounded bg-black/40 p-3 text-sm leading-7`}>
                        <p className="text-[#46A758]">− previously &nbsp; {f.evidence.previously}</p>
                        <p className="text-[#FF6369]">+ this invoice {f.evidence.this_invoice}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
            <aside>
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">8 checks</p>
              <ul className="mt-3 divide-y divide-white/10 rounded-lg border border-white/10">
                {CHECKS.map(([id, label]) => {
                  const f = failed.get(id);
                  return (
                    <li key={id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                      <span className={`w-5 text-center font-bold ${f ? (f.severity === "high" ? "text-[#FF6369]" : "text-[#FFB224]") : "text-[#46A758]"}`}>{f ? (f.severity === "high" ? "✕" : "!") : "✓"}</span>
                      <span className={f ? "text-white" : "text-white/60"}>{label}</span>
                      <span className="ml-auto text-xs uppercase text-white/50">{f ? "fail" : "pass"}</span>
                    </li>
                  );
                })}
              </ul>
              <button className="mt-6 w-full rounded-lg bg-[#E8F0F2] px-5 py-3 font-bold text-[#0D1214]">Verify with supplier</button>
              <p className="mt-3 text-xs leading-relaxed text-white/50">Ledger match: {p?.canonical_name} · {p?.txn_count} payments · domain {p?.known_domains[0]}</p>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ---------------- C: Plain answer ---------------- */
function Plain({ r }: { r: InvoiceResult }) {
  const { invoice: inv, assessment: a, matched_payee: p } = r;
  return (
    <div className={`${publicSans.className} min-h-full bg-white text-[#14161A]`}>
      <header className="flex items-center gap-8 border-b border-[#E6E8EC] px-10 py-5 text-sm">
        <span className={`${bricolage.className} text-lg font-bold`}>PayeeGuard</span>
        <span className="text-[#5B616E]">Dashboard</span><span className="text-[#5B616E]">Payees</span><span className="text-[#5B616E]">Spend</span>
        <span className="font-semibold">Check an invoice</span>
      </header>
      <main className="mx-auto max-w-4xl px-10 py-14">
        <div className="flex gap-6 border-l-8 border-[#C8102E] pl-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#FCE8EA] px-3 py-1 text-sm font-semibold text-[#9B0C23]">
              <span aria-hidden>✕</span> High risk · {inv.invoice_number} · {money(inv.amount ?? 0)}
            </p>
            <h1 className={`${bricolage.className} mt-4 text-[3.4rem] font-extrabold leading-[1.02] tracking-tight`}>
              Don&apos;t pay this yet.
            </h1>
            <p className="mt-3 max-w-2xl text-xl leading-relaxed text-[#3A3F4A]">
              It says it&apos;s from {p?.canonical_name}, but it doesn&apos;t match the {p?.txn_count} payments you&apos;ve made to them before.
            </p>
          </div>
        </div>

        <h2 className="mt-14 text-sm font-semibold uppercase tracking-wider text-[#5B616E]">Why</h2>
        <ol className="mt-3 divide-y divide-[#E6E8EC] border-y border-[#E6E8EC]">
          {ordered(a.flags).map((f, i) => (
            <li key={f.rule_id} className="grid grid-cols-[2rem_1fr_auto] gap-4 py-5">
              <span className={`${bricolage.className} text-2xl font-bold text-[#9AA0AB]`}>{i + 1}</span>
              <div>
                <p className="text-lg font-semibold">{SHORT[f.rule_id]}</p>
                <p className="mt-1 text-[#3A3F4A]">{f.message}</p>
                {f.evidence.previously && (
                  <p className="mt-3 flex flex-wrap gap-2 text-sm">
                    <span className="rounded-md bg-[#EEF1F4] px-2.5 py-1">Before: {f.evidence.previously}</span>
                    <span className="rounded-md bg-[#FCE8EA] px-2.5 py-1 font-medium text-[#9B0C23]">Now: {f.evidence.this_invoice}</span>
                  </p>
                )}
              </div>
              <span className={`h-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${f.severity === "high" ? "bg-[#FCE8EA] text-[#9B0C23]" : "bg-[#FFF1D6] text-[#7A4A00]"}`}>
                {f.severity === "high" ? "✕ Serious" : "! Worth checking"}
              </span>
            </li>
          ))}
        </ol>

        <h2 className="mt-14 text-sm font-semibold uppercase tracking-wider text-[#5B616E]">What to do now</h2>
        <div className="mt-3 grid grid-cols-3 gap-4">
          {[
            ["Hold the payment", "Don't pay until you've spoken to them."],
            [`Call ${p?.canonical_name}`, "Use a number you already have, never one on the invoice."],
            ["Send the check email", "We draft it to the address in your records."],
          ].map(([t, d], i) => (
            <div key={t} className="rounded-xl border border-[#E6E8EC] p-5">
              <p className={`${bricolage.className} text-3xl font-bold text-[#C8102E]`}>{i + 1}</p>
              <p className="mt-2 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-[#5B616E]">{d}</p>
            </div>
          ))}
        </div>
        <button className="mt-6 rounded-lg bg-[#14161A] px-6 py-3 font-semibold text-white">Draft the email to {p?.canonical_name}</button>
      </main>
    </div>
  );
}
