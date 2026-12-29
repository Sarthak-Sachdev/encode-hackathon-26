"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleSlash, OctagonX, TrendingUp } from "lucide-react";
import { DraftModal } from "@/components/DraftModal";
import { EmptyState } from "@/components/EmptyState";
import {
  ErrorNote,
  Figures,
  PageHeader,
  PageSkeleton,
  SectionTitle,
} from "@/components/Page";
import { Tag } from "@/components/Risk";
import { Segmented } from "@/components/Segmented";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  api,
  money,
  shortDate,
  wholePounds,
  type AuditSummary,
  type DraftRequest,
  type OverlapSuggestions,
  type Subscription,
  type Utility,
} from "@/lib/api";
import { cn } from "@/lib/utils";

type Audit = { subscriptions: Subscription[]; utilities: Utility[] };

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "breached", label: "Breached", test: (s: Subscription) => !!s.breach },
  {
    key: "rises",
    label: "Price rises",
    test: (s: Subscription) => !!s.price_rise,
  },
  {
    key: "unused",
    label: "Unused",
    test: (s: Subscription) => s.likely_unused,
  },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

export default function AuditPage() {
  const [audit, setAudit] = useState<Audit | null>(null);
  const [summary, setSummary] = useState<AuditSummary | null>(null);
  const [overlaps, setOverlaps] = useState<OverlapSuggestions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [drafting, setDrafting] = useState<{
    request: DraftRequest;
    title: string;
  } | null>(null);

  const load = useCallback(
    () =>
      Promise.all([
        api<Audit>("/api/audit/subscriptions"),
        api<AuditSummary>("/api/audit/summary"),
      ])
        .then(([a, s]) => {
          setAudit(a);
          setSummary(s);
        })
        .catch((e) => setError(String(e.message ?? e))),
    [],
  );

  useEffect(() => {
    load();
    // Loaded separately: with the AI on this can take a few seconds, and it's only a suggestion.
    api<OverlapSuggestions>("/api/audit/overlaps")
      .then(setOverlaps)
      .catch((e) => {
        console.error("Overlap suggestions unavailable", e);
        setOverlaps(null);
      });
  }, [load]);

  async function mark(s: Subscription, used: boolean | null) {
    try {
      await api(`/api/audit/subscriptions/${s.payee_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ used }),
      });
      await load();
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  }

  if (error)
    return (
      <div>
        <PageHeader title="Spend Audit" />
        <div className="mt-6">
          <ErrorNote>{error}</ErrorNote>
        </div>
      </div>
    );
  if (!audit || !summary)
    return <PageSkeleton label="Loading the spend audit…" />;
  if (audit.subscriptions.length === 0) {
    return (
      <div>
        <PageHeader title="Spend Audit">
          Who has your card? Every vendor billing the business, from your
          statement.
        </PageHeader>
        <EmptyState>
          No subscriptions found yet. Once you upload a statement, every vendor
          billing your card shows up here.
        </EmptyState>
      </div>
    );
  }

  const subs = audit.subscriptions;
  const top = subs.slice(0, 10);
  const shown = subs.filter(FILTERS.find((f) => f.key === filter)!.test);

  return (
    <div>
      <PageHeader title="Spend Audit">
        Who has your card? Every subscription billing the business, from your
        statement.
      </PageHeader>

      <div className="mt-8">
        <Figures
          items={[
            {
              label: "Subscription spend",
              value: money(summary.monthly_subscription_spend),
              note: "a month, on card billers",
            },
            {
              label: "Subscriptions",
              value: String(summary.subscription_count),
              note: `${summary.price_rise_count} with a price rise`,
            },
            {
              label: "Breached vendors",
              value: String(summary.breached_count),
              note: "still hold your card details",
              tone: summary.breached_count ? "risk" : undefined,
            },
            {
              label: "Could save",
              value: `${wholePounds(summary.annualised_savings)}/yr`,
              note: `${summary.likely_unused_count} likely unused · ${money(summary.potential_monthly_savings)}/mo`,
            },
          ]}
        />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="attention">
          <SectionTitle id="attention">Needs attention</SectionTitle>
          <ul className="mt-3 border-t border-ink">
            {subs
              .filter((s) => s.breach)
              .map((s) => (
                <Attention
                  key={`b${s.payee_id}`}
                  icon={OctagonX}
                  tone="text-risk"
                  word="Breached"
                  text={s.breach!.message}
                />
              ))}
            {subs
              .filter((s) => s.price_rise)
              .map((s) => (
                <Attention
                  key={`p${s.payee_id}`}
                  icon={TrendingUp}
                  tone="text-caution"
                  word="Price rise"
                  text={s.price_rise!.message}
                />
              ))}
            {summary.likely_unused_count > 0 && (
              <Attention
                icon={CircleSlash}
                tone="text-ink-2"
                word="Unused?"
                text={`${summary.likely_unused_count} tools look unused, costing ${money(summary.potential_monthly_savings)} a month. Confirm each one in the table below.`}
              />
            )}
          </ul>
        </section>

        <section aria-labelledby="top-vendors">
          <SectionTitle id="top-vendors">Biggest card billers</SectionTitle>
          <p className="mt-1 text-sm text-ink-3">Per month, top {top.length}</p>
          <ul className="mt-3 space-y-2">
            {top.map((s) => (
              <li
                key={s.payee_id}
                className="grid grid-cols-[8.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm"
              >
                <span className="flex items-center gap-1 truncate">
                  {s.name}
                  {s.price_rise && (
                    <TrendingUp
                      className="size-3.5 shrink-0 text-caution"
                      aria-label="price rise"
                    />
                  )}
                </span>
                <span className="h-2 bg-sunken" aria-hidden="true">
                  <span
                    className="block h-2 bg-ink-2"
                    style={{
                      width: `${(s.monthly_cost / top[0].monthly_cost) * 100}%`,
                    }}
                  />
                </span>
                <span className="text-right font-mono tabular-nums">
                  {money(s.monthly_cost)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-14" aria-labelledby="all-subs">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle id="all-subs">Every subscription</SectionTitle>
          <div className="-mx-4 max-w-[calc(100%+2rem)] overflow-x-auto px-4 sm:mx-0 sm:max-w-full sm:px-0">
            <Segmented
              label="Show"
              value={filter}
              onSelect={setFilter}
              options={FILTERS.map((f) => ({
                key: f.key,
                label: (
                  <>
                    {f.label}{" "}
                    <span className="font-mono text-ink-3">
                      {subs.filter(f.test).length}
                    </span>
                  </>
                ),
              }))}
            />
          </div>
        </div>
        <div className="mt-4 border-t-2 border-ink">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Vendor</TableHead>
                <TableHead className="text-right">Per month</TableHead>
                <TableHead>Next charge</TableHead>
                <TableHead>What we noticed</TableHead>
                <TableHead>Still used?</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((s) => (
                <TableRow key={s.payee_id} className="align-top">
                  <TableCell className="whitespace-normal">
                    <p className="font-medium">{s.name}</p>
                    {s.likely_unused && s.user_marked === null && (
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-2">
                        Looks unused, please confirm.{" "}
                        {s.unused_reasons.join(" ")}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-mono tabular-nums">
                      {money(s.monthly_cost)}
                    </span>
                    <span className="block text-xs text-ink-3 capitalize">
                      {s.cadence}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-ink-2">
                    {s.next_charge ? shortDate(s.next_charge) : "—"}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <ul className="space-y-1 text-sm">
                      {s.breach && (
                        <Noticed icon={OctagonX} tone="text-risk">
                          Breached {s.breach.breach_date}
                        </Noticed>
                      )}
                      {s.price_rise && (
                        <Noticed icon={TrendingUp} tone="text-caution">
                          Up {s.price_rise.percent}%{" "}
                          <span className="font-mono text-ink-2">
                            {money(s.price_rise.from)} →{" "}
                            {money(s.price_rise.to)}
                          </span>
                        </Noticed>
                      )}
                      {s.likely_unused && (
                        <Noticed icon={CircleSlash} tone="text-ink-2">
                          Likely unused
                        </Noticed>
                      )}
                    </ul>
                    {(s.overlaps_with || s.after_trial) && (
                      <p className="mt-1.5 flex flex-wrap gap-1">
                        {s.overlaps_with && (
                          <Tag>Overlaps with {s.overlaps_with}</Tag>
                        )}
                        {s.after_trial && <Tag>Paid after a £1 trial</Tag>}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Segmented
                      size="sm"
                      label={`Is ${s.name} still used?`}
                      value={s.user_marked}
                      onSelect={(key) =>
                        mark(s, s.user_marked === key ? null : key === "used")
                      }
                      options={[
                        {
                          key: "used",
                          label: "Used",
                          title:
                            s.user_marked === "used"
                              ? "Click again to clear"
                              : "Mark as used",
                        },
                        {
                          key: "unused",
                          label: "Not used",
                          title:
                            s.user_marked === "unused"
                              ? "Click again to clear"
                              : "Mark as not used",
                        },
                      ]}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1.5">
                      {(s.likely_unused || s.price_rise) && (
                        <Button
                          variant="link"
                          size="sm"
                          className="h-auto p-0"
                          onClick={() =>
                            setDrafting({
                              request: {
                                type: "cancel_subscription",
                                payee_id: s.payee_id,
                              },
                              title: s.name,
                            })
                          }
                        >
                          Draft cancellation
                        </Button>
                      )}
                      {(s.breach || s.user_marked === "unused") && (
                        <Button
                          variant="link"
                          size="sm"
                          className="h-auto p-0"
                          onClick={() =>
                            setDrafting({
                              request: {
                                type: "gdpr_delete",
                                payee_id: s.payee_id,
                              },
                              title: s.name,
                            })
                          }
                        >
                          Draft data-deletion request
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-2">
        <section aria-labelledby="utilities">
          <SectionTitle id="utilities" note="not counted above">
            Utilities
          </SectionTitle>
          <ul className="mt-3 border-t border-ink text-sm">
            {audit.utilities.map((u) => (
              <li
                key={u.payee_id}
                className="flex justify-between border-b border-rule py-2.5"
              >
                <span>{u.name}</span>
                <span className="font-mono text-ink-2 tabular-nums">
                  about {money(u.typical_monthly_cost)}/mo
                </span>
              </li>
            ))}
          </ul>
        </section>
        {overlaps && overlaps.groups.length > 0 && (
          <section aria-labelledby="overlaps">
            <SectionTitle
              id="overlaps"
              note={
                overlaps.source === "llm"
                  ? "AI suggestion"
                  : "from the overlap rules"
              }
            >
              Tools that overlap
            </SectionTitle>
            <ul className="mt-3 border-t border-ink text-sm">
              {overlaps.groups.map((g) => (
                <li
                  key={g.tools.join()}
                  className="border-b border-rule py-2.5"
                >
                  <p className="font-medium">{g.tools.join(" · ")}</p>
                  <p className="mt-0.5 text-ink-2">{g.reason}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {drafting && (
        <DraftModal
          request={drafting.request}
          title={drafting.title}
          onClose={() => setDrafting(null)}
        />
      )}
    </div>
  );
}

function Attention({
  icon: Icon,
  tone,
  word,
  text,
}: {
  icon: typeof OctagonX;
  tone: string;
  word: string;
  text: string;
}) {
  return (
    <li className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 border-b border-rule py-3 text-sm max-sm:grid-cols-1 max-sm:gap-1">
      <span
        className={cn("inline-flex items-center gap-1.5 font-semibold", tone)}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {word}
      </span>
      <span className="leading-relaxed">{text}</span>
    </li>
  );
}

function Noticed({
  icon: Icon,
  tone,
  children,
}: {
  icon: typeof OctagonX;
  tone: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-1.5">
      <Icon
        className={cn("mt-0.5 size-3.5 shrink-0", tone)}
        aria-hidden="true"
      />
      <span className={cn("font-medium", tone)}>{children}</span>
    </li>
  );
}
