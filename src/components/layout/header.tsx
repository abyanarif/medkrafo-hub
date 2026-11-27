"use client";

import { Menu, Moon, Sun, LogOut, ShieldCheck } from "lucide-react";
import { useTheme } from "next-themes";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAdmin } from "@/lib/admin-context";
import { logoutAdmin } from "@/actions/admin";
import { toast } from "sonner";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, setTheme } = useTheme();
  const { isAdmin, setAdmin, refresh } = useAdmin();
  const [pending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAdmin();
      setAdmin(false);
      refresh();
      toast.info("Logout admin berhasil");
    });
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1" />

      {isAdmin && (
        <div className="flex items-center gap-2">
          <Badge className="bg-emerald-600 text-white hover:bg-emerald-700">
            <ShieldCheck className="mr-1 h-3 w-3" />
            Admin Aktif
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={pending}
            className="text-xs"
          >
            <LogOut className="mr-1 h-3 w-3" />
            Logout
          </Button>
        </div>
      )}

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        <Sun className="h-4 w-4 scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
        <Moon className="absolute h-4 w-4 scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    </header>
  );
}
