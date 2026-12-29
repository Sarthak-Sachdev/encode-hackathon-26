"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

export function Footer() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // Deliberately faint: it's for whoever is presenting, to start a take from an empty database
  // (the same state as `make demo`). The shot list begins by uploading the statement.
  async function resetDemo() {
    if (!window.confirm("Reset the demo? This deletes every statement, invoice and draft.")) return;
    setBusy(true);
    try {
      await api("/api/demo/reset?load=false", { method: "POST" });
      router.push("/upload");
      router.refresh();
    } catch (e) {
      window.alert(`Reset failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
      <p>Your files are processed for you only. Account numbers are masked before AI processing.</p>
      <button onClick={resetDemo} disabled={busy} className="text-slate-300 hover:text-slate-500">
        {busy ? "Resetting…" : "Reset demo"}
      </button>
    </footer>
  );
}
