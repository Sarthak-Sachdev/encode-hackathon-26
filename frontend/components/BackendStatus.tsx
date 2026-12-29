"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type Health = { status: string; llm: "enabled" | "disabled" };

/** A quiet status line for the footer: is the server up, and is the AI on or in fallback mode? */
export function BackendStatus() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api<Health>("/api/health").then(setHealth).catch(() => setError(true));
  }, []);

  if (error) return <Item ok={false}>Backend: unreachable. Is it running on port 8000?</Item>;
  if (!health) return <Item ok={null}>Backend: checking…</Item>;
  return (
    <>
      <Item ok>Backend: OK</Item>
      <Item ok={health.llm === "enabled" ? true : null}>
        AI: {health.llm === "enabled" ? "on" : "off (rule-based fallback)"}
      </Item>
    </>
  );
}

function Item({ ok, children }: { ok: boolean | null; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", ok === true ? "bg-safe" : ok === false ? "bg-risk" : "bg-ink-3")}
      />
      {children}
    </span>
  );
}
