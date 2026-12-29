import Link from "next/link";

/** Shown on pages that need a statement before they have anything to say. */
export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-8 text-center">
      <p className="text-lg font-semibold text-slate-800">Upload a statement to get started</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">{children}</p>
      <Link
        href="/upload"
        className="mt-4 inline-block rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Upload a statement
      </Link>
    </div>
  );
}
