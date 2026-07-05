"use client";

import Link from "next/link";
import { LayoutDashboard, Wallet, PlusCircle, LineChart } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/expenses?quickAdd=true", label: "Add", icon: PlusCircle },
  { href: "/analytics", label: "Analytics", icon: LineChart }
];

export const BottomNav = () => {
  try {
    return (
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 md:hidden">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="flex flex-col items-center gap-1">
            <link.icon size={20} />
            {link.label}
          </Link>
        ))}
      </nav>
    );
  } catch (error) {
    return null;
  }
};
