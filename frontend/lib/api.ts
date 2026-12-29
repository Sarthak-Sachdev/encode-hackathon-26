export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch (e) {
    // fetch only throws when it gets no response at all: server down, wrong port, offline.
    console.error(`fetch ${path} failed`, e);
    throw new Error(`Can't reach the PayeeGuard server at ${API_URL}. Is the backend running (make dev)?`);
  }
  if (!res.ok) {
    // FastAPI errors carry a readable `detail`; show it rather than just the status.
    const detail = await res
      .json()
      .then((b) => (typeof b?.detail === "string" ? b.detail : ""))
      .catch(() => "");
    throw new Error(detail || `${init?.method ?? "GET"} ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type BankAccount = { sort_code: string; acct_last4: string };

export type Payee = {
  id: number;
  canonical_name: string;
  category: string;
  known_domains: string[];
  known_bank_accounts: BankAccount[];
  first_seen: string;
  last_seen: string;
  txn_count: number;
  typical_amount: number;
  amount_stddev: number;
  is_recurring: boolean;
  cadence: "weekly" | "monthly" | "annual" | null;
  next_expected_date: string | null;
  total_amount: number;
};

export type Transaction = {
  id: number;
  date: string;
  raw_description: string;
  amount: number;
  direction: "in" | "out";
  counterparty_sort_code: string | null;
  counterparty_account_masked: string | null;
};

export type PayeeDetail = Payee & {
  transactions: Transaction[];
  raw_descriptions: { raw_description: string; count: number }[];
};

export type IngestSummary = {
  file: string;
  rows_parsed: number;
  rows_new: number;
  rows_duplicate: number;
  rows_skipped: { line: number; reason: string }[];
  date_range: [string, string] | null;
  payee_count: number;
  normaliser: Record<string, number>;
};

const GBP = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
export const money = (n: number) => GBP.format(n);

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export type Verdict = "safe" | "caution" | "high_risk";

/** Shown next to every verdict colour, so the verdict never depends on colour alone. */
export const VERDICT_ICON: Record<Verdict, string> = { safe: "✓", caution: "!", high_risk: "✕" };

export type Flag = {
  rule_id: string;
  severity: "low" | "medium" | "high";
  points: number;
  message: string;
  evidence: { previously?: string; this_invoice?: string };
};

export type Invoice = {
  id: number;
  uploaded_at: string;
  file_name: string | null;
  sender_email: string | null;
  sender_domain: string | null;
  reply_to: string | null;
  email_subject: string;
  supplier_name: string | null;
  invoice_number: string | null;
  issue_date: string | null;
  due_date: string | null;
  amount: number | null;
  bank_sort_code: string | null;
  bank_account_masked: string | null;
  extraction_source: "llm" | "fallback";
  verified: boolean;
};

export type InvoiceResult = {
  invoice: Invoice;
  assessment: { verdict: Verdict; score: number; flags: Flag[] };
  summary: string;
  matched_payee: {
    id: number;
    canonical_name: string;
    txn_count: number;
    category: string;
    typical_amount: number | null;
    known_domains: string[];
    known_bank_accounts: BankAccount[];
  } | null;
};

export type InvoiceRow = {
  id: number;
  file_name: string | null;
  supplier_name: string | null;
  invoice_number: string | null;
  amount: number | null;
  uploaded_at: string;
  verified: boolean;
  verdict: Verdict | null;
};

export const wholePounds = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);

export type AuditSummary = {
  monthly_subscription_spend: number;
  subscription_count: number;
  breached_count: number;
  price_rise_count: number;
  likely_unused_count: number;
  potential_monthly_savings: number;
  annualised_savings: number;
};

export type Subscription = {
  payee_id: number;
  name: string;
  cadence: "weekly" | "monthly" | "annual";
  last_charge: number;
  monthly_cost: number;
  next_charge: string | null;
  first_seen: string;
  price_rise: { from: number; to: number; percent: number; month: string; message: string } | null;
  breach: { id: string; breach_date: string; data_types: string[]; message: string } | null;
  overlaps_with: string | null;
  after_trial: boolean;
  unused_reasons: string[];
  user_marked: "used" | "unused" | null;
  likely_unused: boolean;
};

export type Utility = {
  payee_id: number;
  name: string;
  cadence: string;
  typical_monthly_cost: number;
  next_charge: string | null;
};

export type OverlapSuggestions = { source: "llm" | "fallback"; groups: { tools: string[]; reason: string }[] };

export type ActionType = "verify_supplier" | "cancel_subscription" | "gdpr_delete";

export type ActionRow = {
  id: number;
  type: ActionType;
  to: string | null;
  subject: string;
  created_at: string;
  invoice_id: number | null;
  payee_id: number | null;
};

export type DraftRequest = { type: ActionType; invoice_id?: number; payee_id?: number };

export type DraftedEmail = {
  id: number;
  type: ActionType;
  to: string | null;
  to_note: string;
  blocked_domains: string[];
  subject: string;
  body: string;
  checklist: string[];
  notes: string[];
  source: "llm" | "fallback";
};
