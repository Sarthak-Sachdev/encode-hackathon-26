"use client";

import Link from "next/link";
import { useState } from "react";
import { StatementUpload } from "@/components/StatementUpload";

export default function UploadPage() {
  const [done, setDone] = useState(false);
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Upload statement</h1>
      <p className="mt-1 text-slate-600">
        Export a CSV from your business bank. PayeeGuard groups every payment into payees, spots recurring charges and
        remembers which bank account each supplier uses.
      </p>
      <div className="mt-6">
        <StatementUpload onDone={() => setDone(true)} />
      </div>
      {done && (
        <Link
          href="/payees"
          className="mt-6 inline-block rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          View your payees →
        </Link>
      )}
    </div>
  );
}
