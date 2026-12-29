import { CircleCheck, OctagonX, TriangleAlert, Info, type LucideIcon } from "lucide-react";
import type { Flag, Verdict } from "@/lib/api";
import { cn } from "@/lib/utils";

/** The 8 deterministic checks (backend/app/invoice/risk_rules.py), named for people. */
export const CHECKS: { id: string; passed: string; failed: string }[] = [
  { id: "BANK_DETAILS_CHANGED", passed: "Bank details match history", failed: "Bank details changed" },
  { id: "LOOKALIKE_DOMAIN", passed: "Sender domain is genuine", failed: "Look-alike email domain" },
  { id: "DOMAIN_MISMATCH", passed: "Sender matches the supplier", failed: "Unexpected sender" },
  { id: "NEW_PAYEE_HIGH_VALUE", passed: "Known payee, or a small amount", failed: "New payee, large amount" },
  { id: "AMOUNT_ANOMALY", passed: "Usual amount for this supplier", failed: "Unusual amount" },
  { id: "URGENCY_LANGUAGE", passed: "No pressure to pay fast", failed: "Pressure to pay fast" },
  { id: "DUPLICATE_INVOICE", passed: "Not already paid", failed: "Possible duplicate" },
  { id: "FREEMAIL_SENDER", passed: "Sent from a business address", failed: "Sent from a free email address" },
];
export const checkName = (ruleId: string) => CHECKS.find((c) => c.id === ruleId)?.failed ?? ruleId;

export const VERDICT: Record<Verdict, { label: string; Icon: LucideIcon; text: string; tint: string }> = {
  safe: { label: "Safe to pay", Icon: CircleCheck, text: "text-safe", tint: "bg-safe-tint" },
  caution: { label: "Caution", Icon: TriangleAlert, text: "text-caution", tint: "bg-caution-tint" },
  high_risk: { label: "High risk", Icon: OctagonX, text: "text-risk", tint: "bg-risk-tint" },
};

export const SEVERITY: Record<Flag["severity"], { label: string; Icon: LucideIcon; text: string }> = {
  high: { label: "Serious", Icon: OctagonX, text: "text-risk" },
  medium: { label: "Worth checking", Icon: TriangleAlert, text: "text-caution" },
  low: { label: "Note", Icon: Info, text: "text-ink-2" },
};

/** A compact verdict for lists: icon + word in the verdict's colour. Never colour alone. */
export function VerdictTag({ verdict, className }: { verdict: Verdict; className?: string }) {
  const v = VERDICT[verdict];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap", v.text, className)}>
      <v.Icon className="size-4" aria-hidden="true" />
      {v.label}
    </span>
  );
}

/** Tag for things that aren't verdicts (categories, cadence): neutral by rule, colour is for risk only. */
export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block rounded-xs border border-rule px-1.5 py-px text-xs whitespace-nowrap text-ink-2", className)}>
      {children}
    </span>
  );
}
