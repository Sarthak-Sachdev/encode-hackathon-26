"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { BackendStatus } from "@/components/BackendStatus";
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
    <footer className="mt-16 border-t border-rule">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-6 text-xs text-ink-3 md:flex-row md:items-center md:justify-between md:px-10">
        <p>Your files are processed for you only. Account numbers are masked before AI processing.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <BackendStatus />
          <Link href="/welcome" className="py-2 underline-offset-2 hover:text-ink hover:underline sm:py-0">
            About PayeeGuard
          </Link>
          <button onClick={resetDemo} disabled={busy} className="py-2 underline-offset-2 hover:text-ink hover:underline sm:py-0">
            {busy ? "Resetting…" : "Reset demo"}
          </button>
        </div>
      </div>
    </footer>
  );
}
