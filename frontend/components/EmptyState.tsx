import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Shown on pages that need a statement before they have anything to say. */
export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-10 border-t-2 border-ink pt-8">
      <p className="font-serif text-2xl font-semibold">Upload a statement to get started</p>
      <p className="mt-2 max-w-xl text-ink-2">{children}</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button asChild size="lg">
          <Link href="/upload">Upload a statement</Link>
        </Button>
        <span className="text-sm text-ink-3">No statement to hand? The upload page can load a fictional demo one.</span>
      </div>
    </div>
  );
}
