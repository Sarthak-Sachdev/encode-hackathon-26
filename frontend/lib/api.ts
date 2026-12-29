export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init);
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
