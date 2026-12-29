"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/upload", label: "Upload Statement" },
  { href: "/payees", label: "Payees" },
  { href: "/audit", label: "Spend Audit" },
  { href: "/invoices", label: "Invoice Check" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    // A top bar with a scrolling row of links on phones; a sidebar from the md breakpoint up.
    <aside className="shrink-0 border-b border-slate-200 bg-slate-50 p-3 md:w-56 md:border-r md:border-b-0 md:p-4">
      <div className="mb-3 flex items-center gap-2 px-2 md:mb-8">
        <Logo />
        <div>
          <p className="text-lg font-bold leading-tight text-slate-900">PayeeGuard</p>
          <p className="text-xs text-slate-500">Every pound leaving, checked.</p>
        </div>
      </div>
      <nav className="-mx-1 flex gap-1 overflow-x-auto px-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
                active ? "bg-emerald-600 text-white" : "text-slate-700 hover:bg-slate-200"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
