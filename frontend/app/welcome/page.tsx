import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarClock, CircleCheck, CircleSlash, OctagonX, TriangleAlert } from "lucide-react";
import FadeContent from "@/components/FadeContent";
import { Logo } from "@/components/Logo";
import { CHECKS } from "@/components/Risk";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "PayeeGuard: every pound leaving your business, checked",
  description: "PayeeGuard catches fraudulent invoices and unwanted card billers for small businesses, from the statements and invoices you already have.",
};

/** One section revealed once as it scrolls into view. FadeContent skips the motion under reduced motion. */
function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <FadeContent trigger="scroll" once duration={0.6} ease="power3.out" className={className}>
      {children}
    </FadeContent>
  );
}

export default function WelcomePage() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-4 py-5 md:px-10">
        <Link href="/welcome" className="flex items-center gap-2.5">
          <Logo />
          <span className="font-serif text-xl font-semibold tracking-tight">PayeeGuard</span>
        </Link>
        <Button asChild variant="outline">
          <Link href="/">Open the app</Link>
        </Button>
      </header>

      <main id="main" className="flex-1">
        {/* Hero: the promise on the left, the product's own verdict on the right. */}
        <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pt-10 pb-20 md:px-10 md:pt-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div>
            <h1 className="font-serif text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[3.4rem]">
              Every pound leaving your business,{" "}
              <span className="whitespace-nowrap">checked.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
              PayeeGuard checks each invoice against everything you have paid before, and shows every vendor billing your card. Built for
              small businesses with no finance team, from the bank statement and invoices you already have.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button asChild size="lg" className="h-11 px-5 text-[0.95rem]">
                <Link href="/">
                  Open PayeeGuard <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Link href="/upload" className="text-sm font-medium underline underline-offset-4 hover:no-underline">
                Try it with a fictional demo business
              </Link>
            </div>
          </div>
          <VerdictSpecimen />
        </section>

        <section className="border-y border-rule bg-sheet" aria-labelledby="problem">
          <Reveal className="mx-auto max-w-[1200px] px-4 py-20 md:px-10">
            <h2 id="problem" className="max-w-3xl font-serif text-3xl leading-tight font-semibold md:text-[2.4rem]">
              Small businesses leak money in two ways nobody is watching.
            </h2>
            <div className="mt-12 grid gap-12 md:grid-cols-2">
              <div className="border-t-2 border-ink pt-5">
                <h3 className="font-serif text-xl font-semibold">Invoices that copy a real supplier</h3>
                <p className="mt-3 leading-relaxed text-ink-2">
                  A fraudster sends an invoice that looks like one you pay every month, from a look-alike email address, with “new” bank
                  details. This is business email compromise.
                </p>
                <p className="mt-6 font-mono text-4xl tabular-nums">$2.77bn</p>
                <p className="mt-1 text-sm text-ink-2">
                  in business email compromise losses reported to the FBI in 2024.{" "}
                  <a
                    href="https://www.ic3.gov/AnnualReport/Reports/2024_IC3Report.pdf"
                    className="underline underline-offset-4 hover:no-underline"
                  >
                    FBI IC3 2024 report
                  </a>
                </p>
              </div>
              <div className="border-t-2 border-ink pt-5">
                <h3 className="font-serif text-xl font-semibold">Cards that vendors keep billing</h3>
                <p className="mt-3 leading-relaxed text-ink-2">
                  Prices creep up, free trials become full price, tools nobody opens keep charging, and when a vendor is breached nobody
                  remembers it holds the card.
                </p>
                <p className="mt-6 font-mono text-4xl tabular-nums">£981/yr</p>
                <p className="mt-1 text-sm text-ink-2">
                  on 5 tools that look unused, in the six-month statement of our fictional demo business, alongside 2 breached vendors
                  and 2 price rises.
                </p>
              </div>
            </div>
          </Reveal>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-20 md:px-10" aria-labelledby="features">
          <Reveal>
            <h2 id="features" className="max-w-3xl font-serif text-3xl leading-tight font-semibold md:text-[2.4rem]">
              One ledger of everyone you pay. Two ways to use it.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-14 lg:grid-cols-2">
            <Reveal>
              <h3 className="font-serif text-2xl font-semibold">Invoice Check</h3>
              <p className="mt-3 leading-relaxed text-ink-2">
                Drop in the invoice PDF and the email it came with. In seconds you get a verdict, the reasons, and the evidence: what you
                paid before next to what this invoice asks for.
              </p>
              <ul className="mt-6 border-t border-ink text-sm">
                {CHECKS.map((c) => (
                  <li key={c.id} className="flex items-center gap-2.5 border-b border-rule py-2.5">
                    <CircleCheck className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
                    {c.passed}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-3">The 8 checks. Rules decide the verdict, so every warning can show its evidence.</p>
            </Reveal>
            <Reveal>
              <h3 className="font-serif text-2xl font-semibold">Spend Audit</h3>
              <p className="mt-3 leading-relaxed text-ink-2">
                Upload a bank statement CSV. PayeeGuard finds every subscription on the card, what it costs a month, and which ones need
                you.
              </p>
              <ul className="mt-6 border-t border-ink text-sm">
                <AuditRow icon={<OctagonX className="size-4 text-risk" aria-hidden="true" />} word="Breached">
                  vendors that reported a data breach and still hold your card
                </AuditRow>
                <AuditRow icon={<TriangleAlert className="size-4 text-caution" aria-hidden="true" />} word="Price rise">
                  subscriptions that went up, and by how much
                </AuditRow>
                <AuditRow icon={<CircleSlash className="size-4 text-ink-2" aria-hidden="true" />} word="Unused?">
                  tools that look unused or overlap, for you to confirm
                </AuditRow>
                <AuditRow icon={<CalendarClock className="size-4 text-ink-2" aria-hidden="true" />} word="Next charge">
                  when each one bills you again
                </AuditRow>
              </ul>
              <p className="mt-3 text-sm text-ink-3">Every finding comes with a drafted cancellation or data-deletion email.</p>
            </Reveal>
          </div>
        </section>

        <section className="border-y border-rule bg-sheet" aria-labelledby="how">
          <Reveal className="mx-auto max-w-[1200px] px-4 py-20 md:px-10">
            <h2 id="how" className="font-serif text-3xl leading-tight font-semibold md:text-[2.4rem]">
              You stay in charge of the money.
            </h2>
            <ul className="mt-10 grid gap-10 md:grid-cols-3">
              <Step title="Rules decide">
                AI reads the invoice and drafts emails. Whether to pay is decided by fixed rules you can read, never by a model.
              </Step>
              <Step title="Nothing is sent">
                PayeeGuard drafts the email to the supplier’s address in your records. You check it and send it yourself.
              </Step>
              <Step title="Private by default">
                Account numbers are cut to their last 4 digits before any AI sees them. Without AI, every check still works.
              </Step>
            </ul>
          </Reveal>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-24 text-center md:px-10">
          <Reveal>
            <h2 className="font-serif text-3xl leading-tight font-semibold md:text-[2.6rem]">Check the next invoice before you pay it.</h2>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg" className="h-11 px-5 text-[0.95rem]">
                <Link href="/">
                  Open PayeeGuard <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Link href="/upload" className="text-sm font-medium underline underline-offset-4 hover:no-underline">
                Load the demo statement
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 px-4 py-6 text-xs text-ink-3 md:px-10">
          <p>PayeeGuard is a hackathon project. The demo business, its suppliers and its statement are fictional.</p>
          <p>Your files are processed for you only.</p>
        </div>
      </footer>
    </div>
  );
}

/** The product's real verdict for the demo's fraudulent invoice, set as a specimen. */
function VerdictSpecimen() {
  const rows = [
    { check: "Bank details changed", before: "20-45-77 ****7265", now: "04-00-75 ****4756" },
    { check: "Look-alike email domain", before: "acme.co.uk", now: "acme-prints.co.uk" },
  ];
  return (
    <figure className="rounded-sm border border-rule bg-sheet p-6 shadow-overlay md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="text-sm">
          <p className="font-medium">Acme Print Ltd</p>
          <p className="font-mono text-ink-3">ACME-2026-038</p>
        </div>
        <p className="font-mono text-xl tabular-nums">£1,330.80</p>
      </div>
      <div
        className="stamp-land mt-6 inline-block max-w-full rounded-xs border-[3px] border-risk px-4 py-2.5 text-risk [--stamp-rotate:-2deg]"
        style={{ transform: "rotate(var(--stamp-rotate))" }}
      >
        <p className="flex items-center gap-2 font-serif text-2xl leading-none font-bold tracking-wide uppercase md:text-3xl">
          <OctagonX className="size-6 shrink-0 md:size-7" strokeWidth={2.5} aria-hidden="true" />
          Do not pay yet
        </p>
        <p className="mt-1 text-[0.7rem] font-semibold tracking-[0.16em] uppercase">High risk · 3 of 8 checks failed</p>
      </div>
      <table className="mt-6 w-full border-t-2 border-ink text-left text-sm">
        <thead>
          <tr className="border-b border-rule font-mono text-xs tracking-wider text-ink-3 uppercase">
            <th className="py-2 pr-3 font-normal">Check</th>
            <th className="py-2 pr-3 font-normal">Previously</th>
            <th className="py-2 font-normal">This invoice</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.check} className="border-b border-rule align-top">
              <td className="py-2.5 pr-3 font-medium">{r.check}</td>
              <td className="py-2.5 pr-3 font-mono text-xs whitespace-nowrap">{r.before}</td>
              <td className="py-2.5 font-mono text-xs whitespace-nowrap text-risk underline decoration-risk/50 decoration-wavy underline-offset-4">{r.now}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="mt-4 text-xs text-ink-3">
        The verdict PayeeGuard gives a fake invoice in the demo: 6 earlier payments to Acme went to a different account.
      </figcaption>
    </figure>
  );
}

function AuditRow({ icon, word, children }: { icon: React.ReactNode; word: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[1.25rem_6.5rem_minmax(0,1fr)] items-start gap-2 border-b border-rule py-2.5">
      <span className="mt-0.5">{icon}</span>
      <span className="font-medium">{word}</span>
      <span className="text-ink-2">{children}</span>
    </li>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="border-t-2 border-ink pt-5">
      <p className="font-serif text-xl font-semibold">{title}</p>
      <p className="mt-3 leading-relaxed text-ink-2">{children}</p>
    </li>
  );
}
