"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Health = { status: string; llm: "enabled" | "disabled" };

export function BackendStatus() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api<Health>("/api/health").then(setHealth).catch(() => setError(true));
  }, []);

  if (error) {
    return <Badge tone="red">Backend: unreachable. Is it running on port 8000?</Badge>;
  }
  if (!health) return <Badge tone="slate">Backend: checking…</Badge>;
  return (
    <div className="flex gap-2">
      <Badge tone="green">Backend: OK</Badge>
      <Badge tone={health.llm === "enabled" ? "green" : "amber"}>
        AI: {health.llm === "enabled" ? "on" : "off (fallback mode)"}
      </Badge>
    </div>
  );
}

const TONES = {
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-800",
  slate: "bg-slate-100 text-slate-700",
};

function Badge({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${TONES[tone]}`}>{children}</span>;
}
