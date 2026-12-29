"use client";

import { PageHeader } from "@/components/Page";
import { StatementUpload } from "@/components/StatementUpload";

export default function UploadPage() {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div>
        <PageHeader title="Upload statement">
          Export a CSV from your business bank. PayeeGuard groups every payment into payees, spots recurring charges and remembers
          which bank account each supplier uses.
        </PageHeader>
        <div className="mt-8">
          <StatementUpload />
        </div>
      </div>
      <aside className="text-sm leading-relaxed text-ink-2 lg:pt-3">
        <h2 className="font-serif text-lg font-semibold text-ink">What happens to the file</h2>
        <ol className="mt-3 space-y-3 border-t border-ink pt-3">
          <li>Account numbers are cut to their last 4 digits as soon as the file arrives.</li>
          <li>
            Each line is matched to a payee, so <span className="font-mono text-xs">NOTION.SO</span> and{" "}
            <span className="font-mono text-xs">PAYPAL *NOTIONLABS</span> both become Notion.
          </li>
          <li>Repeat charges become subscriptions on Spend Audit; supplier bank details become the record Invoice Check compares against.</li>
        </ol>
      </aside>
    </div>
  );
}
