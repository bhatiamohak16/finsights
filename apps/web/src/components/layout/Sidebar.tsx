"use client";

import Link from "next/link";
import { LayoutDashboard, Wallet, LineChart, PiggyBank } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/analytics", label: "Analytics", icon: LineChart },
  { href: "/budgets", label: "Budgets", icon: PiggyBank }
];

export const Sidebar = () => {
  try {
    return (
      <aside className="hidden h-screen w-60 flex-col gap-4 border-r border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950 md:flex">
        <h1 className="text-xl font-bold text-primary">FinSight</h1>
        <nav className="flex flex-1 flex-col gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
    );
  } catch (error) {
    return null;
  }
};
