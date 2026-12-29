"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/invoices", label: "Invoice Check" },
  { href: "/audit", label: "Spend Audit" },
  { href: "/payees", label: "Payees" },
  { href: "/upload", label: "Upload Statement" },
];

export function TopNav() {
  const pathname = usePathname();
  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:gap-10 md:px-10 md:py-0">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 md:py-4" aria-label="PayeeGuard, Dashboard">
          <Logo />
          <span className="font-serif text-xl font-semibold tracking-tight">PayeeGuard</span>
        </Link>
        <nav
          aria-label="Main"
          className="-mx-4 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,black_85%,transparent)] md:mx-0 md:px-0 md:[mask-image:none]"
        >
          <ul className="flex gap-1 md:gap-6">
            {NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block whitespace-nowrap border-b-2 px-2 py-2 text-sm transition-colors md:px-0 md:py-5",
                      active ? "border-ink font-medium text-ink" : "border-transparent text-ink-2 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
