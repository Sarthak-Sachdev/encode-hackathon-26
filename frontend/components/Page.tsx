import { OctagonX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Page title + one plain sentence saying what the page is for. */
export function PageHeader({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">{title}</h1>
        {children && <p className="mt-2 max-w-2xl text-lg text-ink-2">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionTitle({ id, children, note }: { id?: string; children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <h2 id={id} className="font-serif text-2xl font-semibold">
      {children}
      {note && <span className="ml-2 font-sans text-sm font-normal text-ink-3">{note}</span>}
    </h2>
  );
}

/** A row of figures set like the totals line of a ledger: ruled, not boxed. */
export function Figures({ items }: { items: { label: string; value: string; note?: React.ReactNode; tone?: "risk" | "caution" }[] }) {
  return (
    <dl className="grid grid-cols-2 border-y-2 border-ink lg:grid-cols-4">
      {items.map((f, i) => (
        <div
          key={f.label}
          className={cn(
            "border-rule py-4 lg:px-5 lg:first:pl-0",
            i % 2 === 1 && "border-l pl-4", // right column on phones
            i >= 2 && "border-t lg:border-t-0", // second row on phones
            i === 2 && "lg:border-l",
          )}
        >
          <dt className="text-sm text-ink-3">{f.label}</dt>
          <dd className={cn("mt-1 font-mono text-[1.65rem] leading-tight tabular-nums", f.tone === "risk" && "text-risk", f.tone === "caution" && "text-caution")}>
            {f.value}
          </dd>
          {f.note && <dd className="mt-1 text-sm text-ink-2">{f.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="flex gap-2 rounded-sm border border-risk/40 bg-risk-tint p-4 text-sm text-risk">
      <OctagonX className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Loading placeholder shaped like a page: header, figures line, table rows. */
export function PageSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-4">
        <Skeleton className="h-10 w-64 bg-sunken" />
        <Skeleton className="h-6 w-full max-w-xl bg-sunken" />
        <Skeleton className="mt-8 h-24 w-full bg-sunken" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-10 w-full bg-sunken" />
        ))}
      </div>
    </div>
  );
}
