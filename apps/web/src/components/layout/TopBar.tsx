"use client";

import { useAuth } from "@/context/auth.context";
import { Button } from "@/components/ui/Button";

export const TopBar = () => {
  const { user, logout } = useAuth();

  try {
    return (
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
        <div>
          <p className="text-sm text-slate-500">Welcome back</p>
          <p className="text-base font-semibold">{user?.name ?? ""}</p>
        </div>
        <Button variant="ghost" onClick={logout}>
          Logout
        </Button>
      </div>
    );
  } catch (error) {
    return null;
  }
};
