"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
    <aside className="w-56 shrink-0 border-r border-slate-200 bg-slate-50 p-4">
      <div className="mb-8 px-2">
        <p className="text-lg font-bold text-slate-900">PayeeGuard</p>
        <p className="text-xs text-slate-500">Every pound leaving, checked.</p>
      </div>
      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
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
