"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/Footer";
import { TopNav } from "@/components/TopNav";

/** The app's frame. The /welcome landing page brings its own header and footer. */
export function AppShell({ children }: { children: React.ReactNode }) {
  if (usePathname() === "/welcome") return <>{children}</>;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-sheet focus:px-3 focus:py-2">
        Skip to content
      </a>
      <TopNav />
      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-8 md:px-10 md:pt-12">
        {children}
      </main>
      <Footer />
    </>
  );
}
